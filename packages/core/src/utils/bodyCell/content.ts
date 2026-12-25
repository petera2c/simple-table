import ColumnDef from "../../types/ColumnDef";
import CellValue from "../../types/CellValue";
import { formatDate } from "../formatters";
import { getNestedValue, hasNestedRows, expandStateKey, isRowExpanded as getIsRowExpanded } from "../rowUtils";
import { createLineAreaChart } from "../charts/createLineAreaChart";
import { createBarChart } from "../charts/createBarChart";
import { AbsoluteBodyCell, CellRenderContext } from "./types";
import { createSelectionCheckbox, createRowButtons } from "./selection";
import { createExpandIcon } from "./expansion";

// Format cell content for display
export const formatCellContent = (
  content: CellValue,
  header: ColumnDef,
  colIndex: number,
  row: any,
  rowIndex: number,
): string | null => {
  // Apply valueFormatter first if it exists
  if (header.valueFormatter) {
    const formatted = header.valueFormatter({
      accessor: header.accessor,
      colIndex,
      row,
      rowIndex,
      value: content,
    });
    // If formatter returns a React element, we can't use it - return string representation
    if (typeof formatted === "object" && formatted !== null) {
      return String(content);
    }
    return String(formatted);
  }

  // Handle different types
  if (typeof content === "boolean") {
    return content ? "True" : "False";
  } else if (Array.isArray(content)) {
    if (content.length === 0) {
      return "[]";
    }
    return content
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          return JSON.stringify(item);
        }
        return String(item);
      })
      .join(", ");
  } else if (
    header.type === "date" &&
    content !== null &&
    content !== undefined &&
    (typeof content === "string" ||
      typeof content === "number" ||
      (typeof content === "object" && (content as any) instanceof Date))
  ) {
    return formatDate(content);
  } else if (content === null || content === undefined) {
    return "";
  }

  return String(content);
};

// Create cell content (main display area)
export type ExpandChromeKind = "icon" | "placeholder" | "none";

/** Whether this cell should show a real caret, a spacer, or neither. */
export const getExpandChromeKind = (
  cell: AbsoluteBodyCell,
  context: CellRenderContext,
): ExpandChromeKind => {
  const { header, row, depth } = cell;
  if (!header.expandable) return "none";

  const currentGroupingKey = context.rowGrouping && context.rowGrouping[depth];
  const cellHasChildren = currentGroupingKey ? hasNestedRows(row, currentGroupingKey) : false;
  const canExpandFurther = Boolean(context.rowGrouping && depth < context.rowGrouping.length);
  const isRowExpandable = context.canExpandRowGroup ? context.canExpandRowGroup(row) : true;
  const hasNestedTableConfig = !!header.nestedTable;
  const hasDynamicLoading = !!context.onRowGroupExpand;
  const shouldShowExpandIcon =
    (cellHasChildren && canExpandFurther && isRowExpandable) ||
    hasNestedTableConfig ||
    (hasDynamicLoading && canExpandFurther && isRowExpandable);

  if (shouldShowExpandIcon) return "icon";
  if (canExpandFurther) return "placeholder";
  return "none";
};

export const readExpandChromeKind = (contentSpan: HTMLElement): ExpandChromeKind => {
  const existing = contentSpan.querySelector(".st-expand-icon-container");
  if (!existing) return "none";
  return existing.classList.contains("placeholder") ? "placeholder" : "icon";
};

export const createCellContent = (
  cell: AbsoluteBodyCell,
  context: CellRenderContext,
  contentSpan: HTMLElement,
): void => {
  const { header, row, rowIndex, colIndex, depth, rowId } = cell;

  const content = getNestedValue(row, header.accessor);

  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;

  if (cell.tableRow.isLoadingSkeleton) {
    // Show loading skeleton
    const skeleton = document.createElement("div");
    skeleton.className = "st-loading-skeleton";
    contentSpan.appendChild(skeleton);
    return;
  }

  if (isSelectionColumn) {
    // Selection column: checkbox/row number + row buttons
    const selectionContent = document.createElement("div");
    selectionContent.className = "st-selection-cell-content";

    const selectionControl = document.createElement("div");
    selectionControl.className = "st-selection-control";

    // For now, always show checkbox (hover state handled by CSS)
    const isChecked = context.isRowSelected
      ? context.isRowSelected(cell.stableRowKey ?? String(rowId))
      : false;
    const checkbox = createSelectionCheckbox(cell, context, isChecked);
    selectionControl.appendChild(checkbox);

    selectionContent.appendChild(selectionControl);

    // Add row buttons if any
    const buttons = createRowButtons(cell, context);
    if (buttons) {
      selectionContent.appendChild(buttons);
    }

    contentSpan.appendChild(selectionContent);
    return;
  }

  const expandChrome = getExpandChromeKind(cell, context);

  if (expandChrome !== "none") {
    const expandedDepthsSet = new Set(context.expandedDepths);
    const expandRowKey = expandStateKey(cell.tableRow);
    const isExpanded = getIsRowExpanded(
      expandRowKey,
      depth,
      expandedDepthsSet,
      context.expandedRows,
      context.collapsedRows,
    );

    const expandIcon = createExpandIcon(cell, context, isExpanded, {
      placeholder: expandChrome === "placeholder",
    });
    contentSpan.appendChild(expandIcon);
  }

  // Handle chart rendering (SVG for pixel-perfect scaling, matching main branch)
  if (header.type === "lineAreaChart" && Array.isArray(content)) {
    const numericData = (content as any[]).filter(
      (item: any) => typeof item === "number",
    ) as number[];
    if (numericData.length > 0) {
      const result = createLineAreaChart({
        data: numericData,
        width: "100%",
        height: 30,
        ...header.chartOptions,
      });
      if (result?.element) {
        contentSpan.appendChild(result.element);
      }
      return;
    }
  } else if (header.type === "barChart" && Array.isArray(content)) {
    const numericData = (content as any[]).filter(
      (item: any) => typeof item === "number",
    ) as number[];
    if (numericData.length > 0) {
      const result = createBarChart({
        data: numericData,
        width: "100%",
        height: 30,
        ...header.chartOptions,
      });
      if (result?.element) {
        contentSpan.appendChild(result.element);
      }
      return;
    }
  }

  // Handle custom cell renderer
  if (header.cellRenderer) {
    try {
      const rendered = header.cellRenderer({
        accessor: header.accessor,
        colIndex,
        row,
        rowIndex: cell.tableRow.absoluteRowIndex || rowIndex,
        rowPath: cell.tableRow.rowPath,
        theme: context.theme as any,
        value: content,
        formattedValue: header.valueFormatter?.({
          accessor: header.accessor,
          colIndex,
          row,
          rowIndex,
          value: content,
        }),
      });

      // If renderer returns a string or number, use it as text
      if (typeof rendered === "string" || typeof rendered === "number") {
        const textNode = document.createTextNode(String(rendered));
        contentSpan.appendChild(textNode);
      } else if (rendered instanceof Node) {
        // Full control: consumer returns an HTMLElement, DocumentFragment, or other Node
        contentSpan.appendChild(rendered);
      } else if (rendered !== null && rendered !== undefined && typeof rendered === "object") {
        // Unknown object (e.g. React element) – fall back to formatted content
        const formatted = formatCellContent(content, header, colIndex, row, rowIndex);
        if (formatted !== null) {
          const textNode = document.createTextNode(formatted);
          contentSpan.appendChild(textNode);
        }
      }
    } catch (error) {
      console.error("Error rendering cell:", error);
      const formatted = formatCellContent(content, header, colIndex, row, rowIndex);
      if (formatted !== null) {
        const textNode = document.createTextNode(formatted);
        contentSpan.appendChild(textNode);
      }
    }
    return;
  }

  // Default: format and display content
  const formatted = formatCellContent(content, header, colIndex, row, rowIndex);
  if (formatted !== null) {
    const textNode = document.createTextNode(formatted);
    contentSpan.appendChild(textNode);
  }
};

/**
 * Paint a custom cell renderer, reusing the existing host when the renderer
 * returns the node already in `contentSpan`. Returns false when the caller
 * should fall back to a full content rebuild.
 */
export const paintCellRendererContent = (
  cell: AbsoluteBodyCell,
  context: CellRenderContext,
  contentSpan: HTMLElement,
): boolean => {
  const { header, row, rowIndex, colIndex } = cell;
  if (!header.cellRenderer) return false;
  if (cell.tableRow.isLoadingSkeleton) return false;

  const content = getNestedValue(row, header.accessor);
  let rendered: ReturnType<NonNullable<ColumnDef["cellRenderer"]>>;
  try {
    rendered = header.cellRenderer({
      accessor: header.accessor,
      colIndex,
      row,
      rowIndex: cell.tableRow.absoluteRowIndex || rowIndex,
      rowPath: cell.tableRow.rowPath,
      theme: context.theme as any,
      value: content,
      formattedValue: header.valueFormatter?.({
        accessor: header.accessor,
        colIndex,
        row,
        rowIndex,
        value: content,
      }),
    });
  } catch (error) {
    console.error("Error rendering cell:", error);
    const expandChrome = contentSpan.querySelector(".st-expand-icon-container");
    context.onRendererHostDiscard?.(contentSpan);
    for (const child of Array.from(contentSpan.childNodes)) {
      if (child !== expandChrome) {
        contentSpan.removeChild(child);
      }
    }
    const formatted = formatCellContent(content, header, colIndex, row, rowIndex);
    if (formatted !== null) {
      contentSpan.appendChild(document.createTextNode(formatted));
    }
    return true;
  }

  if (rendered instanceof Node && contentSpan.contains(rendered)) {
    return true;
  }

  const expandChrome = contentSpan.querySelector(".st-expand-icon-container");
  context.onRendererHostDiscard?.(contentSpan);
  for (const child of Array.from(contentSpan.childNodes)) {
    if (child !== expandChrome) {
      contentSpan.removeChild(child);
    }
  }

  if (typeof rendered === "string" || typeof rendered === "number") {
    contentSpan.appendChild(document.createTextNode(String(rendered)));
  } else if (rendered instanceof Node) {
    contentSpan.appendChild(rendered);
  } else if (rendered !== null && rendered !== undefined && typeof rendered === "object") {
    const formatted = formatCellContent(content, header, colIndex, row, rowIndex);
    if (formatted !== null) {
      contentSpan.appendChild(document.createTextNode(formatted));
    }
  }
  return true;
};
