import { TABLE_HEADER_CELL_WIDTH_DEFAULT } from "../../consts/general-consts";
import ColumnDef, { Accessor } from "../../types/ColumnDef";
import { getCellId } from "../cellUtils";
import { getElementByIdInTable, resolveTableRoot } from "../tableDomScope";
import {
  calculateHeaderContentWidth,
  getAllVisibleLeafHeaders,
  getHeaderMinWidth,
  getHeaderWidthInPixels,
  removeAllFractionalWidths,
} from "../headerWidthUtils";
import {
  getHeaderIndexPath,
  getSiblingArray,
  setSiblingArray,
} from "../../managers/DragHandlerManager";
import { applyColumnAutoFitWithAutoExpand, handleResizeStart } from "../resizeUtils";
import { updateColumnWidthsInDOM } from "../resizeUtils/domUpdates";
import { HeaderRenderContext } from "./types";
import { addTrackedEventListener, throttle } from "./eventTracking";

const getStyleRoot = (context: HeaderRenderContext): HTMLElement | null => {
  const main = context.mainBodyRef?.current;
  if (!main) return null;
  return resolveTableRoot(main) ?? main;
};

const findHeaderInTree = (roots: ColumnDef[], accessor: Accessor): ColumnDef | undefined => {
  for (const h of roots) {
    if (h.accessor === accessor) return h;
    if (h.children?.length) {
      const found = findHeaderInTree(h.children, accessor);
      if (found) return found;
    }
  }
  return undefined;
};

/** Align storage `width` with painted layout so auto-expand resize math matches the viewport. */
const syncVisibleLeafWidthsFromDom = (
  roots: ColumnDef[],
  collapsedHeaders: Set<Accessor> | undefined,
  searchRoot: ParentNode | null,
): void => {
  const leaves = getAllVisibleLeafHeaders(roots, collapsedHeaders);
  for (const leaf of leaves) {
    const cell = getElementByIdInTable(
      searchRoot,
      getCellId({ accessor: leaf.accessor, rowId: "header" }),
    );
    const w = cell?.offsetWidth;
    if (w != null && w > 0) {
      leaf.width = w;
    }
  }
};

export const createResizeHandle = (
  header: ColumnDef,
  context: HeaderRenderContext,
): HTMLElement | null => {
  const { columnResizing } = context;
  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;

  if (!columnResizing || isSelectionColumn) {
    return null;
  }

  const resizeContainer = document.createElement("div");
  resizeContainer.className = "st-header-resize-handle-container";
  resizeContainer.setAttribute("role", "separator");
  resizeContainer.setAttribute("aria-label", `Resize ${header.label} column`);
  resizeContainer.setAttribute("aria-orientation", "vertical");
  resizeContainer.setAttribute("tabindex", "0");
  resizeContainer.setAttribute(
    "aria-valuenow",
    String(getHeaderWidthInPixels(header, getStyleRoot(context))),
  );

  const resizeHandle = document.createElement("div");
  resizeHandle.className = "st-header-resize-handle";
  resizeContainer.appendChild(resizeHandle);

  const measureOptions = (leafHeader: ColumnDef) => ({
    rows: context.rows,
    header: leafHeader,
    // maxWidth/min/autoSizeMode are read from the header inside the measurer;
    // hybrid sampling defaults apply. Visible rendered cells (already painted on
    // double-click) are folded in for accurate custom-renderer widths.
    styleRoot: getStyleRoot(context),
    autoSizeMode: leafHeader.autoSizeMode,
    sortIcon: context.icons.sortUp,
    filterIcon: context.icons.filter,
    expandIcon: context.icons.expand,
    onRendererHostDiscard: context.onRendererHostDiscard,
  });

  /** Live header tree with visible leaf widths aligned to painted layout. */
  const resolveResizeHeaders = (): {
    headers: ColumnDef[];
    header: ColumnDef;
    collapsedHeaders: Set<Accessor>;
  } => {
    const collapsedHeaders = context.getCollapsedHeaders?.() ?? context.collapsedHeaders;
    const storage = context.getHeaders();
    syncVisibleLeafWidthsFromDom(storage, collapsedHeaders, getStyleRoot(context));
    const storageHeader = findHeaderInTree(storage, header.accessor) ?? header;
    return { headers: storage, header: storageHeader, collapsedHeaders };
  };

  const performAutoFit = () => {
    const headerCell = getElementByIdInTable(
      getStyleRoot(context),
      getCellId({ accessor: header.accessor, rowId: "header" }),
    );

    if (context.autoExpandColumns) {
      const { headers: resizeHeaders, header: resizeHeader, collapsedHeaders } =
        resolveResizeHeaders();
      applyColumnAutoFitWithAutoExpand({
        header: resizeHeader,
        headers: resizeHeaders,
        collapsedHeaders,
        containerWidth: context.containerWidth,
        mainBodyRef: context.mainBodyRef,
        reverse: context.reverse,
        headerCellElement: headerCell,
        getTargetLeafWidth: (leafHeader) =>
          calculateHeaderContentWidth(leafHeader.accessor, measureOptions(leafHeader)).width,
        onAutoExpandNaturalWidths: context.onAutoExpandNaturalWidths,
        shrinkFloors: context.getShrinkFloors?.(),
      });
      const next = [...resizeHeaders];
      context.setHeaders(next);
      if (context.onColumnWidthChange) {
        context.onColumnWidthChange(next);
      }
      return;
    }

    const { headers: resizeHeaders, header: resizeHeader, collapsedHeaders } =
      resolveResizeHeaders();
    const contentWidth = calculateHeaderContentWidth(
      resizeHeader.accessor,
      measureOptions(resizeHeader),
    ).width;

    const path = getHeaderIndexPath(resizeHeaders, resizeHeader.accessor);
    if (!path) return;

    const siblings = getSiblingArray(resizeHeaders, path);
    const headerIndex = path[path.length - 1];

    const updatedSiblings = siblings.map((h, i) =>
      i === headerIndex ? { ...h, width: contentWidth } : h,
    );

    const updatedHeaders = setSiblingArray(resizeHeaders, path, updatedSiblings);

    updatedHeaders.forEach((h) => removeAllFractionalWidths(h, getStyleRoot(context)));

    const pathLeaf = updatedSiblings[headerIndex];
    const override = new Map<string, number>();
    if (pathLeaf && typeof pathLeaf.width === "number") {
      override.set(String(pathLeaf.accessor), pathLeaf.width);
    }

    updateColumnWidthsInDOM(
      updatedHeaders,
      collapsedHeaders as Set<string>,
      override,
      getStyleRoot(context),
    );

    context.setHeaders(updatedHeaders);

    if (context.onColumnWidthChange) {
      context.onColumnWidthChange(updatedHeaders);
    }
  };

  const applyWidth = (nextWidth: number) => {
    const { headers: resizeHeaders, header: resizeHeader, collapsedHeaders } =
      resolveResizeHeaders();
    const minWidth = getHeaderMinWidth(resizeHeader);
    let width = Math.max(nextWidth, minWidth);
    if (typeof resizeHeader.maxWidth === "number") {
      width = Math.min(width, resizeHeader.maxWidth);
    }

    const path = getHeaderIndexPath(resizeHeaders, resizeHeader.accessor);
    if (!path) return;

    const siblings = getSiblingArray(resizeHeaders, path);
    const headerIndex = path[path.length - 1];
    const updatedSiblings = siblings.map((h, i) =>
      i === headerIndex ? { ...h, width } : h,
    );
    const updatedHeaders = setSiblingArray(resizeHeaders, path, updatedSiblings);
    updatedHeaders.forEach((h) => removeAllFractionalWidths(h, getStyleRoot(context)));

    const override = new Map<string, number>();
    override.set(String(resizeHeader.accessor), width);
    const collapsed = new Set(Array.from(collapsedHeaders, String));
    updateColumnWidthsInDOM(
      updatedHeaders,
      collapsed,
      override,
      getStyleRoot(context),
    );
    context.setHeaders(updatedHeaders);
    resizeContainer.setAttribute("aria-valuenow", String(width));
    if (context.onColumnWidthChange) {
      context.onColumnWidthChange(updatedHeaders);
    }
  };

  let lastAutoFitAt = 0;
  const runAutoFitDebounced = () => {
    const now = Date.now();
    if (now - lastAutoFitAt < 120) return;
    lastAutoFitAt = now;
    performAutoFit();
  };

  const handleMouseDown = (event: MouseEvent) => {
    if (event.detail >= 2) {
      event.preventDefault();
      runAutoFitDebounced();
      return;
    }
    const startWidth = getElementByIdInTable(
      getStyleRoot(context),
      getCellId({ accessor: header.accessor, rowId: "header" }),
    )?.offsetWidth;

    throttle(() => {
      const { headers: resizeHeaders, header: resizeHeader, collapsedHeaders } =
        resolveResizeHeaders();
      handleResizeStart({
        autoExpandColumns: context.autoExpandColumns,
        collapsedHeaders,
        containerWidth: context.containerWidth,
        event: event,
        forceUpdate: context.forceUpdate,
        header: resizeHeader,
        headers: resizeHeaders,
        mainBodyRef: context.mainBodyRef,
        onColumnWidthChange: context.onColumnWidthChange,
        onAutoExpandNaturalWidths: context.onAutoExpandNaturalWidths,
        onUserColumnResize: context.onUserColumnResize,
        pinnedLeftRef: context.pinnedLeftRef,
        pinnedRightRef: context.pinnedRightRef,
        reverse: context.reverse,
        setHeaders: context.setHeaders,
        setIsResizing: context.setIsResizing,
        shrinkFloors: context.getShrinkFloors?.(),
        startWidth: startWidth ?? TABLE_HEADER_CELL_WIDTH_DEFAULT,
      });
    }, 10);
  };

  addTrackedEventListener(resizeContainer, "mousedown", handleMouseDown as EventListener);

  const handleTouchStart = (event: Event) => {
    const touchEvent = event as globalThis.TouchEvent;
    const startWidth = getElementByIdInTable(
      getStyleRoot(context),
      getCellId({ accessor: header.accessor, rowId: "header" }),
    )?.offsetWidth;

    throttle(() => {
      const { headers: resizeHeaders, header: resizeHeader, collapsedHeaders } =
        resolveResizeHeaders();
      handleResizeStart({
        autoExpandColumns: context.autoExpandColumns,
        collapsedHeaders,
        containerWidth: context.containerWidth,
        event: touchEvent as any,
        forceUpdate: context.forceUpdate,
        header: resizeHeader,
        headers: resizeHeaders,
        mainBodyRef: context.mainBodyRef,
        onColumnWidthChange: context.onColumnWidthChange,
        onAutoExpandNaturalWidths: context.onAutoExpandNaturalWidths,
        onUserColumnResize: context.onUserColumnResize,
        pinnedLeftRef: context.pinnedLeftRef,
        pinnedRightRef: context.pinnedRightRef,
        reverse: context.reverse,
        setHeaders: context.setHeaders,
        setIsResizing: context.setIsResizing,
        shrinkFloors: context.getShrinkFloors?.(),
        startWidth: startWidth ?? TABLE_HEADER_CELL_WIDTH_DEFAULT,
      });
    }, 10);
  };

  addTrackedEventListener(resizeContainer, "touchstart", handleTouchStart);

  addTrackedEventListener(resizeContainer, "dblclick", runAutoFitDebounced as EventListener);

  addTrackedEventListener(resizeContainer, "keydown", (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    const { header: resizeHeader } = resolveResizeHeaders();
    const current = getHeaderWidthInPixels(resizeHeader, getStyleRoot(context));
    const step = event.key === "ArrowRight" ? 10 : -10;
    applyWidth(current + step);
  });

  return resizeContainer;
};

/** Add or remove the resize handle to match `columnResizing`. */
export const syncResizeHandle = (
  cellElement: HTMLElement,
  header: ColumnDef,
  context: HeaderRenderContext,
): void => {
  const existing = cellElement.querySelector(".st-header-resize-handle-container");
  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;
  const shouldHave = Boolean(context.columnResizing) && !isSelectionColumn;

  if (!shouldHave) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute("tabindex", "0");
    return;
  }

  const handle = createResizeHandle(header, context);
  if (!handle) return;

  const placeAtStart = context.reverse !== (context.pinned === "right");
  if (placeAtStart) {
    cellElement.insertBefore(handle, cellElement.firstChild);
  } else {
    cellElement.appendChild(handle);
  }
};
