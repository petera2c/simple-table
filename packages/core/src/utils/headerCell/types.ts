import ColumnDef, { Accessor } from "../../types/ColumnDef";
import SortColumn from "../../types/SortColumn";
import { TableFilterState, FilterCondition } from "../../types/FilterTypes";
import { IconsConfig } from "../../types/IconsConfig";
import Row from "../../types/Row";
import type { AccordionAxis } from "../accordionAnimation";
import type { AnimationCoordinator } from "../../managers/AnimationCoordinator";
import type { VanillaHeaderDropdown } from "../../types/HeaderDropdownProps";

type SetStateAction<T> = T | ((prevState: T) => T);
type Dispatch<A> = (value: A) => void;
type MutableRefObject<T> = { current: T };
type RefObject<T> = { readonly current: T | null };

export interface AbsoluteCell {
  header: ColumnDef;
  left: number;
  top: number;
  width: number;
  height: number;
  colIndex: number;
  parentHeader?: ColumnDef;
}

export interface HeaderRenderContext {
  areAllRowsSelected?: () => boolean;
  autoExpandColumns: boolean;
  collapsedHeaders: Set<Accessor>;
  essentialAccessors?: ReadonlySet<string>;
  columnBorders: boolean;
  columnReordering: boolean;
  columnResizing: boolean;
  columnsWithSelectedCells: Set<number>;
  containerWidth: number;
  draggedHeaderRef: MutableRefObject<ColumnDef | null>;
  enableHeaderEditing?: boolean;
  enableRowSelection?: boolean;
  /** When `"single"`, header select-all checkbox is hidden. */
  rowSelectionMode?: "single" | "multiple";
  filters: TableFilterState;
  forceUpdate: () => void;
  getCollapsedHeaders?: () => Set<Accessor>; /** Get current collapsed headers (avoids stale closure in toggle handler). */
  getSelectedColumns?: () => Set<number>;
  /** Natural-width shrink floors (accessor -> px) for auto-expand column resize. */
  getShrinkFloors?: () => Map<string, number>;
  /** Persist user-set widths (drag / double-click auto-fit) as natural widths. */
  onAutoExpandNaturalWidths?: (widths: Map<string, number>) => void;
  /** Drag finished. Those columns keep the widths the pointer left them at. */
  onUserColumnResize?: (accessors: Accessor[]) => void;
  handleApplyFilter: (filter: FilterCondition) => void;
  handleClearFilter: (accessor: Accessor) => void;
  handleSelectAll?: (checked: boolean) => void;
  /** Live header tree from table state (avoids stale `headers` snapshot in long-lived handlers). */
  getHeaders: () => ColumnDef[];
  headerHeight: number;
  headerRegistry?: Map<string, { setEditing: (editing: boolean) => void }>;
  headerDropdown?: VanillaHeaderDropdown;
  activeHeaderDropdownRef?: { current: ColumnDef | null };
  headers: ColumnDef[];
  hoveredHeaderRef: MutableRefObject<ColumnDef | null>;
  icons: IconsConfig;
  lastHeaderIndex: number;
  mainBodyRef: RefObject<HTMLDivElement>;
  mainSectionContainerWidth?: number; /** Main section *content* width (sum of all non-pinned column widths). NOT the virtualization viewport. */
  mainSectionViewportWidth?: number; /** Main section *visible* viewport width (container minus pinned); use for getVisibleCells when !pinned */
  /** When false, skip column virtualization and render every header cell in the main section. Default true. */
  enableVirtualization?: boolean;
  onColumnOrderChange?: (headers: ColumnDef[]) => void;
  onColumnSelect?: (header: ColumnDef) => void;
  onColumnWidthChange?: (headers: ColumnDef[]) => void;
  onHeaderEdit?: (header: ColumnDef, newLabel: string) => void;
  onSort: (accessor: Accessor) => void;
  onTableHeaderDragEnd: (headers: ColumnDef[]) => void;
  pinned?: "left" | "right";
  /** Mirrors body context: pinned strip width for cache invalidation when only section width changes. */
  pinnedSectionWidthPx?: number;
  pinnedLeftRef: RefObject<HTMLDivElement>;
  pinnedRightRef: RefObject<HTMLDivElement>;
  reverse: boolean;
  rows: Row[];
  selectColumns?: (columnIndices: number[]) => void;
  selectableColumns?: boolean;
  selectedColumns: Set<number>;
  selectedRowCount?: number; /** Used for context cache invalidation when row selection changes */
  setCollapsedHeaders: Dispatch<SetStateAction<Set<Accessor>>>;
  setHeaders: Dispatch<SetStateAction<ColumnDef[]>>;
  setInitialFocusedCell: (cell: any) => void;
  setIsResizing: Dispatch<SetStateAction<boolean>>;
  setSelectedCells: Dispatch<SetStateAction<Set<string>>>;
  setSelectedColumns: Dispatch<SetStateAction<Set<number>>>;
  sort: SortColumn | null;

  /**
   * Active accordion animation axis (parallel to {@link CellRenderContext.accordionAxis}).
   * Used so newly-visible header cells (e.g. children of a just-expanded
   * collapsible header) start at zero width and CSS-transition to their
   * final width.
   */
  accordionAxis?: AccordionAxis;

  /**
   * Animation coordinator (when enabled). The header renderer uses
   * {@link AnimationCoordinator.hasSnapshotEntry} to detect cells that did
   * not exist in the pre-render layout — those are the incoming cells
   * driving the unfold animation.
   */
  animationCoordinator?: AnimationCoordinator;

  /**
   * Called immediately before a header host (or its label content) is permanently
   * discarded so adapters can tear down renderer subtrees (e.g. React portals).
   * Mirrors {@link CellRenderContext.onRendererHostDiscard}.
   */
  onRendererHostDiscard?: (host: HTMLElement) => void;
}
