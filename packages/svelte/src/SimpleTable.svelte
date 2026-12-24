<script lang="ts" generics="TData extends Record<string, any> = Record<string, any>">
  import { onMount, onDestroy, getAllContexts } from "svelte";
  import {
    SimpleTableVanilla,
    headersStructurallyEqual,
    rowsShallowUnchanged,
  } from "simple-table-core";
  import type { SimpleTableConfig, TableAPI } from "simple-table-core";
  import { buildVanillaConfig, resolveSvelteColumns } from "./buildVanillaConfig";
  import { MountRegistry } from "./MountRegistry";
  import type { SimpleTableSvelteProps, TableInstance } from "./types";

  let tableProps: SimpleTableSvelteProps<TData> = $props();

  let container: HTMLDivElement;
  let instance: TableInstance | null = null;
  const registry = new MountRegistry();
  registry.context = getAllContexts();

  let syncedColumns: ReadonlyArray<
    NonNullable<SimpleTableSvelteProps<TData>["columns"]>[number]
  > | undefined = undefined;
  let syncedRows: SimpleTableSvelteProps<TData>["rows"] | undefined = undefined;
  let wasLoading = false;
  let didInitialAutoSize = false;

  function currentSlots() {
    return {
      cell: tableProps.cell,
      header: tableProps.header,
      empty: tableProps.empty,
      footer: tableProps.footer,
      loading: tableProps.loading,
      error: tableProps.error,
    };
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
    const props = tableProps;
    const fullConfig = buildVanillaConfig(props, registry, currentSlots());
    const patch: Partial<SimpleTableConfig> = { ...fullConfig };
    const resolvedColumns = resolveSvelteColumns(props);

    const headersUnchanged = headersStructurallyEqual(syncedColumns, resolvedColumns);
    syncedColumns = resolvedColumns;
    if (headersUnchanged && !props.cell && !props.header) {
      delete patch.columns;
    }

    const rowsUnchanged = rowsShallowUnchanged(
      syncedRows as ReadonlyArray<object> | undefined,
      props.rows as ReadonlyArray<object>,
      props.getRowId as Parameters<typeof rowsShallowUnchanged>[2],
    );
    syncedRows = props.rows;
    if (rowsUnchanged) {
      delete patch.rows;
    }

    const isLoading = Boolean(props.isLoading);
    const leftLoading = wasLoading && !isLoading;
    wasLoading = isLoading;

    instance.update(patch);
    maybeRefitAutoSizeColumns(leftLoading);
  }

  onMount(() => {
    const props = tableProps;
    instance = new SimpleTableVanilla(
      container,
      buildVanillaConfig(props, registry, currentSlots()),
    ) as unknown as TableInstance;
    instance.mount();
    syncedColumns = resolveSvelteColumns(props);
    syncedRows = props.rows;
    wasLoading = Boolean(props.isLoading);
    maybeRefitAutoSizeColumns(false);
  });

  onDestroy(() => {
    instance?.destroy();
    instance = null;
    syncedColumns = undefined;
    syncedRows = undefined;
    registry.clear();
  });

  $effect(() => {
    for (const value of Object.values(tableProps)) {
      void value;
    }
    syncFromProps();
  });

  export function getAPI(): TableAPI<TData> | null {
    return (instance?.getAPI() as TableAPI<TData> | undefined) ?? null;
  }
</script>

<div bind:this={container}></div>
