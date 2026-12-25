import ColumnDef, { DEFAULT_SHOW_WHEN } from "../../types/ColumnDef";
import { getCellId } from "../cellUtils";
import { getHeaderLeafIndices, getHeaderDescriptionId, getHeaderDescription, columnAlignClass, findHeaderByAccessor } from "../headerUtils";
import { AbsoluteCell, HeaderRenderContext } from "./types";
import { createSortIcon } from "./sorting";
import { createFilterIcon } from "./filtering";
import { createCollapseIcon } from "./collapsing";
import { getHeaderColspan, hasCollapsibleChildren } from "../collapseUtils";
import { createResizeHandle } from "./resizing";
import { createLabelContent, createEditableInput } from "./editing";
import {
  handleColumnHeaderClick,
  handleColumnHeaderDoubleClick,
  attachDragHandlers,
} from "./dragging";
import { addTrackedEventListener, removeFloatingHeaderTooltips } from "./eventTracking";
import { setAbsoluteCellPosition } from "../setAbsoluteCellPosition";
import { getHeaderIndexPath, getHeaderSection, getSiblingArray, swapHeaders } from "../../managers/DragHandlerManager";
import { validateFullHeaderTreeEssentialOrder } from "../pinnedColumnUtils";
import { deepClone } from "../generalUtils";

const headerKeyboardContexts = new WeakMap<HTMLElement, HeaderRenderContext>();

const moveHeaderWithKeyboard = (
  cellElement: HTMLElement,
  header: ColumnDef,
  context: HeaderRenderContext,
  direction: -1 | 1,
): void => {
  if (!context.columnReordering || header.disableReorder || header.isSelectionColumn) return;

  const liveHeaders = context.getHeaders();
  const live = findHeaderByAccessor(liveHeaders, header.accessor) ?? header;
  if (live.disableReorder) return;

  const path = getHeaderIndexPath(liveHeaders, live.accessor);
  if (!path) return;

  const siblings = getSiblingArray(liveHeaders, path);
  const fromIndex = path[path.length - 1];
  let toIndex = fromIndex + direction;
  while (toIndex >= 0 && toIndex < siblings.length) {
    const neighbor = siblings[toIndex];
    if (
      neighbor &&
      !neighbor.isSelectionColumn &&
      getHeaderSection(neighbor, liveHeaders) === getHeaderSection(live, liveHeaders)
    ) {
      break;
    }
    toIndex += direction;
  }
  if (toIndex < 0 || toIndex >= siblings.length) return;

  const targetPath = [...path.slice(0, -1), toIndex];
  const { newHeaders, emergencyBreak } = swapHeaders(liveHeaders, path, targetPath);
  if (emergencyBreak) return;

  const essentialAccessors = context.essentialAccessors;
  if (
    essentialAccessors &&
    essentialAccessors.size > 0 &&
    !validateFullHeaderTreeEssentialOrder(newHeaders, essentialAccessors)
  ) {
    return;
  }

  context.onTableHeaderDragEnd(newHeaders);
  if (context.onColumnOrderChange) {
    context.onColumnOrderChange(deepClone(context.getHeaders()));
  }

  const restoreFocus = () => {
    const root = cellElement.closest(".simple-table-root");
    root
      ?.querySelector<HTMLElement>(`.st-header-cell[data-accessor="${String(live.accessor)}"]`)
      ?.focus();
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(restoreFocus);
  });
};

export const attachHeaderKeyboard = (
  cellElement: HTMLElement,
  header: ColumnDef,
  context: HeaderRenderContext,
): void => {
  const isSelectionColumn = Boolean(header.isSelectionColumn);
  if (isSelectionColumn) {
    cellElement.removeAttribute("tabindex");
    return;
  }

  cellElement.setAttribute("tabindex", "0");
  headerKeyboardContexts.set(cellElement, context);
  if (cellElement.dataset.stHeaderKeyboard === "1") return;
  cellElement.dataset.stHeaderKeyboard = "1";

  addTrackedEventListener(cellElement, "keydown", (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (event.target !== cellElement) return;
    const liveContext = headerKeyboardContexts.get(cellElement) ?? context;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const labelElement = cellElement.querySelector<HTMLElement>(".st-header-label");
      labelElement?.click();
      return;
    }
    if (!event.altKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      moveHeaderWithKeyboard(cellElement, header, liveContext, -1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      moveHeaderWithKeyboard(cellElement, header, liveContext, 1);
    }
  });
};

// Calculate header cell class names based on current state
export const calculateHeaderCellClasses = (
  cell: AbsoluteCell,
  context: HeaderRenderContext,
): string => {
  const { header, colIndex, parentHeader } = cell;
  const {
    collapsedHeaders,
    columnBorders,
    enableHeaderEditing,
    selectedColumns,
    columnsWithSelectedCells,
    draggedHeaderRef,
  } = context;

  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;
  const clickable = Boolean(header?.sortable);
  const isCollapsed = collapsedHeaders.has(header.accessor);

  const hasVisibleChildren = (() => {
    if (!header.children || header.children.length === 0) return false;

    if (isCollapsed) {
      return header.children.some((child) => {
        const showWhen = child.showWhen || DEFAULT_SHOW_WHEN;
        return showWhen === "parentCollapsed" || showWhen === "always";
      });
    }

    return true;
  })();

  const isSubHeader = parentHeader?.singleRowChildren;
  const shouldApplyParentClass = hasVisibleChildren && !header.singleRowChildren;

  const isLastColumnInSection = (() => {
    if (!columnBorders) return false;

    if (!header.children || header.children.length === 0) {
      return colIndex === context.lastHeaderIndex;
    } else {
      const leafIndices = getHeaderLeafIndices(header, colIndex);
      return leafIndices.includes(context.lastHeaderIndex);
    }
  })();

  const isHeaderSelected = (() => {
    if (!context.selectableColumns || isSelectionColumn) return false;

    const columnsToSelect = getHeaderLeafIndices(header, colIndex);
    return columnsToSelect.some((columnIndex) => selectedColumns.has(columnIndex));
  })();

  const hasHighlightedCell = (() => {
    if (isSelectionColumn) return false;

    const columnsToCheck = getHeaderLeafIndices(header, colIndex);
    return columnsToCheck.some((columnIndex) => columnsWithSelectedCells.has(columnIndex));
  })();

  return [
    "st-header-cell",
    draggedHeaderRef.current?.accessor === header.accessor ? "st-dragging" : "",
    clickable ? "clickable" : "",
    shouldApplyParentClass ? "parent" : "",
    isSubHeader ? "st-sub-header" : "",
    isLastColumnInSection ? "st-last-column" : "",
    enableHeaderEditing && !isSelectionColumn ? "st-header-editable" : "",
    isHeaderSelected ? "st-header-selected" : "",
    hasHighlightedCell && !isHeaderSelected ? "st-header-has-highlighted-cell" : "",
  ]
    .filter(Boolean)
    .join(" ");
};

/**
 * Renders a custom header's `headerRenderer` output into the `.st-header-label`
 * element, passing freshly built sort/filter/collapse icons as `components`.
 *
 * Shared by initial creation ({@link createHeaderCellElement}) and in-place icon
 * refresh ({@link refreshHeaderCellIcons}). The refresh path is what makes
 * `components.sortIcon` appear (and stay current) when sorting toggles after the
 * cell already exists: the sort icon only exists for the active sort column, so a
 * custom header must be re-rendered with the new icon instead of being skipped.
 *
 * Framework adapters (e.g. React) may return the same host element already
 * mounted in `labelElement` and update props in place. In that case we skip
 * dispose/clear so stateful header UI is not remounted on every sort/filter.
 */
const renderHeaderRendererContent = (
  labelElement: HTMLElement,
  header: AbsoluteCell["header"],
  colIndex: number,
  context: HeaderRenderContext,
  icons: {
    sortIcon: HTMLElement | null;
    filterIcon: HTMLElement | null;
    collapseIcon: HTMLElement | null;
  },
): void => {
  const labelContent = createLabelContent(header, context);

  const renderedContent = header.headerRenderer!({
    accessor: header.accessor,
    colIndex,
    header,
    components: {
      sortIcon: icons.sortIcon || undefined,
      filterIcon: icons.filterIcon || undefined,
      collapseIcon: icons.collapseIcon || undefined,
      labelContent,
    },
  });

  // In-place update: adapter reused the existing host (already a child of the
  // label). Do not dispose or clear — that would remount React/Vue/Solid trees.
  if (renderedContent instanceof HTMLElement && renderedContent.parentElement === labelElement) {
    return;
  }

  // Full replace: discard the previous renderer subtree (React portal, etc.)
  // before replacing the label's children. Without this, swapping to a new host
  // orphans the prior portal — floating UI portaled to document.body
  // (tooltips/popovers) stays mounted under a detached anchor.
  context.onRendererHostDiscard?.(labelElement);
  removeFloatingHeaderTooltips(labelElement);
  labelElement.innerHTML = "";

  // The headerRenderer should return a DOM element (HTMLElement). The React
  // adapter wraps React-based headerRenderers to convert them to DOM elements.
  if (renderedContent instanceof HTMLElement) {
    labelElement.appendChild(renderedContent);
  } else {
    // Fallback to default rendering if not a DOM element.
    labelElement.appendChild(labelContent);
  }
};

export const createHeaderCellElement = (
  cell: AbsoluteCell,
  context: HeaderRenderContext,
): HTMLElement => {
  const { header, colIndex } = cell;
  const { reverse } = context;

  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;

  // Get class names
  const classNames = calculateHeaderCellClasses(cell, context);

  const cellElement = document.createElement("div");
  cellElement.className = classNames;
  cellElement.id = getCellId({ accessor: header.accessor, rowId: "header" });
  cellElement.setAttribute("data-accessor", String(header.accessor));
  cellElement.setAttribute("role", "columnheader");
  cellElement.setAttribute("aria-colindex", String(colIndex + 1));
  attachHeaderKeyboard(cellElement, header, context);
  // Grouped/nested header cells span their visible leaf columns; expose that
  // span so the column hierarchy isn't flattened for AT.
  if (header.children && header.children.length > 0) {
    const colspan = getHeaderColspan(header, context.headers, context.collapsedHeaders);
    cellElement.setAttribute("aria-colspan", String(colspan));
  }
  // A collapsible column header is itself the expand/collapse control's owner,
  // so expose its expanded state on the columnheader (not only on the icon).
  if (hasCollapsibleChildren(header)) {
    const collapsedSet = context.getCollapsedHeaders?.() ?? context.collapsedHeaders;
    cellElement.setAttribute("aria-expanded", String(!collapsedSet.has(header.accessor)));
  }

  if (header.sortable) {
    if (context.sort?.key.accessor === header.accessor) {
      cellElement.setAttribute(
        "aria-sort",
        context.sort.direction === "asc" ? "ascending" : "descending",
      );
    } else {
      cellElement.setAttribute("aria-sort", "none");
    }
  }

  syncHeaderAriaSelected(cellElement, header, context, colIndex);

  const headerDescription = getHeaderDescription(header, Boolean(header.filterable));
  if (headerDescription) {
    const descriptionId = getHeaderDescriptionId(header.accessor);
    cellElement.setAttribute("aria-describedby", descriptionId);

    const descriptionSpan = document.createElement("span");
    descriptionSpan.id = descriptionId;
    descriptionSpan.className = "st-sr-only";
    descriptionSpan.textContent = headerDescription;
    cellElement.appendChild(descriptionSpan);
  }

  cellElement.style.position = "absolute";
  setAbsoluteCellPosition(cellElement, cell.left, cell.top);
  cellElement.style.width = `${cell.width}px`;
  cellElement.style.height = `${cell.height}px`;

  const sortIcon = createSortIcon(header, context);
  const filterIcon = createFilterIcon(header, context);
  const collapseIcon = createCollapseIcon(header, context);

  // Right-pinned columns resize from their leading (left) edge so the handle
  // sits between the main section and the pinned strip. `reverse` (RTL) flips
  // the visual direction, so XOR it with the pinned-right flag.
  const placeResizeHandleAtStart = reverse !== (context.pinned === "right");

  if (placeResizeHandleAtStart) {
    const resizeHandle = createResizeHandle(header, context);
    if (resizeHandle) {
      cellElement.appendChild(resizeHandle);
    }
  }

  if (!header.headerRenderer && header.align === "right") {
    if (collapseIcon) cellElement.appendChild(collapseIcon);
    if (filterIcon) cellElement.appendChild(filterIcon);
    if (sortIcon) cellElement.appendChild(sortIcon);
  }

  const labelElement = document.createElement("div");
  labelElement.className = "st-header-label";

  if (header.headerRenderer) {
    renderHeaderRendererContent(labelElement, header, colIndex, context, {
      sortIcon,
      filterIcon,
      collapseIcon,
    });
  } else {
    const labelContent = createLabelContent(header, context);
    labelElement.appendChild(labelContent);
  }

  const handleClick = (event: MouseEvent) => {
    if (!isSelectionColumn) {
      const live = findHeaderByAccessor(context.getHeaders(), header.accessor) ?? header;
      handleColumnHeaderClick(event, live, colIndex, context);
    }
  };

  addTrackedEventListener(labelElement, "click", handleClick as EventListener);

  const handleDoubleClick = (event: MouseEvent) => {
    if (!isSelectionColumn) {
      const live = findHeaderByAccessor(context.getHeaders(), header.accessor) ?? header;
      handleColumnHeaderDoubleClick(event, live, context);
    }
  };

  addTrackedEventListener(labelElement, "dblclick", handleDoubleClick as EventListener);

  attachDragHandlers(labelElement, cellElement, header, context);

  cellElement.appendChild(labelElement);

  if (!header.headerRenderer && header.align !== "right") {
    if (collapseIcon) cellElement.appendChild(collapseIcon);
    if (filterIcon) cellElement.appendChild(filterIcon);
    if (sortIcon) cellElement.appendChild(sortIcon);
  }

  if (!placeResizeHandleAtStart) {
    const resizeHandle = createResizeHandle(header, context);
    if (resizeHandle) {
      cellElement.appendChild(resizeHandle);
    }
  }

  if (context.headerRegistry && !header.isSelectionColumn) {
    const key = String(header.accessor);
    context.headerRegistry.set(key, {
      setEditing: (editing: boolean) => {
        if (editing) {
          const labelTextSpan = labelElement.querySelector(".st-header-label-text") as HTMLElement;
          if (labelTextSpan) {
            labelTextSpan.innerHTML = "";
            const input = createEditableInput(header, context, labelTextSpan);
            labelTextSpan.appendChild(input);
          }
        }
      },
    });
  }

  cellElement.dataset.stHeaderLabel = String(header.label ?? "");
  cellElement.dataset.stHeaderPaint = headerPaintKey(header);
  cellElement.dataset.stHasHeaderRenderer = header.headerRenderer ? "1" : "0";

  syncHeaderDropdown(cellElement, header, context, colIndex);

  return cellElement;
};

export const syncHeaderDropdown = (
  cellElement: HTMLElement,
  header: ColumnDef,
  context: HeaderRenderContext,
  colIndex: number,
): void => {
  cellElement.querySelector(".st-header-dropdown-container")?.remove();
  if (!context.headerDropdown || header.isSelectionColumn) return;

  const isOpen = context.activeHeaderDropdownRef?.current?.accessor === header.accessor;
  cellElement.setAttribute("aria-haspopup", "true");
  cellElement.setAttribute("aria-expanded", String(isOpen));
  const rect = cellElement.getBoundingClientRect();
  const rendered = context.headerDropdown({
    accessor: header.accessor,
    colIndex,
    header,
    isOpen,
    onClose: () => {
      if (context.activeHeaderDropdownRef) {
        context.activeHeaderDropdownRef.current = null;
      }
      context.forceUpdate();
    },
    position: { top: rect.bottom, left: rect.left },
  });
  if (!rendered) return;

  const container = document.createElement("div");
  container.className = "st-header-dropdown-container";
  if (typeof rendered === "string") {
    container.textContent = rendered;
  } else {
    container.appendChild(rendered);
  }
  cellElement.appendChild(container);
};

export const getLastHeaderIndex = (absoluteCells: AbsoluteCell[]): number => {
  if (absoluteCells.length === 0) return -1;
  // With grouped headers, the last array entry is often a parent cell whose colIndex is the
  // group's start, not the rightmost leaf — use the maximum leaf index present.
  return Math.max(...absoluteCells.map((c) => c.colIndex));
};

/** Replace sort/filter/collapse icons on an existing header cell, preserving label/drag handlers. */
export const refreshHeaderCellIcons = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
  context: HeaderRenderContext,
  colIndex: number,
): void => {
  const sortIcon = createSortIcon(header, context);
  const filterIcon = createFilterIcon(header, context);
  const collapseIcon = createCollapseIcon(header, context);

  // Custom headers own where the icons live (inside their own markup), so we
  // can't surgically swap individual icon nodes. Re-run the renderer with the
  // freshly built icons and replace the label content. Without this, a custom
  // header's `components.sortIcon` never appears when the sort toggles after the
  // cell was first created (the sort icon only exists for the active column).
  if (header.headerRenderer) {
    const labelElement = cellElement.querySelector(".st-header-label") as HTMLElement | null;
    if (labelElement) {
      renderHeaderRendererContent(labelElement, header, colIndex, context, {
        sortIcon,
        filterIcon,
        collapseIcon,
      });
    }
    return;
  }

  const oldSortIcon = cellElement.querySelector('.st-icon-container[aria-label*="Sort"]');
  const oldFilterIcon = cellElement.querySelector('.st-icon-container[aria-label*="Filter"]');
  const oldCollapseIcon = cellElement.querySelector(".st-expand-icon-container");

  oldSortIcon?.remove();
  oldFilterIcon?.remove();
  oldCollapseIcon?.remove();

  if (header.align === "right") {
    if (collapseIcon) cellElement.insertBefore(collapseIcon, cellElement.firstChild);
    if (filterIcon) cellElement.insertBefore(filterIcon, cellElement.firstChild);
    if (sortIcon) cellElement.insertBefore(sortIcon, cellElement.firstChild);
  } else {
    const resizeHandle = cellElement.querySelector(".st-header-resize-handle-container");
    // In right-pinned cells the resize handle is the FIRST child (leading edge),
    // so the trailing icons should just be appended rather than inserted before it.
    const resizeHandleIsTrailing =
      resizeHandle != null && resizeHandle !== cellElement.firstChild;
    if (sortIcon) {
      if (resizeHandleIsTrailing) {
        cellElement.insertBefore(sortIcon, resizeHandle);
      } else {
        cellElement.appendChild(sortIcon);
      }
    }
    if (filterIcon) {
      if (resizeHandleIsTrailing) {
        cellElement.insertBefore(filterIcon, resizeHandle);
      } else {
        cellElement.appendChild(filterIcon);
      }
    }
    if (collapseIcon) {
      if (resizeHandleIsTrailing) {
        cellElement.insertBefore(collapseIcon, resizeHandle);
      } else {
        cellElement.appendChild(collapseIcon);
      }
    }
  }
};

/** Fields that reused header cells must paint from the current column. */
const headerPaintKey = (header: AbsoluteCell["header"]): string => {
  const enums = (header.enumOptions ?? []).map((o) => `${o.label}:${o.value}`).join(",");
  const ops = (header.filterOperators ?? []).join(",");
  return [
    String(header.label ?? ""),
    header.tooltip ?? "",
    header.align ?? "",
    header.filterable ? "1" : "0",
    header.sortable ? "1" : "0",
    header.type ?? "",
    header.disableReorder ? "1" : "0",
    header.headerRenderer ? "1" : "0",
    enums,
    ops,
  ].join("\0");
};

const syncHeaderDescription = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
): void => {
  const descriptionId = getHeaderDescriptionId(header.accessor);
  const nextText = getHeaderDescription(header, Boolean(header.filterable));
  let desc: HTMLElement | null = null;
  for (const child of Array.from(cellElement.children)) {
    if (child instanceof HTMLElement && child.classList.contains("st-sr-only")) {
      desc = child;
      break;
    }
  }

  if (!nextText) {
    desc?.remove();
    cellElement.removeAttribute("aria-describedby");
    return;
  }

  if (!desc) {
    desc = document.createElement("span");
    desc.id = descriptionId;
    desc.className = "st-sr-only";
    cellElement.appendChild(desc);
  }
  desc.textContent = nextText;
  cellElement.setAttribute("aria-describedby", descriptionId);
};

const syncHeaderAriaSelected = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
  context: HeaderRenderContext,
  colIndex: number,
): void => {
  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;
  if (!context.selectableColumns || isSelectionColumn) {
    cellElement.removeAttribute("aria-selected");
    return;
  }
  const selectedColumns = context.getSelectedColumns?.() ?? context.selectedColumns;
  const columnsToSelect = getHeaderLeafIndices(header, colIndex);
  const isHeaderSelected = columnsToSelect.some((columnIndex) => selectedColumns.has(columnIndex));
  cellElement.setAttribute("aria-selected", isHeaderSelected ? "true" : "false");
};

const syncHeaderAriaSort = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
  context: HeaderRenderContext,
): void => {
  if (header.sortable) {
    if (context.sort?.key.accessor === header.accessor) {
      cellElement.setAttribute(
        "aria-sort",
        context.sort.direction === "asc" ? "ascending" : "descending",
      );
    } else {
      cellElement.setAttribute("aria-sort", "none");
    }
  } else {
    cellElement.removeAttribute("aria-sort");
  }
};

/** Set or clear the label's draggable attribute from `columnReordering`. */
export const syncHeaderDragAttribute = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
  context: HeaderRenderContext,
): void => {
  const labelElement = cellElement.querySelector<HTMLElement>(".st-header-label");
  if (!labelElement) return;
  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;
  if (!context.columnReordering || isSelectionColumn || header.disableReorder) {
    labelElement.removeAttribute("draggable");
  } else {
    labelElement.setAttribute("draggable", "true");
  }
};

/** Keep a reused header cell in sync with the current column definition. */
export const syncHeaderCellLabel = (
  cellElement: HTMLElement,
  header: AbsoluteCell["header"],
  context: HeaderRenderContext,
  colIndex: number,
): void => {
  const live = findHeaderByAccessor(context.getHeaders(), header.accessor) ?? header;
  syncHeaderAriaSort(cellElement, live, context);
  syncHeaderAriaSelected(cellElement, live, context, colIndex);
  const nextPaint = headerPaintKey(live);
  if (cellElement.dataset.stHeaderPaint === nextPaint) return;

  const hadRenderer = cellElement.dataset.stHasHeaderRenderer === "1";
  const hasRenderer = Boolean(live.headerRenderer);
  const labelElement = cellElement.querySelector<HTMLElement>(".st-header-label");

  if (hasRenderer) {
    refreshHeaderCellIcons(cellElement, live, context, colIndex);
  } else {
    if (hadRenderer && labelElement) {
      context.onRendererHostDiscard?.(labelElement);
      removeFloatingHeaderTooltips(labelElement);
      labelElement.innerHTML = "";
      labelElement.appendChild(createLabelContent(live, context));
    } else {
      const labelText = cellElement.querySelector<HTMLElement>(".st-header-label-text");
      if (labelText && !live.isSelectionColumn) {
        labelText.textContent = String(live.label ?? "");
        labelText.className = `st-header-label-text ${columnAlignClass(live.align)}`;
      }
    }
    refreshHeaderCellIcons(cellElement, live, context, colIndex);
  }

  syncHeaderDescription(cellElement, live);
  syncHeaderDragAttribute(cellElement, live, context);

  cellElement.dataset.stHeaderLabel = String(live.label ?? "");
  cellElement.dataset.stHeaderPaint = nextPaint;
  cellElement.dataset.stHasHeaderRenderer = hasRenderer ? "1" : "0";
};
