import type { SimpleTableConfig, ColumnDef, ColumnEditorConfig } from "simple-table-core";
import { asRows, collectHeaderAccessors } from "simple-table-core";
import type {
  SimpleTableSvelteProps,
  SvelteColumnDef,
  SvelteColumnEditorConfig,
  SvelteDefaultRowData,
  SvelteIconsConfig,
} from "./types";
import type { Component, Snippet } from "svelte";
import type { MountRegistry } from "./MountRegistry";
import {
  wrapSvelteRenderer,
  wrapCachedSvelteRenderer,
  wrapCachedSvelteSnippet,
  wrapSvelteSnippet,
  wrapSvelteColumnEditorRowRenderer,
  wrapSvelteStatic,
  svelteComponentToHtmlString,
  isSvelteComponent,
  isSvelteSnippet,
} from "./utils/wrapSvelteRenderer";

export type SvelteContentSlots = {
  cell?: Snippet<[Record<string, any>]>;
  header?: Snippet<[Record<string, any>]>;
  empty?: Snippet;
  footer?: Snippet<[Record<string, any>]>;
  loading?: Snippet<[Record<string, any>]>;
  error?: Snippet<[Record<string, any>]>;
};

function wrapMaybeSnippet(
  registry: MountRegistry,
  value: unknown,
): ((props: Record<string, any>) => HTMLElement) | unknown {
  if (isSvelteSnippet(value)) {
    return wrapSvelteSnippet(registry, value);
  }
  if (typeof value === "function" && value.length >= 2) {
    return wrapSvelteRenderer(registry, value as Component<Record<string, any>>);
  }
  return value;
}

function transformIcons(icons: SvelteIconsConfig): NonNullable<SimpleTableConfig["icons"]> {
  const result: NonNullable<SimpleTableConfig["icons"]> = {};

  for (const [key, value] of Object.entries(icons)) {
    if (value == null) continue;
    if (typeof value === "string" || value instanceof HTMLElement || value instanceof SVGElement) {
      (result as any)[key] = value;
    } else if (isSvelteComponent(value)) {
      (result as any)[key] = svelteComponentToHtmlString(value as any, {});
    }
  }

  return result;
}

function transformColumnEditorConfig(
  config: SvelteColumnEditorConfig,
  registry: MountRegistry,
): ColumnEditorConfig {
  const { rowRenderer, customRenderer, ...rest } = config;
  return {
    ...rest,
    ...(rowRenderer
      ? { rowRenderer: wrapSvelteColumnEditorRowRenderer(registry, rowRenderer) as any }
      : {}),
    ...(customRenderer
      ? { customRenderer: wrapSvelteRenderer(registry, customRenderer) as any }
      : {}),
  };
}

function transformHeader<TData extends SvelteDefaultRowData>(
  header: SvelteColumnDef<TData, any>,
  registry: MountRegistry,
  slots?: SvelteContentSlots,
): ColumnDef {
  const { cellRenderer, headerRenderer, children, nestedTable, ...rest } = header;
  const accessor = String(header.accessor);

  const transformed: ColumnDef = { ...(rest as any) };

  const cellValue = cellRenderer ?? slots?.cell;
  if (cellValue) {
    if (isSvelteSnippet(cellValue)) {
      transformed.cellRenderer = wrapCachedSvelteSnippet(
        registry,
        accessor,
        "cell",
        cellValue,
      ) as any;
    } else if (typeof cellValue === "function" && cellValue.length >= 2) {
      // Svelte Component<> is incompatible with core CellRenderer in the union;
      // length>=2 is the runtime signal that this is a Svelte 5 component.
      transformed.cellRenderer = wrapCachedSvelteRenderer(
        registry,
        accessor,
        "cell",
        cellValue as Component<Record<string, any>>,
      ) as any;
    } else {
      transformed.cellRenderer = cellValue as any;
    }
  }

  const headerValue = headerRenderer ?? slots?.header;
  if (headerValue) {
    if (isSvelteSnippet(headerValue)) {
      transformed.headerRenderer = wrapCachedSvelteSnippet(
        registry,
        accessor,
        "header",
        headerValue,
      ) as any;
    } else if (typeof headerValue === "function" && headerValue.length >= 2) {
      transformed.headerRenderer = wrapCachedSvelteRenderer(
        registry,
        accessor,
        "header",
        headerValue as Component<Record<string, any>>,
      ) as any;
    } else {
      transformed.headerRenderer = headerValue as any;
    }
  }

  if (children) {
    transformed.children = children.map((child) => transformHeader(child, registry, slots));
  }

  if (nestedTable) {
    const nestedConfig = { ...nestedTable, rows: [] } as unknown as SimpleTableSvelteProps;
    transformed.nestedTable = buildVanillaConfig(nestedConfig, registry) as any;
  }

  return transformed;
}

/** Resolve column definitions. */
export function resolveSvelteColumns<TData extends SvelteDefaultRowData = SvelteDefaultRowData>(
  config: Pick<SimpleTableSvelteProps<TData>, "columns">,
): ReadonlyArray<SvelteColumnDef<TData, any>> {
  const headers = config.columns;
  if (!headers) {
    throw new Error("SimpleTable requires `columns`");
  }
  return headers;
}

export function buildVanillaConfig<TData extends SvelteDefaultRowData = SvelteDefaultRowData>(
  config: SimpleTableSvelteProps<TData>,
  registry: MountRegistry,
  slots?: SvelteContentSlots,
): SimpleTableConfig {
  const {
    columns: _columns,
    rows,
    footerRenderer,
    emptyStateRenderer,
    errorStateRenderer,
    loadingStateRenderer,
    headerDropdown,
    columnEditorConfig,
    icons,
    tableEmptyStateRenderer,
    rowButtons,
    cell: _cell,
    header: _header,
    empty: emptySnippet,
    footer: footerSnippet,
    loading: loadingSnippet,
    error: errorSnippet,
    onColumnOrderChange,
    onColumnWidthChange,
    onHeaderEdit,
    onColumnSelect,
    enableColumnEditor,
    enableColumnEditorInitOpen,
    enablePagination,
    onTableReady,
    hoverRowBackground,
    oddColumnBackground,
    oddEvenRowBackground,
    ...rest
  } = config;

  const columns = resolveSvelteColumns(config);

  registry.pruneRendererCaches(collectHeaderAccessors(columns));

  // `rest` still carries TData-bound callbacks (getRowId, onCellEdit, …).
  // Widen once here — the vanilla runtime is Row-shaped.
  const shared = rest as SimpleTableConfig;

  const vanillaConfig: SimpleTableConfig = {
    ...shared,
    rows: asRows(rows),
    columns: columns.map((header) =>
      transformHeader(header, registry, slots ?? {
        cell: config.cell as Snippet<[Record<string, any>]> | undefined,
        header: config.header as Snippet<[Record<string, any>]> | undefined,
      }),
    ),
    enableColumnEditor,
    enableColumnEditorInitOpen,
    enablePagination,
    onTableReady,
    hoverRowBackground,
    oddColumnBackground,
    oddEvenRowBackground,
    // Authoritative mount teardown: core calls this before it permanently
    // discards any host element, so the registry unmounts exactly the affected
    // Svelte instances (including teleport / floating UI).
    onRendererHostDiscard: registry.disposeHost,
  };

  if (onColumnOrderChange) {
    vanillaConfig.onColumnOrderChange = (headers) =>
      onColumnOrderChange(headers as unknown as SvelteColumnDef<TData, any>[]);
  }
  if (onColumnWidthChange) {
    vanillaConfig.onColumnWidthChange = (headers) =>
      onColumnWidthChange(headers as unknown as SvelteColumnDef<TData, any>[]);
  }
  if (onHeaderEdit) {
    vanillaConfig.onHeaderEdit = (header, newLabel) =>
      onHeaderEdit(header as unknown as SvelteColumnDef<TData, any>, newLabel);
  }
  if (onColumnSelect) {
    vanillaConfig.onColumnSelect = (header) =>
      onColumnSelect(header as unknown as SvelteColumnDef<TData, any>);
  }

  if (tableEmptyStateRenderer !== undefined) {
    if (tableEmptyStateRenderer === null) {
      vanillaConfig.tableEmptyStateRenderer = null;
    } else if (
      typeof tableEmptyStateRenderer === "string" ||
      tableEmptyStateRenderer instanceof HTMLElement
    ) {
      vanillaConfig.tableEmptyStateRenderer = tableEmptyStateRenderer;
    } else if (isSvelteSnippet(tableEmptyStateRenderer)) {
      const renderEmpty = wrapSvelteSnippet(registry, tableEmptyStateRenderer);
      vanillaConfig.tableEmptyStateRenderer = () => renderEmpty({});
    } else if (isSvelteComponent(tableEmptyStateRenderer)) {
      vanillaConfig.tableEmptyStateRenderer = () =>
        wrapSvelteStatic(registry, tableEmptyStateRenderer);
    }
  }

  const footerValue = footerSnippet ?? slots?.footer ?? footerRenderer;
  if (footerValue !== undefined) {
    vanillaConfig.footerRenderer = wrapMaybeSnippet(registry, footerValue) as any;
  }

  if (emptyStateRenderer !== undefined) {
    vanillaConfig.emptyStateRenderer = wrapMaybeSnippet(registry, emptyStateRenderer) as any;
  }

  const errorValue = errorSnippet ?? slots?.error ?? errorStateRenderer;
  if (errorValue !== undefined) {
    vanillaConfig.errorStateRenderer = wrapMaybeSnippet(registry, errorValue) as any;
  }

  const loadingValue = loadingSnippet ?? slots?.loading ?? loadingStateRenderer;
  if (loadingValue !== undefined) {
    vanillaConfig.loadingStateRenderer = wrapMaybeSnippet(registry, loadingValue) as any;
  }

  if (emptySnippet ?? slots?.empty) {
    const emptyValue = emptySnippet ?? slots?.empty;
    if (emptyValue) {
      const renderEmpty = wrapSvelteSnippet(registry, emptyValue);
      vanillaConfig.tableEmptyStateRenderer = () => renderEmpty({});
    }
  }

  if (headerDropdown !== undefined) {
    vanillaConfig.headerDropdown = wrapSvelteRenderer(registry, headerDropdown) as any;
  }

  if (columnEditorConfig !== undefined) {
    vanillaConfig.columnEditorConfig = transformColumnEditorConfig(columnEditorConfig, registry);
  }

  if (icons !== undefined) {
    vanillaConfig.icons = transformIcons(icons);
  }

  if (rowButtons !== undefined) {
    vanillaConfig.rowButtons = rowButtons.map(
      (button) => wrapSvelteRenderer(registry, button) as any,
    );
  }

  return vanillaConfig;
}
