import type ColumnDef from "../../types/ColumnDef";
import type { Pinned } from "../../types/Pinned";
import { DEFAULT_SHOW_WHEN } from "../../types/ColumnDef";
import { getHeaderWidthInPixels } from "../headerWidthUtils";
import { findParentHeader } from "../collapseUtils";
import { getCellId, isHeaderExcludedFromLayout } from "../cellUtils";
import { getElementByIdInTable, queryAllInTable, queryInTable, resolveTableRoot, escapeTableAttrValue } from "../tableDomScope";
import { syncHorizontalScrollbarLayout } from "../horizontalScrollbarRenderer";
import { findHorizontalScrollEngine } from "../../managers/horizontalScroll";
import { recalculateAllSectionWidths } from "./sectionWidths";

/**
 * Get the pinned value from the root header (for nested headers, children inherit from parent)
 */
export const getRootPinned = (
  header: ColumnDef,
  headers: ColumnDef[],
): Pinned | undefined => {
  if (header.pinned) return header.pinned;
  const parent = findParentHeader(headers, header.accessor);
  return parent ? getRootPinned(parent, headers) : undefined;
};

/**
 * Update column widths and positions directly in the DOM without triggering React re-renders
 * This is used during resize drag for better performance
 *
 * IMPORTANT: Positions are calculated per pinned section (left/main/right each start at 0)
 * @param collapsedHeaders - Set of collapsed header accessors; only visible children are laid out (matches findLeafHeaders / SectionRenderer).
 * @param overrideWidths - Optional map of accessor -> width to use for position calculation (e.g. after resize so DOM reflects just-set value)
 */
export const updateColumnWidthsInDOM = (
  headers: ColumnDef[],
  collapsedHeaders?: Set<string>,
  overrideWidths?: Map<string, number>,
  tableRoot?: ParentNode | null,
): void => {
  // Group headers by pinned section
  const pinnedLeftHeaders: ColumnDef[] = [];
  const mainHeaders: ColumnDef[] = [];
  const pinnedRightHeaders: ColumnDef[] = [];

  headers.forEach((header) => {
    // Match SectionRenderer / findLeafHeaders: excluded columns are not laid out.
    if (isHeaderExcludedFromLayout(header)) return;
    const pinned = getRootPinned(header, headers);
    if (pinned === "left") {
      pinnedLeftHeaders.push(header);
    } else if (pinned === "right") {
      pinnedRightHeaders.push(header);
    } else {
      mainHeaders.push(header);
    }
  });

  // Helper to recursively calculate positions; only visible children (by collapsed state) are included
  const calculateHeaderPositions = (
    header: ColumnDef,
    currentLeft: number,
    positions: Map<string, { left: number; width: number }>,
  ): number => {
    if (isHeaderExcludedFromLayout(header)) return currentLeft;

    const startLeft = currentLeft;

    if (header.children && header.children.length > 0) {
      const isCollapsed = collapsedHeaders?.has(header.accessor as string);
      const visibleChildren = header.children.filter((child) => {
        if (isHeaderExcludedFromLayout(child)) return false;
        const showWhen = child.showWhen || DEFAULT_SHOW_WHEN;
        if (isCollapsed) return showWhen === "parentCollapsed" || showWhen === "always";
        return showWhen === "parentExpanded" || showWhen === "always";
      });

      // singleRowChildren: parent gets its own column, then each child (matches main columnUtils / RenderCells)
      if (header.singleRowChildren) {
        const parentWidth =
        overrideWidths?.get(header.accessor as string) ?? getHeaderWidthInPixels(header, tableRoot);
        positions.set(header.accessor, { left: startLeft, width: parentWidth });
        currentLeft = startLeft + parentWidth;
        visibleChildren.forEach((child) => {
          currentLeft = calculateHeaderPositions(child, currentLeft, positions);
        });
        return currentLeft;
      }

      visibleChildren.forEach((child) => {
        currentLeft = calculateHeaderPositions(child, currentLeft, positions);
      });

      // Set parent's position based on children's total width
      const parentWidth = currentLeft - startLeft;
      positions.set(header.accessor, { left: startLeft, width: parentWidth });
    } else {
      // Leaf: prefer override (e.g. just-set resize), else getHeaderWidthInPixels
      // (returns 0 for hide/excludeFromRender; handles numeric and string widths).
      const width =
        overrideWidths?.get(header.accessor as string) ?? getHeaderWidthInPixels(header, tableRoot);
      positions.set(header.accessor, { left: currentLeft, width });
      currentLeft += width;
    }

    return currentLeft;
  };

  // Helper to calculate positions for a section (each section starts at left: 0)
  // Returns positions for both leaf headers and parent headers
  const calculateSectionPositions = (
    sectionHeaders: ColumnDef[],
  ): Map<string, { left: number; width: number }> => {
    const positions = new Map<string, { left: number; width: number }>();
    let currentLeft = 0;

    sectionHeaders.forEach((header) => {
      currentLeft = calculateHeaderPositions(header, currentLeft, positions);
    });

    return positions;
  };

  // Calculate positions for each section independently
  const pinnedLeftPositions = calculateSectionPositions(pinnedLeftHeaders);
  const mainPositions = calculateSectionPositions(mainHeaders);
  const pinnedRightPositions = calculateSectionPositions(pinnedRightHeaders);

  // Combine all positions
  const allPositions = new Map<string, { left: number; width: number }>();
  pinnedLeftPositions.forEach((value, key) => allPositions.set(key, value));
  mainPositions.forEach((value, key) => allPositions.set(key, value));
  pinnedRightPositions.forEach((value, key) => allPositions.set(key, value));

  // Update each header and its body cells
  allPositions.forEach((position, accessor) => {
    const { left, width } = position;

    // Update header cell
    const cellId = getCellId({ accessor, rowId: "header" });
    const headerCell = getElementByIdInTable(tableRoot, cellId);
    const isPinnedLeft = pinnedLeftPositions.has(accessor);
    const isPinnedRight = pinnedRightPositions.has(accessor);
    if (headerCell) {
      headerCell.style.left = `${left}px`;
      headerCell.style.width = `${width}px`;
    }

    // Update all body cells in this column (only for leaf headers, not parents)
    const bodyCells = queryAllInTable(
      tableRoot,
      `.st-cell[data-accessor="${escapeTableAttrValue(String(accessor))}"]`,
    );
    bodyCells.forEach((cell) => {
      cell.style.left = `${left}px`;
      cell.style.width = `${width}px`;
    });
  });

  // During resize drag, pinned section width is only set on full render. Reuse the same logic as
  // TableRenderer: recalculateAllSectionWidths then apply to section DOM (header, body, sticky parents).
  // Header sections do not use display:grid (see base.css), so we only need to update width.
  const tableContainer = queryInTable<HTMLDivElement>(tableRoot, ".st-body-container");
  const containerWidth = tableContainer?.clientWidth ?? 0;
  const sectionWidths = recalculateAllSectionWidths({
    headers,
    containerWidth: containerWidth > 0 ? containerWidth : undefined,
    collapsedHeaders: collapsedHeaders as Set<string> | undefined,
  });
  const {
    leftWidth,
    rightWidth,
    mainWidth,
    leftContentWidth,
    rightContentWidth,
  } = sectionWidths;

  if (leftWidth > 0) {
    const leftHeaderSection = queryInTable(tableRoot, ".st-header-pinned-left");
    const leftBodySection = queryInTable(tableRoot, ".st-body-pinned-left");
    const leftStickySection = queryInTable(tableRoot, ".st-sticky-section-left");
    if (leftHeaderSection) leftHeaderSection.style.width = `${leftWidth}px`;
    if (leftBodySection) leftBodySection.style.width = `${leftWidth}px`;
    if (leftStickySection) leftStickySection.style.width = `${leftWidth}px`;
  }
  if (rightWidth > 0) {
    const rightHeaderSection = queryInTable(tableRoot, ".st-header-pinned-right");
    const rightBodySection = queryInTable(tableRoot, ".st-body-pinned-right");
    const rightStickySection = queryInTable(tableRoot, ".st-sticky-section-right");
    if (rightHeaderSection) rightHeaderSection.style.width = `${rightWidth}px`;
    if (rightBodySection) rightBodySection.style.width = `${rightWidth}px`;
    if (rightStickySection) rightStickySection.style.width = `${rightWidth}px`;
  }

  const root =
    (tableRoot instanceof Element ? resolveTableRoot(tableRoot) : null) ??
    (tableContainer ? resolveTableRoot(tableContainer) : null);
  const hScroll = queryInTable(root, ".st-horizontal-scrollbar-container");
  const mainBody = queryInTable<HTMLDivElement>(root, ".st-body-main");
  const enableColumnEditor = Boolean(
    queryInTable(root, ".st-column-editor:not(.st-column-editor--no-toggle)"),
  );
  const engine = findHorizontalScrollEngine(root);
  if (engine && mainBody) {
    engine.setSectionMetrics("main", {
      contentWidth: mainWidth,
      viewportWidth: mainBody.clientWidth,
    });
    if (leftWidth > 0) {
      engine.setSectionMetrics("pinned-left", {
        contentWidth: leftContentWidth,
        viewportWidth: leftWidth,
      });
    }
    if (rightWidth > 0) {
      engine.setSectionMetrics("pinned-right", {
        contentWidth: rightContentWidth,
        viewportWidth: rightWidth,
      });
    }
  }
  if (hScroll && mainBody && tableContainer) {
    syncHorizontalScrollbarLayout(hScroll, {
      mainBodyRef: mainBody,
      mainBodyWidth: mainWidth,
      pinnedLeftWidth: leftWidth,
      pinnedRightWidth: rightWidth,
      pinnedLeftContentWidth: leftContentWidth,
      pinnedRightContentWidth: rightContentWidth,
      tableBodyContainerRef: tableContainer,
      enableColumnEditor,
    });
  }
};
