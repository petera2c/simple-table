import {
  defineComponent,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  watch,
  ref,
  h,
  camelize,
} from "vue";
import type { DefineComponent } from "vue";
import {
  SimpleTableVanilla,
  headersStructurallyEqual,
  rowsShallowUnchanged,
} from "simple-table-core";
import type { SimpleTableConfig, TableAPI } from "simple-table-core";
import { buildVanillaConfig, resolveVueColumns } from "./buildVanillaConfig";
import { MountRegistry } from "./MountRegistry";
import { VuePortalBridge, renderVuePortals } from "./VuePortalBridge";
import {
  collectVueSlots,
  hasContentSlots,
  SIMPLE_TABLE_VUE_EMITS,
  simpleTableVueProps,
  slotsFingerprint,
} from "./vueProps";
import type {
  SimpleTableExposed,
  SimpleTableVueProps,
  TableInstance,
  VueDefaultRowData,
} from "./types";

function camelizeAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key in attrs) {
    out[camelize(key)] = attrs[key] === "" ? true : attrs[key];
  }
  return out;
}

function definedProps(props: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(props)) {
    if (props[key] !== undefined) out[key] = props[key];
  }
  return out;
}

/** Top-level referential equality; mirrors React's shallowTablePropsChanged. */
function shallowTablePropsChanged(
  prev: SimpleTableVueProps,
  next: SimpleTableVueProps,
): boolean {
  const keys = new Set([
    ...Object.keys(prev as object),
    ...Object.keys(next as object),
  ]) as Set<keyof SimpleTableVueProps>;
  for (const key of keys) {
    if (prev[key] !== next[key]) return true;
  }
  return false;
}

function emitOrProp<T extends unknown[]>(
  handler: ((...args: T) => unknown) | undefined,
  emit: (event: string, ...args: unknown[]) => void,
  event: string,
  args: T,
): unknown {
  if (handler) return handler(...args);
  emit(event, ...args);
  return undefined;
}

function withEmits(
  props: SimpleTableVueProps,
  emit: (event: string, ...args: unknown[]) => void,
): SimpleTableVueProps {
  return {
    ...props,
    onCellClick: (event) => {
      emitOrProp(props.onCellClick, emit, "cellClick", [event]);
    },
    onCellEdit: (event) => {
      emitOrProp(props.onCellEdit, emit, "cellEdit", [event]);
    },
    onSortChange: (sort) => {
      emitOrProp(props.onSortChange, emit, "sortChange", [sort]);
    },
    onFilterChange: (filters) => {
      emitOrProp(props.onFilterChange, emit, "filterChange", [filters]);
    },
    onRowSelectionChange: (event) => {
      emitOrProp(props.onRowSelectionChange, emit, "rowSelectionChange", [event]);
    },
    onRowGroupExpand: (event) => {
      if (props.onRowGroupExpand) return props.onRowGroupExpand(event);
      emit("rowGroupExpand", event);
    },
    onColumnOrderChange: (headers) => {
      emitOrProp(props.onColumnOrderChange, emit, "columnOrderChange", [headers]);
    },
    onColumnVisibilityChange: (state) => {
      emitOrProp(props.onColumnVisibilityChange, emit, "columnVisibilityChange", [state]);
    },
    onColumnWidthChange: (headers) => {
      emitOrProp(props.onColumnWidthChange, emit, "columnWidthChange", [headers]);
    },
    onPageChange: (page) => {
      if (props.onPageChange) return props.onPageChange(page);
      emit("pageChange", page);
    },
    onLoadMore: () => {
      emitOrProp(props.onLoadMore, emit, "loadMore", []);
    },
    onHeaderEdit: (header, newLabel) => {
      if (props.onHeaderEdit) props.onHeaderEdit(header, newLabel);
      else emit("headerEdit", { header, newLabel });
    },
    onColumnSelect: (header) => {
      emitOrProp(props.onColumnSelect, emit, "columnSelect", [header]);
    },
    onPivotChange: (pivot) => {
      emitOrProp(props.onPivotChange, emit, "pivotChange", [pivot]);
    },
    onTableReady: () => {
      emitOrProp(props.onTableReady, emit, "tableReady", []);
    },
  };
}

const SimpleTableInner = defineComponent({
  name: "SimpleTable",
  props: simpleTableVueProps(),
  emits: SIMPLE_TABLE_VUE_EMITS,
  inheritAttrs: false,

  setup(props, { attrs, emit, expose, slots }) {
    const containerRef = ref<HTMLDivElement | null>(null);
    let instance: TableInstance | null = null;
    const registry = new MountRegistry();
    const bridge = new VuePortalBridge();
    registry.portalBridge = bridge;
    registry.parent = getCurrentInstance();
    let syncedDefaultHeaders: ReadonlyArray<
      NonNullable<SimpleTableVueProps["columns"]>[number]
    > | undefined;
    let syncedRows: SimpleTableVueProps["rows"] | undefined;
    let lastSyncedProps: SimpleTableVueProps | null = null;
    let syncedSlotsKey = "";
    let wasLoading = false;
    let didInitialAutoSize = false;

    function currentSlots() {
      return collectVueSlots(slots);
    }

    function currentProps(): SimpleTableVueProps {
      const merged = {
        ...camelizeAttrs(attrs as Record<string, unknown>),
        ...definedProps(props as Record<string, unknown>),
      };
      return merged as unknown as SimpleTableVueProps;
    }

    function maybeRefitAutoSizeColumns(leftLoading: boolean) {
      if (!instance) return;
      if (leftLoading) {
        instance.refitAutoSizeColumns?.();
        return;
      }
      if (!didInitialAutoSize && registry.size > 0) {
        didInitialAutoSize = true;
        instance.refitAutoSizeColumns?.();
      }
    }

    function syncFromProps() {
      if (!instance) return;
      const nextProps = currentProps();
      const nextSlots = currentSlots();
      const nextSlotsKey = slotsFingerprint(nextSlots);

      if (
        lastSyncedProps !== null &&
        !shallowTablePropsChanged(lastSyncedProps, nextProps) &&
        nextSlotsKey === syncedSlotsKey
      ) {
        return;
      }
      lastSyncedProps = nextProps;

      const fullConfig = buildVanillaConfig(withEmits(nextProps, emit), registry, nextSlots);
      const patch: Partial<SimpleTableConfig> = { ...fullConfig };
      const resolvedColumns = resolveVueColumns(nextProps);

      const headersUnchanged = headersStructurallyEqual(
        syncedDefaultHeaders,
        resolvedColumns,
      );
      syncedDefaultHeaders = resolvedColumns;
      const slotsChanged = nextSlotsKey !== syncedSlotsKey;
      syncedSlotsKey = nextSlotsKey;
      if (headersUnchanged && !slotsChanged && !hasContentSlots(nextSlots)) {
        delete patch.columns;
      }

      const rowsUnchanged = rowsShallowUnchanged(
        syncedRows as ReadonlyArray<object> | undefined,
        nextProps.rows as ReadonlyArray<object>,
        nextProps.getRowId as Parameters<typeof rowsShallowUnchanged>[2],
      );
      syncedRows = nextProps.rows;
      if (rowsUnchanged) {
        delete patch.rows;
      }

      const isLoading = Boolean(nextProps.isLoading);
      const leftLoading = wasLoading && !isLoading;
      wasLoading = isLoading;

      instance.update(patch);
      maybeRefitAutoSizeColumns(leftLoading);
    }

    onMounted(() => {
      if (!containerRef.value) return;

      const nextProps = currentProps();
      const nextSlots = currentSlots();
      instance = new SimpleTableVanilla(
        containerRef.value,
        buildVanillaConfig(withEmits(nextProps, emit), registry, nextSlots),
      ) as unknown as TableInstance;
      instance.mount();
      lastSyncedProps = nextProps;
      syncedDefaultHeaders = resolveVueColumns(nextProps);
      syncedRows = nextProps.rows;
      syncedSlotsKey = slotsFingerprint(nextSlots);
      wasLoading = Boolean(nextProps.isLoading);
      maybeRefitAutoSizeColumns(false);
    });

    watch(
      () => ({
        ...camelizeAttrs(attrs as Record<string, unknown>),
        ...definedProps(props as Record<string, unknown>),
        slotsKey: slotsFingerprint(currentSlots()),
      }),
      syncFromProps,
    );

    watch(
      () => bridge.version.value,
      () => {
        maybeRefitAutoSizeColumns(false);
      },
      { flush: "post" },
    );

    onUnmounted(() => {
      instance?.destroy();
      instance = null;
      syncedDefaultHeaders = undefined;
      syncedRows = undefined;
      lastSyncedProps = null;
      registry.clear();
    });

    expose({
      getAPI: (): TableAPI | null => instance?.getAPI() ?? null,
    } satisfies SimpleTableExposed);

    return () => {
      void bridge.version.value;
      return [h("div", { ref: containerRef }), ...renderVuePortals(bridge)];
    };
  },
});

type SimpleTableComponent = <TData extends VueDefaultRowData>(
  props: SimpleTableVueProps<TData>,
) => ReturnType<typeof h>;

const SimpleTable = SimpleTableInner as unknown as SimpleTableComponent &
  DefineComponent & {
    name?: string;
  };

export default SimpleTable;
