import ColumnDef from "../../types/ColumnDef";
import { HeaderRenderContext } from "./types";
import { createSelectionCheckbox } from "./selection";
import { addTrackedEventListener, getHeaderTooltipEpoch } from "./eventTracking";
import { columnAlignClass, findHeaderByAccessor } from "../headerUtils";

const renameHeaderLabel = (
  headers: ColumnDef[],
  accessor: ColumnDef["accessor"],
  newLabel: string,
): ColumnDef[] =>
  headers.map((h) => {
    if (h.accessor === accessor) {
      return { ...h, label: newLabel };
    }
    if (h.children?.length) {
      return { ...h, children: renameHeaderLabel(h.children, accessor, newLabel) };
    }
    return h;
  });

export const createEditableInput = (
  header: ColumnDef,
  context: HeaderRenderContext,
  labelContainer: HTMLElement
): HTMLInputElement => {
  const input = document.createElement("input");
  input.type = "text";
  input.className = "st-header-edit-input";
  input.value = header.label || "";
  
  const updateHeaderLabel = (newLabel: string) => {
    const updatedHeaders = renameHeaderLabel(context.headers, header.accessor, newLabel);
    context.setHeaders(updatedHeaders);
    
    if (context.onHeaderEdit) {
      context.onHeaderEdit(header, newLabel);
    }
  };
  
  const handleBlur = () => {
    const newLabel = input.value;
    if (newLabel !== header.label) {
      updateHeaderLabel(newLabel);
    }

    const parent = labelContainer.parentElement;
    if (parent) {
      const newLabelContent = createLabelContent(header, context, newLabel);
      parent.replaceChild(newLabelContent, labelContainer);
    }

    if (context.headerRegistry && !header.isSelectionColumn) {
      const key = String(header.accessor);
      const entry = context.headerRegistry.get(key);
      if (entry) {
        entry.setEditing(false);
      }
    }

    const headerCell = parent?.closest<HTMLElement>(".st-header-cell");
    headerCell?.focus();
  };
  
  addTrackedEventListener(input, "blur", handleBlur as EventListener);
  
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      input.blur();
    } else if (event.key === "Escape") {
      event.preventDefault();
      input.value = header.label || "";
      input.blur();
    }
  };
  
  addTrackedEventListener(input, "keydown", handleKeyDown as EventListener);
  
  setTimeout(() => input.focus(), 0);
  
  return input;
};

export const createLabelContent = (
  header: ColumnDef,
  context: HeaderRenderContext,
  labelOverride?: string
): HTMLElement => {
  const isSelectionColumn = header.isSelectionColumn && context.enableRowSelection;
  const displayLabel = labelOverride !== undefined ? labelOverride : (header.label || "");

  const labelTextSpan = document.createElement("span");
  labelTextSpan.className = `st-header-label-text ${columnAlignClass(header.align)}`;

  if (isSelectionColumn) {
    // Single-select mode has no select-all control
    if (context.rowSelectionMode !== "single") {
      const checkbox = createSelectionCheckbox(context);
      labelTextSpan.appendChild(checkbox);
    }
  } else {
    labelTextSpan.textContent = displayLabel;
  }
  
  if (!isSelectionColumn) {
    let tooltipElement: HTMLElement | null = null;
    let tooltipTimeout: ReturnType<typeof setTimeout> | null = null;

    const tableIsReorderingColumns = () =>
      Boolean(
        labelTextSpan.closest(".simple-table-root")?.classList.contains("st-column-reordering"),
      );

    const liveTooltip = (): string => {
      const live = findHeaderByAccessor(context.getHeaders(), header.accessor) ?? header;
      return live.tooltip || "";
    };

    const showTooltip = () => {
      if (tableIsReorderingColumns()) return;
      const tooltipText = liveTooltip();
      if (!tooltipText) return;
      // Rapid mouseenter schedules multiple timeouts; cancel the previous one
      // and drop any tooltip this closure still owns before scheduling again.
      if (tooltipTimeout) {
        clearTimeout(tooltipTimeout);
        tooltipTimeout = null;
      }
      if (tooltipElement) {
        tooltipElement.parentElement?.removeChild(tooltipElement);
        tooltipElement = null;
      }
      const epoch = getHeaderTooltipEpoch();
      tooltipTimeout = setTimeout(() => {
        if (
          !labelTextSpan.isConnected ||
          epoch !== getHeaderTooltipEpoch() ||
          tableIsReorderingColumns()
        ) {
          tooltipTimeout = null;
          return;
        }
        const nextText = liveTooltip();
        if (!nextText) {
          tooltipTimeout = null;
          return;
        }
        const rect = labelTextSpan.getBoundingClientRect();

        if (rect.width > 0 && rect.height > 0) {
          tooltipElement = document.createElement("div");
          tooltipElement.className = "st-tooltip";
          tooltipElement.setAttribute("role", "tooltip");
          tooltipElement.textContent = nextText;
          tooltipElement.style.position = "fixed";
          tooltipElement.style.zIndex = "10000";

          const tooltipWidth = 200;
          const tooltipHeight = 40;

          let left = rect.left + rect.width / 2 - tooltipWidth / 2;
          let top = rect.bottom + 8;

          if (left < 8) left = 8;
          else if (left + tooltipWidth > window.innerWidth - 8) {
            left = window.innerWidth - tooltipWidth - 8;
          }

          if (top + tooltipHeight > window.innerHeight - 8) {
            top = rect.top - tooltipHeight - 8;
          }

          tooltipElement.style.top = `${top}px`;
          tooltipElement.style.left = `${left}px`;

          const tableRoot = labelTextSpan.closest(".simple-table-root") as HTMLElement | null;
          (tableRoot || document.body).appendChild(tooltipElement);
        }
        tooltipTimeout = null;
      }, 500);
    };

    const hideTooltip = () => {
      if (tooltipTimeout) {
        clearTimeout(tooltipTimeout);
        tooltipTimeout = null;
      }
      if (tooltipElement) {
        tooltipElement.parentElement?.removeChild(tooltipElement);
        tooltipElement = null;
      }
    };

    const dismissTooltipOnEscape = (event: Event) => {
      if (!(event instanceof KeyboardEvent)) return;
      if (event.key !== "Escape") return;
      if (!tooltipElement && !tooltipTimeout) return;
      event.preventDefault();
      hideTooltip();
    };

    addTrackedEventListener(labelTextSpan, "mouseenter", showTooltip as EventListener);
    addTrackedEventListener(labelTextSpan, "mouseleave", hideTooltip as EventListener);
    queueMicrotask(() => {
      const headerCell = labelTextSpan.closest(".st-header-cell");
      if (!(headerCell instanceof HTMLElement)) return;
      addTrackedEventListener(headerCell, "focus", showTooltip as EventListener);
      addTrackedEventListener(headerCell, "blur", hideTooltip as EventListener);
      addTrackedEventListener(headerCell, "keydown", dismissTooltipOnEscape);
    });
  }

  return labelTextSpan;
};
