import type { ComponentObjectPropsOptions, Slot, Slots } from "vue";

const BOOLEAN_PROPS = [
  "autoExpandColumns",
  "cellUpdateFlash",
  "columnBorders",
  "columnReordering",
  "columnResizing",
  "copyHeadersToClipboard",
  "enableColumnEditor",
  "enableColumnEditorInitOpen",
  "enablePivotPanel",
  "enableHeaderEditing",
  "enablePagination",
  "enableRowSelection",
  "selectRowOnClick",
  "showRowSelectionColumn",
  "enableStickyParents",
  "enableVirtualization",
  "expandAll",
  "externalFilterHandling",
  "externalSortHandling",
  "hideFooter",
  "hideHeader",
  "hoverRowBackground",
  "includeHeadersInCSVExport",
  "isLoading",
  "oddColumnBackground",
  "oddEvenRowBackground",
  "selectableCells",
  "selectableColumns",
  "serverSidePagination",
];

const VALUE_PROPS = [
  "animations",
  "canExpandRowGroup",
  "className",
  "columnEditorConfig",
  "columns",
  "customTheme",
  "emptyStateRenderer",
  "errorStateRenderer",
  "footerRenderer",
  "footerRenderKey",
  "footerPosition",
  "getRowClass",
  "getRowId",
  "headerDropdown",
  "height",
  "icons",
  "infiniteScrollThreshold",
  "initialSortColumn",
  "initialSortDirection",
  "loadingStateRenderer",
  "maxHeight",
  "onCellClick",
  "onCellEdit",
  "onColumnOrderChange",
  "onColumnSelect",
  "onColumnVisibilityChange",
  "onColumnWidthChange",
  "onFilterChange",
  "onHeaderEdit",
  "onLoadMore",
  "onNextPage",
  "onPageChange",
  "onPivotChange",
  "onRowGroupExpand",
  "onRowSelectionChange",
  "onSortChange",
  "onTableReady",
  "pivot",
  "quickFilter",
  "rowButtons",
  "rowGrouping",
  "rowSelectionMode",
  "rowsPerPage",
  "scrollParent",
  "tableEmptyStateRenderer",
  "theme",
  "totalRowCount",
];

export const SIMPLE_TABLE_VUE_EMITS = [
  "cellClick",
  "cellEdit",
  "sortChange",
  "filterChange",
  "rowSelectionChange",
  "rowGroupExpand",
  "columnOrderChange",
  "columnVisibilityChange",
  "columnWidthChange",
  "pageChange",
  "loadMore",
  "headerEdit",
  "columnSelect",
  "pivotChange",
  "tableReady",
];

export function simpleTableVueProps(): ComponentObjectPropsOptions {
  const props: ComponentObjectPropsOptions = {
    rows: { required: true },
  };
  for (const name of BOOLEAN_PROPS) {
    props[name] = { type: Boolean, default: undefined };
  }
  for (const name of VALUE_PROPS) {
    props[name] = { default: undefined };
  }
  return props;
}

export function collectVueSlots(slots: Slots) {
  const cellSlots = new Map<string, Slot>();
  const headerSlots = new Map<string, Slot>();
  for (const name of Object.keys(slots)) {
    const slot = slots[name];
    if (!slot) continue;
    if (name.startsWith("cell-")) {
      cellSlots.set(name.slice(5), slot);
    }
    if (name.startsWith("header-")) {
      headerSlots.set(name.slice(7), slot);
    }
  }
  return {
    cellSlots,
    headerSlots,
    emptySlot: slots.empty,
    footerSlot: slots.footer,
    loadingSlot: slots.loading,
    errorSlot: slots.error,
  };
}

export function slotsFingerprint(slots: ReturnType<typeof collectVueSlots>): string {
  const cells = [...slots.cellSlots.keys()].sort().join(",");
  const headers = [...slots.headerSlots.keys()].sort().join(",");
  return [
    `c:${cells}`,
    `h:${headers}`,
    `e:${slots.emptySlot ? 1 : 0}`,
    `f:${slots.footerSlot ? 1 : 0}`,
    `l:${slots.loadingSlot ? 1 : 0}`,
    `r:${slots.errorSlot ? 1 : 0}`,
  ].join("|");
}

export function hasContentSlots(slots: ReturnType<typeof collectVueSlots>): boolean {
  return (
    slots.cellSlots.size > 0 ||
    slots.headerSlots.size > 0 ||
    Boolean(slots.emptySlot) ||
    Boolean(slots.footerSlot) ||
    Boolean(slots.loadingSlot) ||
    Boolean(slots.errorSlot)
  );
}
