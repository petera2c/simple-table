import { TableAPI } from "../../types/TableAPI";
import { SimpleTableConfig } from "../../types/SimpleTableConfig";
import ColumnDef, { Accessor } from "../../types/ColumnDef";
import Row from "../../types/Row";
import TableRow from "../../types/TableRow";
import SortColumn, { SortDirection } from "../../types/SortColumn";
import { FilterCondition, TableFilterState } from "../../types/FilterTypes";
import UpdateDataProps from "../../types/UpdateCellProps";
import type CellValue from "../../types/CellValue";
import { SetHeaderRenameProps, ExportToCSVProps } from "../../types/TableAPI";
import Cell from "../../types/Cell";
import { flattenRows, FlattenRowsResult } from "../../utils/rowFlattening";
import { filterRowsWithQuickFilter } from "../../hooks/useQuickFilter";
import { generateStableRowKey, indexRowsById, rowIdToString, setNestedValue } from "../../utils/rowUtils";
import { flattenAllHeaders } from "../../utils/headerUtils";
import { getCellId } from "../../utils/cellUtils";
import { exportTableToCSV } from "../../utils/csvExportUtils";
import {
  getPinnedSectionsState,
  isHeaderEssential,
  rebuildHeadersFromPinnedState,
} from "../../utils/pinnedColumnUtils";
import { PinnedSectionsState } from "../../types/PinnedSectionsState";
import { deepClone } from "../../utils/generalUtils";
import type { PivotConfig } from "../../types/PivotTypes";
import type { ColumnVisibilityState } from "../../types/ColumnVisibilityTypes";
import type { RowId } from "../../types/RowId";
import type { TableAPIContext } from "./TableAPIContext";

export type { TableAPIContext } from "./TableAPIContext";

export class TableAPIImpl {
  static createAPI(context: TableAPIContext): TableAPI {
    const getViewRows = (): Row[] => {
      if (context.getPivot()) {
        return context.getPivotedRows();
      }
      let rows = context.localRows;
      if (context.filterManager) {
        rows = context.filterManager.getFilteredRows();
      }
      if (context.sortManager) {
        rows = context.sortManager.sortRows(rows);
      }
      return filterRowsWithQuickFilter({
        rows,
        headers: context.effectiveHeaders,
        quickFilter: context.config.quickFilter,
      });
    };

    const getFlattenResult = (): FlattenRowsResult => {
      return flattenRows({
        rows: getViewRows(),
        rowGrouping: context.getEffectiveRowGrouping(),
        getRowId: context.config.getRowId,
        expandedRows: context.expandedRows,
        collapsedRows: context.collapsedRows,
        expandedDepths: context.expandedDepths,
        rowStateMap: context.rowStateMap,
        hasLoadingRenderer: Boolean(context.config.loadingStateRenderer),
        hasErrorRenderer: Boolean(context.config.errorStateRenderer),
        hasEmptyRenderer: Boolean(context.config.emptyStateRenderer),
        headers: context.effectiveHeaders,
        rowHeight: context.customTheme.rowHeight,
        headerHeight: context.customTheme.headerHeight,
        customTheme: context.customTheme,
      });
    };

    /** Coalesce many `updateData` calls in one turn (e.g. live metrics) into one DOM pass. */
    const pendingUpdateDataByKey = new Map<string, CellValue>();
    /** Accessors mutated since the last filter/sort recompute (for targeted pipeline work). */
    const pendingLiveAccessors = new Set<string>();
    let updateDataFlushScheduled = false;
    let updateDataRetryScheduled = false;

    const flushPendingUpdateData = () => {
      updateDataFlushScheduled = false;
      if (pendingUpdateDataByKey.size === 0) {
        // Accessors may still be pending after an animation-deferred flush.
        if (pendingLiveAccessors.size > 0 && !context.hasAnimatingCells?.()) {
          runLiveFilterSortPipeline();
        } else if (pendingLiveAccessors.size > 0) {
          scheduleAnimatingUpdateRetry();
        }
        return;
      }

      let deferredAnimatingCell = false;
      pendingUpdateDataByKey.forEach((value, key) => {
        // Don't mutate a cell that's mid-animation: re-rendering its content
        // while it slides to a new position causes visible jank. Keep the
        // pending value (don't drop it) and retry shortly so the latest value
        // still lands once the FLIP settles — otherwise an update that arrives
        // during the post-sort animation window would be lost until the next
        // re-render ("live updates stop after spamming sort").
        if (context.isCellAnimating?.(key)) {
          deferredAnimatingCell = true;
          return;
        }
        const entry = context.cellRegistry?.get(key);
        if (entry) {
          entry.updateContent(value);
        }
        // Only clear entries we actually applied; deferred ones stay queued.
        pendingUpdateDataByKey.delete(key);
      });

      if (deferredAnimatingCell && pendingUpdateDataByKey.size > 0) {
        scheduleAnimatingUpdateRetry();
      }

      // Never re-filter/re-sort while a user-initiated FLIP is in flight — that
      // full-renders every live tick and swallows subsequent header clicks.
      if (context.hasAnimatingCells?.()) {
        scheduleAnimatingUpdateRetry();
        return;
      }

      runLiveFilterSortPipeline();
    };

    /**
     * After live cell writes, push mutated `localRows` through FilterManager /
     * SortManager (and bust the quick-filter flatten cache) when those features
     * are active. Managers only notify when membership/order actually change.
     * Runs in the same flush as the cell write so a sort reorder starts with the flash.
     */
    const runLiveFilterSortPipeline = () => {
      if (context.hasAnimatingCells?.()) {
        scheduleAnimatingUpdateRetry();
        return;
      }

      const accessors = pendingLiveAccessors;
      if (accessors.size === 0) return;

      const filters = context.filterManager?.getFilters();
      const filterAccessors = filters ? Object.keys(filters) : [];
      const hasRelevantFilter = filterAccessors.some((a) => accessors.has(a));
      const sortColumn = context.sortManager?.getSortColumn();
      const hasRelevantSort = Boolean(
        sortColumn && accessors.has(String(sortColumn.key.accessor)),
      );
      const quickFilterText = context.config.quickFilter?.text?.trim() ?? "";
      const hasQuickFilter = quickFilterText.length > 0;

      const grouping = context.getEffectiveRowGrouping();
      const hasAggregation = flattenAllHeaders(context.headers).some(
        (header) => Boolean(header.aggregation) && accessors.has(String(header.accessor)),
      );
      const pivotActive = Boolean(context.getPivot());
      const needsDerivedRefresh =
        Boolean(grouping && grouping.length > 0 && hasAggregation) || pivotActive;

      if (!hasRelevantFilter && !hasRelevantSort && !hasQuickFilter && !needsDerivedRefresh) {
        accessors.clear();
        return;
      }

      accessors.clear();

      const run = () => {
        if (hasRelevantFilter && context.filterManager) {
          context.filterManager.updateConfig({ rows: context.localRows });
        }
        if (pivotActive) {
          context.syncPivotPipeline?.(
            context.filterManager?.getFilteredRows() ?? context.localRows,
          );
          context.invalidateRowsCache?.();
          context.onRender();
          return;
        }
        if ((hasRelevantSort || (grouping && grouping.length > 0 && hasAggregation)) && context.sortManager) {
          const tableRows =
            context.filterManager?.getFilteredRows() ?? context.localRows;
          context.sortManager.updateConfig({ tableRows });
        }
        if (hasQuickFilter) {
          context.invalidateRowsCache?.();
          context.onRender();
        }
      };

      if (context.runWithoutAnimationSnapshot) {
        context.runWithoutAnimationSnapshot(run);
      } else {
        run();
      }
    };

    const scheduleUpdateDataFlush = () => {
      if (updateDataFlushScheduled) return;
      updateDataFlushScheduled = true;
      queueMicrotask(flushPendingUpdateData);
    };

    // Re-attempt deferred (mid-animation) updates after a short delay. The FLIP
    // typically settles within a few hundred ms; this keeps retrying — without
    // spinning a tight loop — until every animating cell has settled and its
    // latest queued value has been applied.
    const ANIMATING_UPDATE_RETRY_MS = 120;
    const scheduleAnimatingUpdateRetry = () => {
      if (updateDataRetryScheduled) return;
      updateDataRetryScheduled = true;
      setTimeout(() => {
        updateDataRetryScheduled = false;
        if (pendingUpdateDataByKey.size > 0 || pendingLiveAccessors.size > 0) {
          scheduleUpdateDataFlush();
        }
      }, ANIMATING_UPDATE_RETRY_MS);
    };

    let displayedTableRowCache: {
      rowsRef: TableRow[];
      byRow: WeakMap<Row, TableRow>;
      byId: Map<string, TableRow>;
    } | null = null;
    const getDisplayedTableRows = (): TableRow[] => {
      const processed = context.getCachedProcessedResult?.();
      if (processed?.currentTableRows?.length) return processed.currentTableRows;
      if (processed?.rowsToRender?.length) return processed.rowsToRender;
      const flattened = context.getCachedFlattenResult?.();
      return flattened?.flattenedRows ?? [];
    };
    const getDisplayedTableRow = (row: Row, rowId?: string): TableRow | undefined => {
      const tableRows = getDisplayedTableRows();
      if (tableRows.length === 0) return undefined;
      if (!displayedTableRowCache || displayedTableRowCache.rowsRef !== tableRows) {
        const byRow = new WeakMap<Row, TableRow>();
        const byId = new Map<string, TableRow>();
        const getRowId = context.config.getRowId;
        for (const tableRow of tableRows) {
          if (!tableRow.row) continue;
          byRow.set(tableRow.row, tableRow);
          if (!getRowId) continue;
          const rowIndexPath = tableRow.rowIndexPath ?? [];
          const rowPath = tableRow.rowPath ?? [];
          const id = getRowId({
            row: tableRow.row,
            depth: tableRow.depth,
            index: rowIndexPath[rowIndexPath.length - 1] ?? 0,
            rowPath,
            rowIndexPath,
            groupingKey: tableRow.groupingKey,
          });
          if (id === undefined || id === null || id === "") continue;
          byId.set(String(id), tableRow);
        }
        displayedTableRowCache = { rowsRef: tableRows, byRow, byId };
      }
      const byReference = displayedTableRowCache.byRow.get(row);
      if (byReference) return byReference;
      if (rowId) return displayedTableRowCache.byId.get(rowId);
      return undefined;
    };

    let sourceRowByIdCache: {
      rowsRef: Row[];
      getRowId: SimpleTableConfig["getRowId"];
      rowGrouping: ReturnType<TableAPIContext["getEffectiveRowGrouping"]>;
      map: ReturnType<typeof indexRowsById>;
    } | null = null;
    const getSourceRowByIdMap = () => {
      const rows = context.localRows;
      const getRowId = context.config.getRowId;
      const rowGrouping = context.getEffectiveRowGrouping();
      if (
        sourceRowByIdCache &&
        sourceRowByIdCache.rowsRef === rows &&
        sourceRowByIdCache.getRowId === getRowId &&
        sourceRowByIdCache.rowGrouping === rowGrouping
      ) {
        return sourceRowByIdCache.map;
      }
      const map = indexRowsById({ rows, getRowId, rowGrouping });
      sourceRowByIdCache = { rowsRef: rows, getRowId, rowGrouping, map };
      return map;
    };

    return {
      updateData: (props: UpdateDataProps) => {
        const { accessor, newValue } = props;
        const hasRowId = props.rowId !== undefined && props.rowId !== null && props.rowId !== "";
        const indexed = hasRowId ? getSourceRowByIdMap().get(String(props.rowId)) : undefined;
        if (hasRowId && !indexed) return;
        let row = indexed?.row;
        let rowIndex = indexed?.index;
        if (!row && typeof props.rowIndex === "number") {
          rowIndex = props.rowIndex;
          if (rowIndex < 0 || rowIndex >= context.localRows.length) return;
          row = context.localRows[rowIndex];
        }
        if (!row || rowIndex === undefined) return;

        setNestedValue(row, accessor, newValue);

        const lookupId =
          props.rowId !== undefined && props.rowId !== null && props.rowId !== ""
            ? String(props.rowId)
            : undefined;
        const displayedRow = getDisplayedTableRow(row, lookupId);
        if (displayedRow?.row && displayedRow.row !== row) {
          setNestedValue(displayedRow.row, accessor, newValue);
        }
        const rowIdentity = displayedRow
          ? (displayedRow.stableRowKey ?? rowIdToString(displayedRow.rowId))
          : generateStableRowKey({
              getRowId: context.config.getRowId,
              row,
              depth: indexed?.depth ?? 0,
              index: indexed?.index ?? rowIndex,
              rowPath: indexed?.rowPath ?? [rowIndex],
              rowIndexPath: indexed?.rowIndexPath ?? [rowIndex],
              groupingKey: indexed?.groupingKey,
              parentStableKey: indexed?.parentStableKey,
            });
        const key = getCellId({ accessor, rowId: rowIdentity });
        pendingUpdateDataByKey.set(key, newValue);
        pendingLiveAccessors.add(String(accessor));
        scheduleUpdateDataFlush();
      },

      setHeaderRename: (props: SetHeaderRenameProps) => {
        const headerRegistry = context.headerRegistry.get(props.accessor as string);
        if (headerRegistry) {
          headerRegistry.setEditing(true);
        }
      },

      getVisibleRows: (): TableRow[] => {
        const processed = context.getCachedProcessedResult?.();
        if (processed) return processed.rowsToRender;
        return getFlattenResult().flattenedRows;
      },

      getAllRows: (): TableRow[] => {
        return getFlattenResult().flattenedRows;
      },

      getHeaders: (): ColumnDef[] => {
        return context.effectiveHeaders;
      },

      exportToCSV: (props?: ExportToCSVProps) => {
        exportTableToCSV(
          getFlattenResult().flattenedRows,
          context.effectiveHeaders,
          props?.filename,
          context.config.includeHeadersInCSVExport ?? true,
        );
      },

      getSortState: (): SortColumn | null => {
        return context.sortManager?.getSortColumn() ?? null;
      },

      applySortState: async (props?: { accessor: Accessor; direction?: SortDirection }) => {
        if (context.sortManager) {
          context.sortManager.updateSort(props);
        }
      },

      getPinnedState: (): PinnedSectionsState => {
        return getPinnedSectionsState(context.headers);
      },

      applyPinnedState: async (state: PinnedSectionsState) => {
        const updated = rebuildHeadersFromPinnedState(
          context.headers,
          state,
          context.essentialAccessors,
        );
        if (updated) {
          context.setHeaders(updated);
          context.onRender();
        }
      },

      resetColumns: () => {
        // Restore the last ingested column definitions. While pivot is active,
        // restore generated pivot headers.
        const headers = context.getPivot()
          ? deepClone(context.getPivotHeaders())
          : deepClone(context.getPristineDefaultHeaders());
        context.setHeaders(headers);
        context.onRender();
      },

      getFilterState: (): TableFilterState => {
        return context.filterManager?.getFilters() ?? {};
      },

      applyFilter: async (filter: FilterCondition) => {
        if (context.filterManager) {
          context.filterManager.updateFilter(filter);
        }
      },

      clearFilter: async (accessor: Accessor) => {
        if (context.filterManager) {
          context.filterManager.clearFilter(accessor);
        }
      },

      clearAllFilters: async () => {
        if (context.filterManager) {
          context.filterManager.clearAllFilters();
        }
      },

      getCurrentPage: (): number => {
        return context.getCurrentPage();
      },

      getTotalPages: (): number => {
        const totalRows = context.config.totalRowCount ?? getFlattenResult().parentEndPositions.length;
        return Math.ceil(totalRows / (context.config.rowsPerPage ?? 10));
      },

      setPage: async (page: number) => {
        const totalRows = context.config.totalRowCount ?? getFlattenResult().parentEndPositions.length;
        const rowsPerPage = context.config.rowsPerPage ?? 10;
        const totalPages = Math.ceil(totalRows / rowsPerPage);
        if (page < 1 || page > totalPages) return;
        context.setCurrentPage(page);
        context.onRender();
        if (context.config.onPageChange) {
          await context.config.onPageChange(page);
        }
      },

      expandAll: () => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        context.expandedDepthsManager?.expandAll();
      },

      collapseAll: () => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        context.expandedDepthsManager?.collapseAll();
      },

      expandDepth: (depth: number) => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        context.expandedDepthsManager?.expandDepth(depth);
      },

      collapseDepth: (depth: number) => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        context.expandedDepthsManager?.collapseDepth(depth);
      },

      toggleDepth: (depth: number) => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        context.expandedDepthsManager?.toggleDepth(depth);
      },

      setExpandedDepths: (depths: Set<number>) => {
        context.clearExpandedRows();
        context.clearCollapsedRows();
        const mgr = context.expandedDepthsManager;
        if (mgr) {
          const max = context.getEffectiveRowGrouping()?.length ?? 0;
          const next =
            max === 0
              ? new Set<number>()
              : new Set([...depths].filter((d) => Number.isInteger(d) && d >= 0 && d < max));
          mgr.setExpandedDepths(next);
          return;
        }
        context.onRender();
      },

      getExpandedDepths: (): Set<number> => {
        return context.expandedDepthsManager?.getExpandedDepths() ?? context.expandedDepths;
      },

      getGroupingProperty: (depth: number): Accessor | undefined => {
        return context.getEffectiveRowGrouping()?.[depth];
      },

      getGroupingDepth: (property: Accessor): number => {
        return context.getEffectiveRowGrouping()?.indexOf(property) ?? -1;
      },

      setPivot: (config: PivotConfig | null) => {
        context.setPivot(config);
      },

      getPivot: (): PivotConfig | null => {
        return context.getPivot();
      },

      getPivotHeaders: (): ColumnDef[] => {
        return context.getPivotHeaders();
      },

      getPivotedRows: (): Row[] => {
        return context.getPivotedRows();
      },

      refitAutoSizeColumns: () => {
        context.refitAutoSizeColumns();
      },

      toggleColumnEditor: (open?: boolean) => {
        if (!context.config.enableColumnEditor) return;
        context.setColumnEditorOpen(open !== undefined ? open : !context.columnEditorOpen);
        context.onRender();
      },

      applyColumnVisibility: async (visibility: ColumnVisibilityState) => {
        const updateHeaderVisibility = (headerList: ColumnDef[]): ColumnDef[] => {
          return headerList.map((header) => {
            const acc = String(header.accessor);
            const shouldUpdate = acc in visibility;
            let hide = shouldUpdate ? !visibility[acc] : header.hide;
            if (isHeaderEssential(header, context.essentialAccessors)) {
              hide = false;
            }
            return {
              ...header,
              hide,
              children: header.children
                ? updateHeaderVisibility(header.children)
                : header.children,
            };
          });
        };

        context.setHeaders(updateHeaderVisibility(context.headers));
        context.onRender();
        if (context.config.onColumnVisibilityChange) {
          context.config.onColumnVisibilityChange(visibility);
        }
      },

      setQuickFilter: (text: string) => {
        if (context.config.quickFilter?.onChange) {
          context.config.quickFilter.onChange(text);
        }
      },

      getSelectedCells: (): Set<string> => {
        return context.selectionManager?.getSelectedCells() || new Set();
      },

      clearSelection: () => {
        context.selectionManager?.clearSelection();
      },

      selectCell: (cell: Cell) => {
        context.selectionManager?.selectSingleCell(cell);
      },

      selectCellRange: (startCell: Cell, endCell: Cell) => {
        context.selectionManager?.selectCellRange(startCell, endCell);
      },

      getSelectedRows: (): Set<RowId> => {
        return context.rowSelectionManager?.getSelectedRows() ?? new Set();
      },

      getSelectedRowsData: (): Row[] => {
        return context.rowSelectionManager?.getSelectedRowsData() ?? [];
      },

      getRow: (rowId: RowId): Row | undefined => {
        const id = String(rowId);
        const fromManager = context.rowSelectionManager?.getRow(id);
        if (fromManager !== undefined) return fromManager;
        // Fall back to current processed / flattened rows even when row selection is off
        const processed = context.getCachedProcessedResult?.();
        if (processed) {
          const found = processed.currentTableRows.find(
            (tr) =>
              tr?.rowId != null &&
              (tr.stableRowKey === id || rowIdToString(tr.rowId) === id),
          );
          if (found) return found.row;
        }
        return undefined;
      },

      selectRow: (rowId: RowId) => {
        context.rowSelectionManager?.selectRow(String(rowId));
      },

      deselectRow: (rowId: RowId) => {
        context.rowSelectionManager?.deselectRow(String(rowId));
      },

      toggleRowSelection: (rowId: RowId) => {
        context.rowSelectionManager?.handleToggleRow(String(rowId));
      },

      clearRowSelection: () => {
        context.rowSelectionManager?.clearSelection();
      },
    };
  }
}
