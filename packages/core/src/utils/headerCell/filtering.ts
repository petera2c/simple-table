import ColumnDef from "../../types/ColumnDef";
import { HeaderRenderContext } from "./types";
import { addTrackedEventListener } from "./eventTracking";
import { createFilterDropdown } from "../filters/createFilterDropdown";
import { createDropdown } from "../filters/createDropdown";
import { FilterCondition } from "../../types/FilterTypes";
import { findHeaderByAccessor } from "../headerUtils";

export const createFilterIcon = (
  header: ColumnDef,
  context: HeaderRenderContext,
): HTMLElement | null => {
  const { filters, handleApplyFilter, handleClearFilter, icons } = context;

  if (!header.filterable) return null;

  const currentFilter = filters[header.accessor];
  const iconContainer = document.createElement("div");
  iconContainer.className = "st-icon-container";
  iconContainer.setAttribute("role", "button");
  iconContainer.setAttribute("tabindex", "0");
  iconContainer.setAttribute("aria-label", `Filter ${header.label}`);
  iconContainer.setAttribute("aria-expanded", "false");
  iconContainer.setAttribute("aria-haspopup", "dialog");

  // Use resolved icon from context and apply dynamic styling
  const icon = icons.filter;
  let svgElement: SVGSVGElement | null = null;
  
  if (icon) {
    if (typeof icon === "string") {
      iconContainer.innerHTML = icon;
      svgElement = iconContainer.querySelector("svg");
    } else if (icon instanceof HTMLElement || icon instanceof SVGSVGElement) {
      const clonedIcon = icon.cloneNode(true) as SVGSVGElement;
      iconContainer.appendChild(clonedIcon);
      svgElement = clonedIcon;
    }
  }
  
  // Color via currentColor (works for filled filter + stroke custom icons)
  if (svgElement) {
    const color = currentFilter
      ? "var(--st-button-active-background-color)"
      : "var(--st-header-icon-color)";
    svgElement.style.color = color;
    if (svgElement.getAttribute("fill") !== "none") {
      svgElement.style.fill = color;
    }
  }

  let isFilterDropdownOpen = false;
  let filterDropdownInstance: ReturnType<typeof createFilterDropdown> | null = null;
  let dropdownInstance: ReturnType<typeof createDropdown> | null = null;

  const handleFilterIconClick = (event: Event) => {
    event.stopPropagation();
    isFilterDropdownOpen = !isFilterDropdownOpen;
    iconContainer.setAttribute("aria-expanded", String(isFilterDropdownOpen));

    if (isFilterDropdownOpen) {
      const onApplyFilter = (filter: FilterCondition) => {
        handleApplyFilter(filter);
        isFilterDropdownOpen = false;
        iconContainer.setAttribute("aria-expanded", "false");
        if (dropdownInstance) {
          dropdownInstance.destroy();
          dropdownInstance = null;
        }
        if (filterDropdownInstance) {
          filterDropdownInstance.destroy();
          filterDropdownInstance = null;
        }
        
        // Update icon color to show active state
        if (svgElement) {
          svgElement.style.color = "var(--st-button-active-background-color)";
          if (svgElement.getAttribute("fill") !== "none") {
            svgElement.style.fill = "var(--st-button-active-background-color)";
          }
        }
      };

      const onClearFilter = () => {
        handleClearFilter(header.accessor);
        isFilterDropdownOpen = false;
        iconContainer.setAttribute("aria-expanded", "false");
        if (dropdownInstance) {
          dropdownInstance.destroy();
          dropdownInstance = null;
        }
        if (filterDropdownInstance) {
          filterDropdownInstance.destroy();
          filterDropdownInstance = null;
        }
        
        // Update icon color to show inactive state
        if (svgElement) {
          svgElement.style.color = "var(--st-header-icon-color)";
          if (svgElement.getAttribute("fill") !== "none") {
            svgElement.style.fill = "var(--st-header-icon-color)";
          }
        }
      };

      const containerElement = context.mainBodyRef.current || undefined;

      const liveHeader =
        findHeaderByAccessor(context.getHeaders(), header.accessor) ?? header;
      const liveFilter = filters[liveHeader.accessor];

      filterDropdownInstance = createFilterDropdown({
        header: liveHeader,
        currentFilter: liveFilter,
        onApplyFilter,
        onClearFilter,
        containerRef: containerElement,
        mainBodyRef: containerElement,
      });
      filterDropdownInstance.element.setAttribute("role", "dialog");
      filterDropdownInstance.element.setAttribute("aria-label", `Filter ${liveHeader.label}`);

      dropdownInstance = createDropdown({
        children: filterDropdownInstance.element,
        containerRef: containerElement,
        mainBodyRef: containerElement,
        anchorElement: iconContainer,
        onClose: () => {
          isFilterDropdownOpen = false;
          iconContainer.setAttribute("aria-expanded", "false");
          if (filterDropdownInstance) {
            filterDropdownInstance.destroy();
            filterDropdownInstance = null;
          }
        },
        open: true,
        positioning: "fixed",
        maxWidth: 320,
        allowDescendantOverflow: true,
      });
    } else {
      if (dropdownInstance) {
        dropdownInstance.destroy();
        dropdownInstance = null;
      }
      if (filterDropdownInstance) {
        filterDropdownInstance.destroy();
        filterDropdownInstance = null;
      }
    }
  };

  addTrackedEventListener(iconContainer, "click", handleFilterIconClick);

  const handleKeyDown = (event: Event) => {
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      handleFilterIconClick(event);
    }
  };

  addTrackedEventListener(iconContainer, "keydown", handleKeyDown);

  return iconContainer;
};
