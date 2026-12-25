import { createSelectIcon } from "../../icons";
import { createDropdown } from "./createDropdown";

export interface CustomSelectOption {
  value: string;
  label: string;
}

export interface CreateCustomSelectOptions {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  containerRef?: HTMLElement;
  mainBodyRef?: HTMLElement;
}

let customSelectLabelCount = 0;

export const createCustomSelect = (options: CreateCustomSelectOptions) => {
  let {
    value,
    onChange,
    options: selectOptions,
    placeholder = "Select...",
    className = "",
    disabled = false,
    containerRef,
    mainBodyRef,
  } = options;

  let isOpen = false;
  let focusedIndex = -1;

  const container = document.createElement("div");
  container.className = `st-custom-select ${className} ${disabled ? "st-custom-select-disabled" : ""}`.trim();

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "st-custom-select-trigger";
  trigger.disabled = disabled;
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  customSelectLabelCount += 1;
  const valueId = `st-custom-select-value-${customSelectLabelCount}`;
  trigger.setAttribute("aria-labelledby", valueId);

  const valueSpan = document.createElement("span");
  valueSpan.id = valueId;
  valueSpan.className = "st-custom-select-value";
  const selectedOption = selectOptions.find((opt) => opt.value === value);
  valueSpan.textContent = selectedOption ? selectedOption.label : placeholder;

  // Match React CustomSelect: SVG is a direct child of the trigger so `.st-custom-select-arrow`
  // is the flex item (flex-shrink, rotate) — not an unstyled wrapper span.
  const arrowIcon = createSelectIcon();

  trigger.appendChild(valueSpan);
  trigger.appendChild(arrowIcon);
  container.appendChild(trigger);

  const optionsContainer = document.createElement("div");
  optionsContainer.className = "st-custom-select-options";
  optionsContainer.setAttribute("role", "listbox");

  const renderOptions = () => {
    optionsContainer.innerHTML = "";

    selectOptions.forEach((option, index) => {
      const optionDiv = document.createElement("div");
      optionDiv.className = `st-custom-select-option ${
        option.value === value ? "st-custom-select-option-selected" : ""
      } ${index === focusedIndex ? "st-custom-select-option-focused" : ""}`.trim();
      optionDiv.setAttribute("role", "option");
      optionDiv.setAttribute("aria-selected", (option.value === value).toString());
      optionDiv.setAttribute("tabindex", "0");
      optionDiv.textContent = option.label;

      optionDiv.addEventListener("click", () => handleOptionClick(option.value));
      optionDiv.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOptionClick(option.value);
        }
      });

      optionsContainer.appendChild(optionDiv);
    });
  };

  renderOptions();

  // Fixed + portaled to the table root (same as filter shells) so overflow:auto
  // ancestors never clip the menu. Distinct class so callers don't confuse this
  // closed/open menu with the filter shell (also `.st-dropdown-content`).
  const dropdown = createDropdown({
    children: optionsContainer,
    containerRef,
    mainBodyRef,
    anchorElement: trigger,
    onClose: () => {
      setOpen(false);
    },
    open: isOpen,
    overflow: "auto",
    positioning: "fixed",
    className: "st-custom-select-dropdown",
  });

  const syncValueFromSelection = (optionValue: string) => {
    value = optionValue;
    const opt = selectOptions.find((o) => o.value === value);
    valueSpan.textContent = opt ? opt.label : placeholder;
  };

  const handleOptionClick = (optionValue: string) => {
    syncValueFromSelection(optionValue);
    setOpen(false);
    focusedIndex = -1;
    renderOptions();
    // Fire after close so consumers can safely rebuild DOM (e.g. pivot panel).
    onChange(optionValue);
  };

  const handleToggle = () => {
    if (disabled) return;
    setOpen(!isOpen);
    if (!isOpen) {
      const currentIndex = selectOptions.findIndex((opt) => opt.value === value);
      focusedIndex = currentIndex >= 0 ? currentIndex : 0;
    } else {
      focusedIndex = -1;
    }
    renderOptions();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusedIndex = focusedIndex < selectOptions.length - 1 ? focusedIndex + 1 : 0;
        renderOptions();
        break;
      case "ArrowUp":
        event.preventDefault();
        focusedIndex = focusedIndex > 0 ? focusedIndex - 1 : selectOptions.length - 1;
        renderOptions();
        break;
      case "Enter":
        event.preventDefault();
        if (focusedIndex >= 0) {
          const v = selectOptions[focusedIndex].value;
          syncValueFromSelection(v);
          setOpen(false);
          focusedIndex = -1;
          renderOptions();
          onChange(v);
        }
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        focusedIndex = -1;
        renderOptions();
        break;
    }
  };

  const setOpen = (newOpen: boolean) => {
    isOpen = newOpen;
    trigger.setAttribute("aria-expanded", isOpen.toString());

    if (isOpen) {
      container.classList.add("st-custom-select-open");
      document.addEventListener("keydown", handleKeyDown);
    } else {
      container.classList.remove("st-custom-select-open");
      document.removeEventListener("keydown", handleKeyDown);
    }

    dropdown.setOpen(isOpen);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent) => {
    if (disabled || isOpen) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    handleToggle();
  };

  trigger.addEventListener("click", handleToggle);
  trigger.addEventListener("keydown", handleTriggerKeyDown);

  const update = (newOptions: Partial<CreateCustomSelectOptions>) => {
    if (newOptions.value !== undefined) {
      value = newOptions.value;
      const selectedOption = selectOptions.find((opt) => opt.value === value);
      valueSpan.textContent = selectedOption ? selectedOption.label : placeholder;
      renderOptions();
    }
    if (newOptions.options !== undefined) {
      selectOptions = newOptions.options;
      renderOptions();
    }
    if (newOptions.disabled !== undefined) {
      disabled = newOptions.disabled;
      trigger.disabled = disabled;
      if (disabled) {
        container.classList.add("st-custom-select-disabled");
      } else {
        container.classList.remove("st-custom-select-disabled");
      }
    }
    if (newOptions.onChange !== undefined) {
      onChange = newOptions.onChange;
    }
  };

  const destroy = () => {
    trigger.removeEventListener("click", handleToggle);
    trigger.removeEventListener("keydown", handleTriggerKeyDown);
    document.removeEventListener("keydown", handleKeyDown);
    dropdown.destroy();
    container.remove();
  };

  return { element: container, update, destroy, setOpen };
};
