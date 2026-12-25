import ColumnDef from "../../types/ColumnDef";
import { ColumnEditorConfig } from "../../types/ColumnEditorConfig";
import { IconsConfig } from "../../types/IconsConfig";
import { ColumnEditorRowRendererComponents } from "../../types/ColumnEditorRowRendererProps";
import {
  areAllChildrenHidden,
  areAllChildrenVisible,
  findAndMarkParentsVisible,
  findHeaderByAccessor,
  getColumnEditorCheckboxState,
  showAllDescendants,
  updateParentHeaders,
  buildColumnVisibilityState,
  findClosestValidSeparatorIndex,
  FlattenedHeader,
  HoveredSeparator,
} from "./columnEditorUtils";
import { swapHeaders, getHeaderIndexPath, getSiblingArray, getHeaderSection } from "../../managers/DragHandlerManager";
import { deepClone } from "../generalUtils";
import { createCheckbox, updateCheckboxElement } from "./createCheckbox";
import { ColumnVisibilityState } from "../../types/ColumnVisibilityTypes";
import {
  isHeaderEssential,
  moveRootColumnPinSide,
  validateFullHeaderTreeEssentialOrder,
  PanelSection,
} from "../pinnedColumnUtils";
import { createAngleRightIcon, createDragIcon } from "../../icons";
import { updateExpandIconState } from "../bodyCell/expansion";

export interface CreateColumnEditorRowOptions {
  allHeaders: ColumnDef[];
  clearHoverSeparator?: () => void;
  depth: number;
  doesAnyHeaderHaveChildren: boolean;
  draggingRow: FlattenedHeader | null;
  getDraggingRow?: () => FlattenedHeader | null;
  getHoveredSeparator?: () => HoveredSeparator;
  expandedHeaders: Set<string>;
  flattenedHeaders: FlattenedHeader[];
  forceExpanded: boolean;
  header: ColumnDef;
  hoveredSeparator: HoveredSeparator;
  panelSection?: PanelSection;
  rowIndex: number;
  setDraggingRow: (row: FlattenedHeader | null) => void;
  setExpandedHeaders: (headers: Set<string>) => void;
  setHoveredSeparator: (value: HoveredSeparator) => void;
  columnEditorConfig: ColumnEditorConfig;
  /** Resolved table icons; `icons.drag` overrides the default column-editor drag handle. */
  icons?: IconsConfig;
  essentialAccessors?: ReadonlySet<string>;
  headers: ColumnDef[];
  /**
   * When set, visibility toggles read the latest header tree from here so the
   * popout can keep row DOM across setHeaders (in-place checkbox sync) without
   * stale closures overwriting newer hide flags.
   */
  getHeaders?: () => ColumnDef[];
  setHeaders: (headers: ColumnDef[]) => void;
  onColumnVisibilityChange?: (state: ColumnVisibilityState) => void;
  onColumnOrderChange?: (headers: ColumnDef[]) => void;
  /** When set (e.g. after expand toggle), used with updateExpandIconState so the chevron animates like table cells. */
  previousExpandedHeaders?: ReadonlySet<string>;
}

export interface CreateColumnEditorRowResult {
  fragment: DocumentFragment;
  /** Run after the row fragment is connected to the document (e.g. listEl.appendChild). */
  scheduleExpandIconAnimation?: () => void;
}

/** Write checkbox, name, expand label, and essential lock onto an existing editor row. */
export const syncColumnEditorRow = (
  row: HTMLElement,
  header: ColumnDef,
  essentialAccessors: ReadonlySet<string> = new Set(),
): void => {
  const { checked, indeterminate } = getColumnEditorCheckboxState(header);
  updateCheckboxElement(row, checked, indeterminate);

  const label = row.querySelector(".st-column-label-container");
  if (label) {
    label.textContent = header.label;
  }

  const expand = row.querySelector<HTMLElement>(".st-column-editor-expand-icon");
  if (expand) {
    const expanded = expand.getAttribute("aria-expanded") === "true";
    expand.setAttribute(
      "aria-label",
      expanded ? `Collapse ${header.label} column` : `Expand ${header.label} column`,
    );
  }

  const essential = isHeaderEssential(header, essentialAccessors);
  const checkboxInput = row.querySelector<HTMLInputElement>(".st-checkbox-input");
  if (checkboxInput) {
    checkboxInput.setAttribute("aria-label", header.label);
  }
  const checkbox = row.querySelector<HTMLElement>(".st-checkbox-label");
  if (checkbox) {
    if (essential) {
      checkbox.classList.add("st-checkbox-disabled");
      checkbox.style.pointerEvents = "none";
    } else {
      checkbox.classList.remove("st-checkbox-disabled");
      checkbox.style.pointerEvents = "";
    }
  }

  const pinLeft = row.querySelector<HTMLElement>(".st-column-pin-side-option[title=\"Pin column to left\"]");
  if (pinLeft) {
    pinLeft.setAttribute("aria-label", `Pin ${header.label} to left`);
  }
  const pinRight = row.querySelector<HTMLElement>(".st-column-pin-side-option[title=\"Pin column to right\"]");
  if (pinRight) {
    pinRight.setAttribute("aria-label", `Pin ${header.label} to right`);
  }
  const unpin = row.querySelector<HTMLElement>("button.st-column-pin-pinned-active");
  if (unpin) {
    unpin.setAttribute("aria-label", `Unpin ${header.label}`);
  }

  const dragHandle = row.querySelector<HTMLElement>(".st-drag-icon-container");
  if (dragHandle) {
    dragHandle.setAttribute("aria-label", `Reorder ${header.label}`);
  }

  row.dataset.stEditorLabel = header.label;
};

export const createColumnEditorRow = (options: CreateColumnEditorRowOptions): CreateColumnEditorRowResult => {
  const {
    allHeaders: _allHeaders,
    clearHoverSeparator,
    depth,
    doesAnyHeaderHaveChildren,
    draggingRow,
    getDraggingRow,
    getHoveredSeparator,
    expandedHeaders,
    flattenedHeaders,
    forceExpanded,
    header,
    hoveredSeparator,
    panelSection,
    rowIndex,
    setDraggingRow,
    setExpandedHeaders,
    setHoveredSeparator,
    headers,
    getHeaders,
    setHeaders,
    onColumnVisibilityChange,
    onColumnOrderChange,
    previousExpandedHeaders,
  } = options;

  const resolveHeaders = (): ColumnDef[] => (getHeaders ? getHeaders() : headers);

  const essentialAccessors: ReadonlySet<string> = options.essentialAccessors ?? new Set();
  const allowColumnPinning = options.columnEditorConfig.allowColumnPinning !== false;
  const essential = isHeaderEssential(header, essentialAccessors);
  const canToggleVisibility = !essential;

  const fragment = document.createDocumentFragment();
  const paddingLeft = `${depth * 16}px`;
  const hasChildren = header.children && header.children.length > 0;

  // Group rows use a tri-state checkbox: unchecked / indeterminate (partial) / checked.
  const { checked: isChecked, indeterminate: isIndeterminate } =
    getColumnEditorCheckboxState(header);

  const isExpanded = expandedHeaders.has(header.accessor);
  const shouldExpand = forceExpanded || isExpanded;

  // The hovered separator index is section-relative, so only honor it when it
  // belongs to this row's panel section. Otherwise the same index would light
  // up a separator in every section (pinned-left / main / pinned-right).
  const isHoveredSection =
    hoveredSeparator !== null && hoveredSeparator.panelSection === (panelSection ?? "main");

  let scheduleExpandIconAnimation: (() => void) | undefined;

  if (rowIndex === 0) {
    const topSeparator = document.createElement("div");
    topSeparator.className = "st-column-editor-drag-separator";
    topSeparator.style.opacity = isHoveredSection && hoveredSeparator!.index === -1 ? "1" : "0";
    fragment.appendChild(topSeparator);
  }

  const rowContainer = document.createElement("div");
  rowContainer.className = "st-header-checkbox-item";
  rowContainer.dataset.accessor = String(header.accessor);
  rowContainer.dataset.stEditorLabel = header.label;
  rowContainer.style.paddingLeft = paddingLeft;
  rowContainer.draggable = true;

  const applyHeaderOrder = (updatedHeaders: ColumnDef[]): boolean => {
    if (
      essentialAccessors.size > 0 &&
      !validateFullHeaderTreeEssentialOrder(updatedHeaders, essentialAccessors)
    ) {
      return false;
    }
    onColumnOrderChange?.(updatedHeaders);
    setHeaders(updatedHeaders);
    return true;
  };

  const handleCheckboxChange = (checked: boolean) => {
    const live = findHeaderByAccessor(resolveHeaders(), header.accessor);
    if (live && isHeaderEssential(live, essentialAccessors)) return;

    const next = deepClone(resolveHeaders());
    const target = findHeaderByAccessor(next, header.accessor);
    if (!target) return;

    const targetHasChildren = Boolean(target.children && target.children.length > 0);
    target.hide = !checked;

    if (!checked) {
      updateParentHeaders(next);
    } else {
      findAndMarkParentsVisible(next, target.accessor);

      if (targetHasChildren && target.children && target.children.length > 0) {
        const wasPartial =
          !areAllChildrenHidden(target.children) && !areAllChildrenVisible(target.children);

        if (wasPartial) {
          // Indeterminate → checked: show every descendant under this group.
          showAllDescendants(target.children);
        } else if (areAllChildrenHidden(target.children) && target.children[0]) {
          // Fully hidden group → checked: reveal the first child (existing behavior).
          target.children[0].hide = false;
          findAndMarkParentsVisible(next, target.children[0].accessor);
        }
      }
    }

    setHeaders(next);

    if (onColumnVisibilityChange) {
      const visibilityState = buildColumnVisibilityState(next);
      onColumnVisibilityChange(visibilityState);
    }
  };

  const toggleExpanded = (e: Event) => {
    e.stopPropagation();
    if (forceExpanded) return;

    const newExpanded = new Set(expandedHeaders);
    if (isExpanded) {
      newExpanded.delete(header.accessor);
    } else {
      newExpanded.add(header.accessor);
    }
    setExpandedHeaders(newExpanded);
  };

  const onDragStart = (event: DragEvent) => {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
    }
    clearHoverSeparator?.();
    setDraggingRow(flattenedHeaders[rowIndex]);
  };

  const onDragEnter = (event: DragEvent) => {
    event.preventDefault();
  };

  const onDragOver = (event: DragEvent) => {
    event.preventDefault();

    const currentDraggingRow = getDraggingRow ? getDraggingRow() : draggingRow;

    if (currentDraggingRow && currentDraggingRow.panelSection === panelSection) {
      const target = event.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      const mouseY = event.clientY;
      const rowMiddle = rect.top + rect.height / 2;
      const isTopHalfOfRow = mouseY < rowMiddle;

      const validSeparatorIndex = findClosestValidSeparatorIndex({
        flattenedHeaders,
        draggingRow: currentDraggingRow,
        hoveredRowIndex: rowIndex,
        isTopHalfOfRow,
      });

      setHoveredSeparator(
        validSeparatorIndex === null
          ? null
          : { panelSection: panelSection ?? "main", index: validSeparatorIndex },
      );
    }
  };

  const onDragEnd = () => {
    const currentDraggingRow = getDraggingRow ? getDraggingRow() : draggingRow;
    const currentHoveredSeparator = getHoveredSeparator
      ? getHoveredSeparator()
      : hoveredSeparator;

    const cancelDrag = () => {
      setDraggingRow(null);
      setHoveredSeparator(null);
    };

    if (
      !currentDraggingRow ||
      currentHoveredSeparator === null ||
      currentDraggingRow.panelSection !== panelSection
    ) {
      cancelDrag();
      return;
    }

    const currentHoveredSeparatorIndex = currentHoveredSeparator.index;

    const targetRowIndex =
      currentDraggingRow.visualIndex >= currentHoveredSeparatorIndex
        ? currentHoveredSeparatorIndex + 1
        : currentHoveredSeparatorIndex;

    let hoveredHeader = flattenedHeaders[targetRowIndex];
    if (!hoveredHeader) {
      cancelDrag();
      return;
    }

    if (currentDraggingRow.depth < hoveredHeader.depth && hoveredHeader.parent) {
      const parentIndex = flattenedHeaders.findIndex(
        (h) => h.header.accessor === hoveredHeader.parent!.accessor,
      );
      if (parentIndex !== -1) {
        hoveredHeader = flattenedHeaders[parentIndex];
      }
    }

    if (currentDraggingRow.header.accessor === hoveredHeader.header.accessor) {
      cancelDrag();
      return;
    }

    const haveSameParent =
      currentDraggingRow.indexPath.length === hoveredHeader.indexPath.length &&
      (currentDraggingRow.indexPath.length === 1 ||
        currentDraggingRow.indexPath
          .slice(0, -1)
          .every((idx, i) => idx === hoveredHeader.indexPath[i]));

    if (!haveSameParent) {
      cancelDrag();
      return;
    }

    // The flattened rows carry section-relative index paths (each pinned
    // section is flattened independently), but `swapHeaders` mutates the full
    // `headers` tree. Resolve the real tree paths from the accessors so the
    // swap targets the correct columns when pinned sections offset the indices.
    const latestHeaders = resolveHeaders();
    const draggedGlobalPath = getHeaderIndexPath(latestHeaders, currentDraggingRow.header.accessor);
    const hoveredGlobalPath = getHeaderIndexPath(latestHeaders, hoveredHeader.header.accessor);

    if (!draggedGlobalPath || !hoveredGlobalPath) {
      cancelDrag();
      return;
    }

    const { newHeaders, emergencyBreak } = swapHeaders(
      latestHeaders,
      draggedGlobalPath,
      hoveredGlobalPath,
    );
    if (emergencyBreak) {
      cancelDrag();
      return;
    }
    const updatedHeaders = newHeaders;

    applyHeaderOrder(updatedHeaders);
    cancelDrag();
  };

  rowContainer.addEventListener("dragstart", onDragStart);
  rowContainer.addEventListener("dragenter", onDragEnter);
  rowContainer.addEventListener("dragover", onDragOver);
  rowContainer.addEventListener("dragend", onDragEnd);

  // Build expand icon (if applicable)
  let expandIconEl: HTMLElement | undefined;
  if (doesAnyHeaderHaveChildren) {
    const iconContainer = document.createElement("div");
    iconContainer.className = "st-header-icon-container";

    if (hasChildren) {
      const wasExpandedForIcon =
        previousExpandedHeaders !== undefined
          ? forceExpanded || previousExpandedHeaders.has(header.accessor)
          : shouldExpand;
      const shouldAnimateExpandIcon =
        !forceExpanded &&
        previousExpandedHeaders !== undefined &&
        wasExpandedForIcon !== shouldExpand;

      const iconShowsExpanded = shouldAnimateExpandIcon ? wasExpandedForIcon : shouldExpand;

      const expandIcon = document.createElement("div");
      // NOTE: deliberately not using `st-collapsible-header-icon` here. That class
      // applies a 180° rotation when expanded (used for in-table column-group
      // collapsing where siblings sit horizontally). In the popout, children
      // appear vertically below the parent, so we want the generic
      // `.st-expand-icon-container.expanded` 90° rotation (chevron points down)
      // — same behavior as body-row expand icons.
      expandIcon.className = `st-column-editor-expand-icon st-expand-icon-container ${
        iconShowsExpanded ? "expanded" : "collapsed"
      }`;
      expandIcon.setAttribute("role", "button");
      expandIcon.setAttribute("tabindex", "0");
      expandIcon.setAttribute("aria-expanded", String(iconShowsExpanded));
      expandIcon.setAttribute(
        "aria-label",
        iconShowsExpanded ? `Collapse ${header.label} column` : `Expand ${header.label} column`,
      );
      expandIcon.appendChild(createAngleRightIcon("st-expand-icon"));
      expandIcon.addEventListener("click", toggleExpanded);
      expandIcon.addEventListener("keydown", (event: Event) => {
        const keyEvent = event as KeyboardEvent;
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          toggleExpanded(event);
        }
      });
      iconContainer.appendChild(expandIcon);
      expandIconEl = expandIcon;

      if (shouldAnimateExpandIcon) {
        scheduleExpandIconAnimation = () => {
          updateExpandIconState(rowContainer, shouldExpand, {
            ariaLabelWhenExpanded: `Collapse ${header.label} column`,
            ariaLabelWhenCollapsed: `Expand ${header.label} column`,
            syncAriaExpanded: true,
          });
        };
      }
    }

    if (!options.columnEditorConfig.rowRenderer) {
      rowContainer.appendChild(iconContainer);
    }
  }

  const checkboxObj = createCheckbox({
    checked: isChecked,
    indeterminate: isIndeterminate,
    onChange: handleCheckboxChange,
    ariaLabel: header.label,
  });
  if (!canToggleVisibility) {
    checkboxObj.element.classList.add("st-checkbox-disabled");
    checkboxObj.element.style.pointerEvents = "none";
  }

  const dragIcon = document.createElement("div");
  dragIcon.className = "st-drag-icon-container";
  const customDragIcon = options.icons?.drag;
  if (typeof customDragIcon === "string") {
    dragIcon.innerHTML = customDragIcon;
  } else if (customDragIcon instanceof HTMLElement || customDragIcon instanceof SVGSVGElement) {
    dragIcon.appendChild(customDragIcon.cloneNode(true));
  } else {
    dragIcon.appendChild(createDragIcon("st-drag-icon"));
  }
  dragIcon.setAttribute("role", "button");
  dragIcon.setAttribute("tabindex", "0");
  dragIcon.setAttribute("aria-label", `Reorder ${header.label}`);
  dragIcon.addEventListener("keydown", (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return;
    const moveDown = event.key === "ArrowDown";
    const moveUp = event.key === "ArrowUp";
    if (!moveDown && !moveUp) return;
    event.preventDefault();
    event.stopPropagation();

    const latestHeaders = resolveHeaders();
    const accessor = rowContainer.dataset.accessor;
    if (!accessor) return;
    const live = findHeaderByAccessor(latestHeaders, accessor);
    if (!live) return;
    const path = getHeaderIndexPath(latestHeaders, live.accessor);
    if (!path) return;

    const siblings = getSiblingArray(latestHeaders, path);
    const fromIndex = path[path.length - 1];
    const direction = moveDown ? 1 : -1;
    let toIndex = fromIndex + direction;
    while (toIndex >= 0 && toIndex < siblings.length) {
      const neighbor = siblings[toIndex];
      if (neighbor && getHeaderSection(neighbor, latestHeaders) === getHeaderSection(live, latestHeaders)) {
        break;
      }
      toIndex += direction;
    }
    if (toIndex < 0 || toIndex >= siblings.length) return;

    const targetPath = [...path.slice(0, -1), toIndex];
    const { newHeaders, emergencyBreak } = swapHeaders(latestHeaders, path, targetPath);
    if (emergencyBreak) return;
    if (!applyHeaderOrder(newHeaders)) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const root = rowContainer.closest(".simple-table-root") ?? document;
        root
          .querySelector<HTMLElement>(
            `.st-header-checkbox-item[data-accessor="${accessor}"] .st-drag-icon-container`,
          )
          ?.focus();
      });
    });
  });

  const label = document.createElement("div");
  label.className = "st-column-label-container";
  label.textContent = header.label;

  // Pin controls — only for root-level columns (depth === 0) when pinning is enabled
  const pinnedSide = header.pinned === "left" || header.pinned === "right" ? header.pinned : null;
  const canUnpin = Boolean(pinnedSide) && !essential;
  const canPinLeft = !pinnedSide && panelSection === "main";
  const canPinRight = !pinnedSide && panelSection === "main";

  const pinLeft = () => {
    const next = moveRootColumnPinSide(resolveHeaders(), header.accessor, "left", essentialAccessors);
    if (next) applyHeaderOrder(next);
  };

  const pinRight = () => {
    const next = moveRootColumnPinSide(resolveHeaders(), header.accessor, "right", essentialAccessors);
    if (next) applyHeaderOrder(next);
  };

  const unpin = () => {
    const next = moveRootColumnPinSide(resolveHeaders(), header.accessor, "main", essentialAccessors);
    if (next) applyHeaderOrder(next);
  };

  const { rowRenderer } = options.columnEditorConfig;
  if (rowRenderer) {
    // Delegate full row layout to the custom renderer
    const components: ColumnEditorRowRendererComponents = {
      expandIcon: expandIconEl,
      checkbox: checkboxObj.element as HTMLElement,
      dragIcon: dragIcon as HTMLElement,
      labelContent: label as HTMLElement,
    };
    const rendered = rowRenderer({
      accessor: header.accessor,
      header,
      components,
      panelSection,
      essential,
      canToggleVisibility,
      allowColumnPinning,
      pinControl: allowColumnPinning && depth === 0
        ? { pinnedSide, canPinLeft, canPinRight, canUnpin, pinLeft, pinRight, unpin }
        : undefined,
    });
    if (rendered instanceof HTMLElement) {
      rowContainer.appendChild(rendered);
    } else if (typeof rendered === "string") {
      rowContainer.innerHTML = rendered;
    }
  } else {
    // Default layout
    rowContainer.appendChild(checkboxObj.element);
    rowContainer.appendChild(dragIcon);
    rowContainer.appendChild(label);

    if (allowColumnPinning && depth === 0) {
      const pinGroup = document.createElement("div");
      pinGroup.className = "st-column-pin-side-group";
      // Same as checkbox: row is draggable; stop mousedown/dragstart so L/R clicks register.
      pinGroup.addEventListener("mousedown", (e: MouseEvent) => {
        e.stopPropagation();
      });
      pinGroup.addEventListener("dragstart", (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
      });

      if (pinnedSide) {
        const isPinnedEssential = essential;
        let pinnedMark: HTMLElement;
        if (canUnpin) {
          const unpinBtn = document.createElement("button");
          unpinBtn.type = "button";
          pinnedMark = unpinBtn;
        } else {
          pinnedMark = document.createElement("div");
        }
        pinnedMark.className = `st-column-pin-btn st-column-pin-side st-column-pin-pinned-active${
          isPinnedEssential ? " st-column-pin-pinned-essential" : ""
        }`;
        pinnedMark.textContent = pinnedSide === "left" ? "L" : "R";
        pinnedMark.title = isPinnedEssential
          ? "Essential column — cannot be unpinned"
          : `Unpin column`;
        if (canUnpin) {
          pinnedMark.setAttribute("aria-label", `Unpin ${header.label}`);
          pinnedMark.addEventListener("click", (e) => {
            e.stopPropagation();
            unpin();
          });
        }
        pinGroup.appendChild(pinnedMark);
      } else {
        if (canPinLeft) {
          const pinLeftBtn = document.createElement("button");
          pinLeftBtn.type = "button";
          pinLeftBtn.className = "st-column-pin-btn st-column-pin-side st-column-pin-side-option";
          pinLeftBtn.textContent = "L";
          pinLeftBtn.title = "Pin column to left";
          pinLeftBtn.setAttribute("aria-label", `Pin ${header.label} to left`);
          pinLeftBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            pinLeft();
          });
          pinGroup.appendChild(pinLeftBtn);
        }

        if (canPinRight) {
          const pinRightBtn = document.createElement("button");
          pinRightBtn.type = "button";
          pinRightBtn.className = "st-column-pin-btn st-column-pin-side st-column-pin-side-option";
          pinRightBtn.textContent = "R";
          pinRightBtn.title = "Pin column to right";
          pinRightBtn.setAttribute("aria-label", `Pin ${header.label} to right`);
          pinRightBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            pinRight();
          });
          pinGroup.appendChild(pinRightBtn);
        }
      }

      rowContainer.appendChild(pinGroup);
    }
  }

  syncColumnEditorRow(rowContainer, header, essentialAccessors);
  fragment.appendChild(rowContainer);

  const bottomSeparator = document.createElement("div");
  bottomSeparator.className = "st-column-editor-drag-separator";
  bottomSeparator.style.opacity =
    isHoveredSection && hoveredSeparator!.index === rowIndex ? "1" : "0";
  fragment.appendChild(bottomSeparator);

  return { fragment, scheduleExpandIconAnimation };
};
