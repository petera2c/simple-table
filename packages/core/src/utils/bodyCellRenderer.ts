// Main orchestrator for body cell rendering
// This file coordinates all body cell rendering modules

import { getCellId, isHeaderExcludedFromLayout } from "./cellUtils";
import { AbsoluteBodyCell, CellRenderContext } from "./bodyCell/types";
import { getRenderedCells } from "./bodyCell/eventTracking";
import {
  createBodyCellElement,
  updateBodyCellElement,
  updateBodyCellPosition,
  untrackCellByRow,
  unregisterCellFromRegistry,
  invalidateBodyCellContentMemo,
  rekeyBodyCellIdentity,
} from "./bodyCell/styling";
import { updateExpandIconState } from "./bodyCell/expansion";
import { updateCheckboxElement } from "./columnEditor/createCheckbox";
import { isRowExpanded, expandStateKey, hasNestedRows, rowIdToString } from "./rowUtils";
import { applyRowSeparatorSectionWidth, createRowSeparator } from "./rowSeparatorRenderer";
import { getOrCreateRowElement, reconcileRowElements } from "./ariaRowOwnership";
import { calculateSeparatorTopPosition } from "./infiniteScrollUtils";
import { DEFAULT_CUSTOM_THEME } from "../types/CustomTheme";
import type TableRow from "../types/TableRow";
import type ColumnDef from "../types/ColumnDef";
import type { AnimationCoordinator, CellPosition } from "../managers/AnimationCoordinator";
import {
  getHorizontalScrollContentHost,
  getHorizontalScrollViewport,
} from "../managers/horizontalScroll/scrollLayer";

// Re-export types for backward compatibility
export type {
  AbsoluteBodyCell,
  CellData,
  CellEditParams,
  CellClickParams,
  CellRegistryEntry,
  CellRenderContext,
} from "./bodyCell/types";

// Re-export cleanup function
export { cleanupBodyCellRendering } from "./bodyCell/eventTracking";

// Track rendered separators per container
const renderedSeparatorsMap = new WeakMap<HTMLElement, Map<number, HTMLElement>>();

const getRenderedSeparators = (container: HTMLElement): Map<number, HTMLElement> => {
  const viewport = getHorizontalScrollViewport(container);
  if (!renderedSeparatorsMap.has(viewport)) {
    renderedSeparatorsMap.set(viewport, new Map());
  }
  return renderedSeparatorsMap.get(viewport)!;
};

/**
 * Collects every accessor that will still appear somewhere in the rendered
 * header tree after the current change. Used during accordion-horizontal
 * renders so the source section can distinguish between:
 *
 *   - Column hidden (accessor missing → shrink-out the outgoing cell)
 *   - Column moved to a different pinned section (accessor still present →
 *     drop the outgoing cell so it teleports into the destination)
 *
 * Walks the full tree (including children) and skips entries with
 * `hide` or `excludeFromRender`. Cheap and only invoked when an accordion
 * window is active, so it doesn't run on plain sort/scroll renders.
 */
const collectVisibleLeafAccessors = (headers: ColumnDef[]): Set<string> => {
  const visible = new Set<string>();
  const walk = (list: ColumnDef[]): void => {
    for (const header of list) {
      if (isHeaderExcludedFromLayout(header)) continue;
      visible.add(String(header.accessor));
      if (header.children?.length) walk(header.children);
    }
  };
  walk(headers);
  return visible;
};

// Helper to filter visible cells based on horizontal scroll
const getVisibleBodyCells = (
  cells: AbsoluteBodyCell[],
  scrollLeft: number,
  viewportWidth: number,
  overscan: number = 100, // Reduced from 200px to 100px
): AbsoluteBodyCell[] => {
  if (cells.length === 0) return [];

  const visibleLeft = scrollLeft - overscan;
  const visibleRight = scrollLeft + viewportWidth + overscan;

  const visibleCells = cells.filter((cell) => {
    const cellRight = cell.left + cell.width;
    return cellRight >= visibleLeft && cell.left <= visibleRight;
  });

  return visibleCells;
};

// Track separator metadata to avoid unnecessary updates.
// `topPx` is the actual rendered top pixel (after `heightOffsets` is applied);
// caching the array `position` alone is insufficient because expanding a
// nested-table row changes `heightOffsets`, which shifts the top px of every
// separator below the expansion point without changing their `position`.
interface SeparatorMetadata {
  position: number;
  topPx: number;
  displayStrongBorder: boolean;
  sectionWidthPx?: number;
}

const separatorMetadataMap = new WeakMap<HTMLElement, Map<number, SeparatorMetadata>>();

const getSeparatorMetadata = (container: HTMLElement): Map<number, SeparatorMetadata> => {
  const viewport = getHorizontalScrollViewport(container);
  if (!separatorMetadataMap.has(viewport)) {
    separatorMetadataMap.set(viewport, new Map());
  }
  return separatorMetadataMap.get(viewport)!;
};

// Row boundary when using full row list (e.g. including nested grid rows)
interface RowBoundaryFromRows {
  rowIndex: number; // used as separator key (position)
  position: number;
  displayStrongBorder: boolean;
}

// Render row separators between rows. When allRows is provided, boundaries include every row (e.g. nested grid rows).
const renderRowSeparators = (
  container: HTMLElement,
  cells: AbsoluteBodyCell[],
  context: CellRenderContext,
  renderedSeparators: Map<number, HTMLElement>,
  allRows?: TableRow[],
  animationCoordinator?: AnimationCoordinator,
): void => {
  const viewport = getHorizontalScrollViewport(container);
  const host = getHorizontalScrollContentHost(viewport);
  // Get separator metadata cache
  const separatorMetadata = getSeparatorMetadata(viewport);

  const pinnedContentRight =
    context.pinned && cells.length > 0
      ? cells.reduce((m, c) => Math.max(m, c.left + c.width), 0)
      : 0;

  const sectionWidthPx = ((): number | undefined => {
    if (context.pinned) {
      const viewportW =
        typeof context.pinnedSectionWidthPx === "number" && context.pinnedSectionWidthPx > 0
          ? context.pinnedSectionWidthPx
          : viewport.clientWidth;
      const w = Math.max(viewportW, pinnedContentRight);
      return w > 0 ? w : undefined;
    }
    const w =
      context.mainSectionContainerWidth ?? context.containerWidth ?? viewport.clientWidth ?? 0;
    return w > 0 ? w : undefined;
  })();

  let boundariesFromRows: RowBoundaryFromRows[] = [];

  if (allRows && allRows.length > 0) {
    // Build boundaries from full row list so separators appear above/below nested grid rows too
    boundariesFromRows = allRows.map((row, i) => ({
      rowIndex: row.position,
      position: row.position,
      displayStrongBorder: i > 0 ? allRows[i - 1].isLastGroupRow : false,
    }));
  } else if (cells.length > 0) {
    // Fallback: derive boundaries from cells (original behavior)
    const rowBoundaries: Array<{
      rowIndex: number;
      firstCell: AbsoluteBodyCell;
      prevCell?: AbsoluteBodyCell;
    }> = [];
    let currentRowIndex = -1;
    let firstCellInRow: AbsoluteBodyCell | null = null;
    let prevRowFirstCell: AbsoluteBodyCell | undefined = undefined;

    cells.forEach((cell) => {
      if (cell.rowIndex !== currentRowIndex) {
        if (firstCellInRow && currentRowIndex > 0) {
          rowBoundaries.push({
            rowIndex: currentRowIndex,
            firstCell: firstCellInRow,
            prevCell: prevRowFirstCell,
          });
        }
        prevRowFirstCell = firstCellInRow || undefined;
        currentRowIndex = cell.rowIndex;
        firstCellInRow = cell;
      }
    });
    if (firstCellInRow && currentRowIndex > 0) {
      rowBoundaries.push({
        rowIndex: currentRowIndex,
        firstCell: firstCellInRow,
        prevCell: prevRowFirstCell,
      });
    }
    boundariesFromRows = rowBoundaries.map(({ rowIndex, firstCell, prevCell }) => ({
      rowIndex,
      position: firstCell.tableRow.position,
      displayStrongBorder: prevCell?.tableRow?.isLastGroupRow ?? false,
    }));
  }

  if (boundariesFromRows.length === 0) return;

  // Render separators for each row boundary
  boundariesFromRows.forEach(({ rowIndex, position, displayStrongBorder }) => {
    // Get cached metadata
    const cachedMetadata = separatorMetadata.get(rowIndex);

    // Compute the actual top pixel for this separator. We compare against the
    // cached pixel value (not the array `position`) because expanding a
    // nested-table row mutates `heightOffsets` and shifts the visual top of
    // every separator below the expansion point without changing `position`.
    const topPx = calculateSeparatorTopPosition({
      position,
      rowHeight: context.rowHeight,
      heightOffsets: context.heightOffsets,
      customTheme: context.customTheme ?? DEFAULT_CUSTOM_THEME,
    });

    // Check if separator needs to be created or updated
    if (!renderedSeparators.has(rowIndex)) {
      // Create new separator
      const separator = createRowSeparator({
        position,
        rowHeight: context.rowHeight,
        displayStrongBorder,
        heightOffsets: context.heightOffsets,
        customTheme: context.customTheme,
        isSticky: false,
        sectionWidthPx,
      });

      host.appendChild(separator);
      renderedSeparators.set(rowIndex, separator);

      // Cache metadata
      separatorMetadata.set(rowIndex, {
        position,
        topPx,
        displayStrongBorder,
        sectionWidthPx,
      });
    } else {
      // Update existing separator only if something changed
      const separator = renderedSeparators.get(rowIndex)!;

      const needsUpdate =
        !cachedMetadata ||
        cachedMetadata.topPx !== topPx ||
        cachedMetadata.displayStrongBorder !== displayStrongBorder ||
        cachedMetadata.sectionWidthPx !== sectionWidthPx;

      if (needsUpdate) {
        applyRowSeparatorSectionWidth(separator, sectionWidthPx);

        // Update class if strong border state changed
        if (cachedMetadata?.displayStrongBorder !== displayStrongBorder) {
          if (displayStrongBorder) {
            separator.classList.add("st-last-group-row");
          } else {
            separator.classList.remove("st-last-group-row");
          }
        }

        // Update transform only if the rendered top pixel changed
        if (!cachedMetadata || cachedMetadata.topPx !== topPx) {
          const shouldFlip =
            Boolean(cachedMetadata) &&
            Boolean(animationCoordinator?.isEnabled()) &&
            Boolean(animationCoordinator?.hasSnapshot());
          if (shouldFlip && cachedMetadata && animationCoordinator) {
            separator.style.transition = "none";
            separator.style.transform = `translate3d(0, ${cachedMetadata.topPx}px, 0)`;
            animationCoordinator.schedulePaintThen(() => {
              if (!separator.isConnected) return;
              separator.style.transition = `transform ${animationCoordinator.getDuration()}ms ${animationCoordinator.getEasing()}`;
              separator.style.transform = `translate3d(0, ${topPx}px, 0)`;
            });
          } else {
            separator.style.transition = "";
            separator.style.transform = `translate3d(0, ${topPx}px, 0)`;
          }
        }

        // Update cached metadata
        separatorMetadata.set(rowIndex, {
          position,
          topPx,
          displayStrongBorder,
          sectionWidthPx,
        });
      }
    }
  });
};

// Main render function. When allRows is provided, separators are built from the full row list (including nested grid rows).
// When positionOnly is true (e.g. scroll-driven), per-cell content/selection
// refresh is skipped for performance, but cell positions AND row separators
// still sync every frame so cells and their bottom borders appear together
// as new rows enter the virtualized band.
//
// `fullCellLayout` (when provided) maps every cell id this section knows about
// — including rows currently outside the virtualized band — to its destination
// position in the new state. The animation coordinator uses it so cells that
// exit the visible band on sort can slide to their off-screen `top` before
// being removed. Without it, cells leaving the band would be torn down with
// nowhere to slide to and would simply pop out.
export const renderBodyCells = (
  container: HTMLElement,
  cells: AbsoluteBodyCell[],
  context: CellRenderContext,
  scrollLeft: number = 0,
  allRows?: TableRow[],
  positionOnly?: boolean,
  animationCoordinator?: AnimationCoordinator,
  fullCellLayout?: Map<string, CellPosition>,
): void => {
  const viewport = getHorizontalScrollViewport(container);
  // Visible width of the section pane. The slide layer is as wide as the
  // full row of columns, so measuring it would treat every column as on-screen.
  const viewportWidth = context.pinned
    ? (context.containerWidth ?? viewport.parentElement?.clientWidth ?? viewport.clientWidth ?? 0)
    : (context.mainSectionViewportWidth ??
      context.containerWidth ??
      viewport.parentElement?.clientWidth ??
      viewport.clientWidth ??
      0);

  // For pinned sections, always render all cells (they don't scroll horizontally).
  // For main section, only render visible cells based on scroll position unless
  // column virtualization is disabled.
  const cellsToRender =
    context.pinned || context.enableVirtualization === false
      ? cells
      : getVisibleBodyCells(cells, scrollLeft, viewportWidth);

  const renderedCells = getRenderedCells(viewport);
  const renderedSeparators = getRenderedSeparators(viewport);

  // Build set of cell IDs that should be visible.
  // We prefer `stableRowKey` so the same DOM cell survives a sort (so FLIP
  // can animate the cell to its new row position rather than tearing it
  // down and creating a fresh node in place).
  const visibleCellIds = new Set(
    cellsToRender.map((cell) =>
      getCellId({
        accessor: cell.header.accessor,
        rowId: cell.stableRowKey ?? cell.rowId,
      }),
    ),
  );

  // Layout map covering every cell this section knows about (visible rows
  // AND rows currently outside the virtualized band). The animation
  // coordinator uses it to find a post-change "destination" for cells
  // exiting the band so they can slide out to that off-screen position
  // before being removed.
  //
  // Prefer the caller-provided full layout (computed from the section
  // snapshot config so it covers every row); otherwise fall back to a
  // band-only layout derived from `cells`.
  let newCellLayout: Map<string, CellPosition> | null = null;
  if (animationCoordinator) {
    if (fullCellLayout) {
      newCellLayout = fullCellLayout;
    } else {
      newCellLayout = new Map<string, CellPosition>();
      for (const cell of cells) {
        const cellId = getCellId({
          accessor: cell.header.accessor,
          rowId: cell.stableRowKey ?? cell.rowId,
        });
        newCellLayout.set(cellId, {
          left: cell.left,
          top: cell.top,
          width: cell.width,
          height: cell.height,
        });
      }
    }
  }

  // Active accordion axis (set on hide/show/pin/unpin renders). When this
  // is "horizontal", outgoing cells whose column has no destination in any
  // post-change section (true hide) shrink their width to 0 in place via
  // the `.st-accordion-animating` CSS transition. Outgoing cells whose
  // column merely moved to a different section (pin / unpin) are removed
  // immediately so the column appears to teleport into its new section
  // without an extra shrink-then-grow leg, while sibling cells in both
  // sections still FLIP-shift to reflow around the change.
  const accordionAxis =
    animationCoordinator && context.accordionAxis ? context.accordionAxis : null;
  // Set of accessor strings that are still visible somewhere in the
  // post-change header tree. Used to distinguish "column moved sections"
  // (still visible, just elsewhere) from "column hidden" (gone entirely)
  // when deciding shrink-out vs teleport for an outgoing cell. Built once
  // per render only when the accordion-horizontal window is active so the
  // tree walk doesn't run on plain sort/scroll renders.
  const visibleAccessorsAfterChange =
    accordionAxis === "horizontal" ? collectVisibleLeafAccessors(context.headers) : null;

  // Get unique row indices for separator visibility (use full row list when provided so nested rows get separators)
  const visibleRowIndices = allRows?.length
    ? new Set(allRows.map((r) => r.position))
    : new Set(cellsToRender.map((cell) => cell.rowIndex));

  // When motion is off, outgoing cells are reused for incoming rows that share
  // the same column instead of being destroyed and recreated (a 40-row window
  // of 10 columns is 400 creates on every group toggle).
  const recyclePoolByAccessor = new Map<string, HTMLElement[]>();
  const canRecycleOutgoing = !animationCoordinator || !animationCoordinator.isEnabled();

  // Remove cells that are no longer visible. When the coordinator wants to
  // animate a cell off-screen, we hand it off instead of removing.
  renderedCells.forEach((element, cellId) => {
    if (!visibleCellIds.has(cellId)) {
      // Untrack from row hover map (the live row no longer owns this DOM node)
      const rowIdAttr = element.getAttribute("data-row-id");
      if (rowIdAttr) {
        untrackCellByRow(rowIdAttr, element);
      }

      if (canRecycleOutgoing) {
        const accessor = element.getAttribute("data-accessor") ?? "";
        const pool = recyclePoolByAccessor.get(accessor);
        if (pool) pool.push(element);
        else recyclePoolByAccessor.set(accessor, [element]);
        renderedCells.delete(cellId);
        return;
      }

      let newPos = newCellLayout?.get(cellId);
      if (!newPos && newCellLayout && animationCoordinator?.shouldRetain(cellId)) {
        const height = parseFloat(element.style.height || "0");
        const width = parseFloat(element.style.width || "0");
        newPos = {
          left: parseFloat(element.style.left || "0"),
          top: parseFloat(element.style.top || "0") + (viewport.clientHeight || height),
          width,
          height,
        };
      }
      if (animationCoordinator && animationCoordinator.shouldRetain(cellId) && newPos) {
        const oldTop = parseFloat(element.style.top || "0");
        const oldLeft = parseFloat(element.style.left || "0");
        const cellHeight = newPos.height || parseFloat(element.style.height || "0");
        const cellWidth = newPos.width || parseFloat(element.style.width || "0");
        const shouldAnimate =
          animationCoordinator.shouldAnimateTransition({
            beforeTop: oldTop,
            afterTop: newPos.top,
            beforeLeft: oldLeft,
            afterLeft: newPos.left,
            cellHeight,
            cellWidth,
            container: viewport,
          }) ||
          animationCoordinator.isCellRenderedInScrollerViewport(element, viewport) ||
          animationCoordinator.shouldRetainDomCellAtScrollExtrema(cellId, viewport);
        if (shouldAnimate) {
          // Slide the cell to its new conceptual position (which may be
          // off-screen — the body's overflow clip handles the visual cutoff)
          // and remove it once the slide completes.
          animationCoordinator.retainCell({
            cellId,
            element,
            container: viewport,
            newPosition: newPos,
          });
          renderedCells.delete(cellId);
          return;
        }
        // Off-viewport padding-band cell: remove immediately instead of
        // retaining a ghost that would traverse the viewport mid-animation.
      }

      // Accordion-horizontal shrink-out: the column truly disappeared from
      // the table (hide/excludeFromRender). Hand the cell off to the
      // coordinator to shrink its width to 0 in place via the active
      // accordion CSS transition, then remove.
      //
      // If the column merely moved to a different pinned section, the
      // accessor is still visible somewhere in the post-change tree — fall
      // through to the plain `element.remove()` below so the moving column
      // teleports into the destination section while siblings FLIP-shift
      // around it. (Per product behavior: the moving column itself does not
      // animate; only the columns adjusting to make room do.)
      if (
        animationCoordinator &&
        accordionAxis === "horizontal" &&
        animationCoordinator.shouldRetain(cellId)
      ) {
        const accessor = element.getAttribute("data-accessor") ?? "";
        const movedToOtherSection = visibleAccessorsAfterChange?.has(accessor) ?? false;
        if (!movedToOtherSection) {
          animationCoordinator.shrinkOutCell({
            cellId,
            element,
            container: viewport,
            axis: accordionAxis,
          });
          renderedCells.delete(cellId);
          return;
        }
        // Cross-section move: fall through to plain element.remove() below.
        // The destination section will create a full-size cell (the snapshot
        // is in a different container, so play.consider skips the FLIP and
        // the create path skips the grow-from-0 because hasSnapshotEntry is
        // true). End result: the moving column teleports into its new
        // section while siblings in both sections still FLIP-shift to
        // reflow around the change.
      }

      unregisterCellFromRegistry(element, context.cellRegistry);
      // Permanent removal (no animation hand-off): tear down any renderer
      // subtree mounted into this cell before it leaves the DOM.
      context.onRendererHostDiscard?.(element);
      element.remove();
      renderedCells.delete(cellId);
    }
  });

  // Remove separators that are no longer visible. Done unconditionally —
  // including on scroll-driven position-only renders — so the separator pass
  // stays in lockstep with the cell pass. Without this, separators for rows
  // scrolled out of the band would pile up as orphan DOM nodes until the
  // scroll-end full render caught up, and separators for never-rendered rows
  // scrolled into the band would be missing entirely (rows appearing without
  // their bottom border for ~150ms while scrolling fast).
  const separatorMetadata = getSeparatorMetadata(viewport);
  renderedSeparators.forEach((element, rowIndex) => {
    if (!visibleRowIndices.has(rowIndex)) {
      element.remove();
      renderedSeparators.delete(rowIndex);
      separatorMetadata.delete(rowIndex);
    }
  });

  // Cells are nested inside `role="row"` elements (see ariaRowOwnership) so the
  // grid → rowgroup → row → gridcell hierarchy is valid. The row elements use
  // `display: contents`, so cell positioning is unchanged.
  const maxHeaderDepth = context.maxHeaderDepth ?? 1;
  const bodyRowKey = (cell: AbsoluteBodyCell): string => String(cell.stableRowKey ?? cell.rowId);
  const bodyRowIndex = (cell: AbsoluteBodyCell): number =>
    cell.tableRow.position + maxHeaderDepth + 1;

  // Mirror per-cell selection onto the owning `role="row"` so the row-level
  // selection state is exposed (the standard place for grid selection),
  // alongside the cell-level `aria-selected` set in bodyCell/styling.
  const applyRowSelectionState = (rowEl: HTMLElement, cell: AbsoluteBodyCell): void => {
    if (!context.enableRowSelection) {
      if (rowEl.hasAttribute("aria-selected")) rowEl.removeAttribute("aria-selected");
      return;
    }
    rowEl.setAttribute(
      "aria-selected",
      context.isRowSelected?.(cell.stableRowKey ?? cell.rowId) ? "true" : "false",
    );
  };

  // Treegrid semantics for hierarchical (row-grouped) data: each row exposes
  // its depth (aria-level), its position within its sibling set
  // (aria-posinset/aria-setsize), and — for expandable group rows — its
  // expand state (aria-expanded). Gated on rowGrouping so flat grids stay
  // plain grids without implied tree structure.
  const isTreeGrid = !!context.rowGrouping && context.rowGrouping.length > 0;
  const tableRowKey = (tr: TableRow): string =>
    String(tr.stableRowKey ?? rowIdToString(tr.rowId));

  // posinset/setsize from the full visible row list: group rows by parent path
  // + depth so siblings under the same parent are counted together.
  const rowPositionInfo = new Map<string, { posinset: number; setsize: number }>();
  if (isTreeGrid && allRows && allRows.length > 0) {
    const siblingGroups = new Map<string, TableRow[]>();
    for (const tr of allRows) {
      const path = tr.rowIndexPath ?? [];
      const parentKey = `${tr.depth}|${path.slice(0, -1).join("/")}`;
      let group = siblingGroups.get(parentKey);
      if (!group) {
        group = [];
        siblingGroups.set(parentKey, group);
      }
      group.push(tr);
    }
    siblingGroups.forEach((siblings) => {
      siblings
        .slice()
        .sort((a, b) => a.position - b.position)
        .forEach((tr, index) => {
          rowPositionInfo.set(tableRowKey(tr), { posinset: index + 1, setsize: siblings.length });
        });
    });
  }

  const getRowExpansion = (tr: TableRow): { expandable: boolean; expanded: boolean } => {
    const depth = tr.depth;
    const groupingKey = context.rowGrouping?.[depth];
    const cellHasChildren = groupingKey ? hasNestedRows(tr.row, groupingKey) : false;
    const canExpandFurther = !!context.rowGrouping && depth < context.rowGrouping.length;
    const isRowExpandable = context.canExpandRowGroup ? context.canExpandRowGroup(tr.row) : true;
    const hasDynamicLoading = !!context.onRowGroupExpand;
    const expandable =
      (cellHasChildren && canExpandFurther && isRowExpandable) ||
      (hasDynamicLoading && canExpandFurther && isRowExpandable);
    if (!expandable) return { expandable: false, expanded: false };
    const expanded = isRowExpanded(
      expandStateKey(tr),
      depth,
      new Set(context.expandedDepths),
      context.expandedRows,
      context.collapsedRows,
    );
    return { expandable: true, expanded };
  };

  const applyRowTreeState = (rowEl: HTMLElement, cell: AbsoluteBodyCell): void => {
    if (!isTreeGrid) return;
    const tr = cell.tableRow;
    rowEl.setAttribute("aria-level", String(tr.depth + 1));
    const info = rowPositionInfo.get(tableRowKey(tr));
    if (info) {
      rowEl.setAttribute("aria-posinset", String(info.posinset));
      rowEl.setAttribute("aria-setsize", String(info.setsize));
    }
    const { expandable, expanded } = getRowExpansion(tr);
    if (expandable) {
      rowEl.setAttribute("aria-expanded", String(expanded));
    } else if (rowEl.hasAttribute("aria-expanded")) {
      rowEl.removeAttribute("aria-expanded");
    }
  };

  const cellsToCreate: Array<{ cell: AbsoluteBodyCell; cellId: string }> = [];

  // Guard against duplicate cell ids within a single render. Two logical cells
  // collapse to the same id (`${rowId}-${accessor}`) whenever `getRowId`
  // returns the same value for different rows — e.g. it derives the id from row
  // data and returns `undefined` for every still-loading skeleton row. Without
  // this guard, the create pass below would emit a DOM node for each colliding
  // cell while `renderedCells` (keyed by id) only retains the last one, leaking
  // the rest as untracked orphans that the removal loop can never reach. We
  // keep the first occurrence per id and ignore the rest so there is exactly
  // one tracked DOM cell per id.
  const seenCellIds = new Set<string>();

  // First pass: identify cells to create vs update
  cellsToRender.forEach((cell) => {
    const cellId = getCellId({
      accessor: cell.header.accessor,
      rowId: cell.stableRowKey ?? cell.rowId,
    });

    if (seenCellIds.has(cellId)) return;
    seenCellIds.add(cellId);

    if (!renderedCells.has(cellId)) {
      if (
        animationCoordinator &&
        animationCoordinator.hasSnapshotEntry(cellId) &&
        !animationCoordinator.shouldMountIncomingCell({
          cellId,
          afterTop: cell.top,
          afterLeft: cell.left,
          cellHeight: cell.height,
          cellWidth: cell.width,
          container: viewport,
        })
      ) {
        return;
      }
      const recycled = recyclePoolByAccessor.get(String(cell.header.accessor))?.pop();
      if (recycled) {
        rekeyBodyCellIdentity(recycled, cellId, context.cellRegistry);
        updateBodyCellElement(recycled, cell, context);
        const recycledRow = getOrCreateRowElement(viewport, bodyRowKey(cell), bodyRowIndex(cell));
        applyRowSelectionState(recycledRow, cell);
        applyRowTreeState(recycledRow, cell);
        if (recycled.parentElement !== recycledRow) {
          recycledRow.appendChild(recycled);
        }
        if (cell.header.expandable) {
          const expandedDepthsSet = new Set(context.expandedDepths);
          const currentExpandedRows = context.getExpandedRows?.() ?? context.expandedRows;
          const currentCollapsedRows = context.getCollapsedRows?.() ?? context.collapsedRows;
          updateExpandIconState(
            recycled,
            isRowExpanded(
              expandStateKey(cell.tableRow),
              cell.depth,
              expandedDepthsSet,
              currentExpandedRows,
              currentCollapsedRows,
            ),
          );
        }
        renderedCells.set(cellId, recycled);
        return;
      }
      cellsToCreate.push({ cell, cellId });
    } else {
      const cellElement = renderedCells.get(cellId)!;

      // Keep the owning row's index in sync (cheap attr update; no reparent so
      // running cell transitions are unaffected).
      const existingRowEl = getOrCreateRowElement(
        viewport,
        bodyRowKey(cell),
        bodyRowIndex(cell),
      );
      applyRowSelectionState(existingRowEl, cell);
      applyRowTreeState(existingRowEl, cell);

      if (positionOnly) {
        // Scroll-driven update: only update position; skip content and checkbox/expand sync
        updateBodyCellPosition(cellElement, cell);
      } else {
        // Full update when row data or context may have changed (e.g. quick filter, sort, selection)
        updateBodyCellElement(cellElement, cell, context);

        // Sync row selection checkbox when context changes (e.g. select-all)
        if (cell.header.isSelectionColumn && context.enableRowSelection && context.isRowSelected) {
          const checked = context.isRowSelected(cell.stableRowKey ?? cell.rowId);
          updateCheckboxElement(cellElement, checked);
        }

        // Sync expand/collapse icon direction when expanded state changes (e.g. nested grids)
        if (cell.header.expandable) {
          const expandedDepthsSet = new Set(context.expandedDepths);
          const currentExpandedRows = context.getExpandedRows?.() ?? context.expandedRows;
          const currentCollapsedRows = context.getCollapsedRows?.() ?? context.collapsedRows;
          const currentIsExpanded = isRowExpanded(
            expandStateKey(cell.tableRow),
            cell.depth,
            expandedDepthsSet,
            currentExpandedRows,
            currentCollapsedRows,
          );
          updateExpandIconState(cellElement, currentIsExpanded);
        }
      }
    }
  });

  recyclePoolByAccessor.forEach((pool) => {
    for (const element of pool) {
      unregisterCellFromRegistry(element, context.cellRegistry);
      context.onRendererHostDiscard?.(element);
      element.remove();
    }
  });

  // Second pass: batch create new cells. If the snapshot captured this cell's
  // pre-change position (e.g. the row was off-screen pre-sort and is now in
  // the band), play() will FLIP it from there — no extra hook needed here.
  //
  // Accordion expand: when the active animation axis is set AND this cell has
  // no snapshot entry, it just appeared because its parent grouping
  // row/header expanded. We initialize the cell at zero size in the
  // animation axis and schedule the real size on the next two rAFs so the
  // CSS `transition: width/height` on `.st-accordion-animating` grows it
  // from zero to its final size. Sibling rows/cells continue to FLIP into
  // their new positions in parallel via {@link AnimationCoordinator.play}.
  const accordionGrowFromZero: Array<{ element: HTMLElement; cell: AbsoluteBodyCell }> = [];

  cellsToCreate.forEach(({ cell, cellId }) => {
    // If a retained out-animating ghost still owns this cellId, claim it back
    // as the live cell instead of discarding + creating a fresh node. This
    // keeps the DOM element continuous — the snapshot captured the ghost's
    // mid-flight visual position pre-render, and play() will FLIP from there
    // to the new live destination, preventing the "cell disappears, another
    // teleports in" effect when a sort fires during another sort's animation.
    const claimed = animationCoordinator?.claimRetainedForReuse(cellId, viewport);
    if (claimed) {
      // Portal/content may have been discarded while this node was a ghost
      // (onHostDiscard during a prior play cleanup). Force content rebuild
      // instead of trusting a stale contentKeyMap entry from before discard.
      invalidateBodyCellContentMemo(claimed);
      updateBodyCellElement(claimed, cell, context);
      // The claimed ghost shares this cellId, so it already lives in the
      // matching (stable-keyed) row element; just refresh that row's index.
      // Avoid reparenting so the in-flight transition isn't cancelled.
      const claimedRow = getOrCreateRowElement(viewport, bodyRowKey(cell), bodyRowIndex(cell));
      applyRowSelectionState(claimedRow, cell);
      applyRowTreeState(claimedRow, cell);
      if (claimed.parentElement !== claimedRow) {
        claimedRow.appendChild(claimed);
      }
      renderedCells.set(cellId, claimed);
      return;
    }
    const cellElement = createBodyCellElement(cell, context);

    if (
      accordionAxis &&
      animationCoordinator &&
      // Only grow from zero on a TRUE expand: there is no snapshot entry
      // anywhere for this cellId (e.g. row group expand revealed a new
      // cell, or a column was unhidden / shown for the first time).
      //
      // For cross-section moves (pin / unpin), the snapshot has the cell
      // in the SOURCE container. We deliberately skip the grow-from-0
      // here so the moving column teleports into the destination at full
      // size; play.consider's cross-container check skips the FLIP, so
      // the cell simply appears at its new position. Sibling columns in
      // both sections still FLIP-shift to reflow.
      !animationCoordinator.hasSnapshotEntry(cellId) &&
      // ...and not a column that was already renderable before this accordion
      // toggle and merely re-entered the virtualization band after the
      // collapse clamped scrollLeft. Those must not animate from width 0.
      !animationCoordinator.wasRenderableBeforeAccordion(String(cell.header.accessor))
    ) {
      if (accordionAxis === "vertical") {
        cellElement.style.height = "0px";
      } else {
        cellElement.style.width = "0px";
      }
      // Marker so any same-tick re-render (e.g. microtask-batched onRender
      // after a chevron toggle) won't overwrite the 0 before the CSS
      // transition has read it. Cleared once the final size is written.
      cellElement.dataset.stAccordionGrow = accordionAxis;
      accordionGrowFromZero.push({ element: cellElement, cell });
    }

    // Append the new cell into its row element (creating the row on first use)
    // so it becomes a DOM descendant of a `role="row"`.
    const rowEl = getOrCreateRowElement(viewport, bodyRowKey(cell), bodyRowIndex(cell));
    applyRowSelectionState(rowEl, cell);
    applyRowTreeState(rowEl, cell);
    rowEl.appendChild(cellElement);
    renderedCells.set(cellId, cellElement);
  });

  // Schedule the accordion size growth on the next two rAFs. The first frame
  // commits the zero-size paint; the second writes the final size, and the
  // `.st-accordion-animating` CSS class transitions `width`/`height` between
  // them. Mirrors the double-rAF pattern in `bodyCell/expansion.ts` for
  // chevron rotation.
  if (accordionAxis && accordionGrowFromZero.length > 0 && animationCoordinator) {
    animationCoordinator.schedulePaintThen(() => {
      for (const { element, cell } of accordionGrowFromZero) {
        if (!element.isConnected) continue;
        if (accordionAxis === "vertical") {
          element.style.height = `${cell.height}px`;
        } else {
          element.style.width = `${cell.width}px`;
        }
        delete element.dataset.stAccordionGrow;
      }
    });
  }

  // Render separators in the same pass as cells so newly-scrolled-into-view
  // rows get their bottom border in the same frame as their cells. The pass
  // is cheap on scroll renders: it iterates `allRows` (one viewport-sized
  // band) and only touches the DOM for separators whose top/strong-border/
  // section-width actually changed (see `SeparatorMetadata` cache).
  renderRowSeparators(
    viewport,
    cellsToRender,
    context,
    renderedSeparators,
    allRows,
    animationCoordinator,
  );

  // Drop row elements that no longer hold any cells (retained animation ghosts
  // keep their row alive until they finish and remove themselves).
  reconcileRowElements(viewport);
};
