import type Cell from "../types/Cell";
import type { SelectionManager } from "../managers/SelectionManager";

type BodyKeyboardNavigationOptions = {
  getSelectableCells: () => boolean;
  getEnableRowSelection: () => boolean;
  getSelectionManager: () => SelectionManager | null;
};

const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

const readCell = (element: HTMLElement): Cell | null => {
  const rowIndex = Number(element.getAttribute("data-row-index"));
  const colIndex = Number(element.getAttribute("data-col-index"));
  const rowId = element.getAttribute("data-row-id");
  if (!Number.isFinite(rowIndex) || !Number.isFinite(colIndex) || rowId == null) {
    return null;
  }
  return { rowIndex, colIndex, rowId };
};

const visibleCells = (bodyContainer: HTMLElement): HTMLElement[] =>
  Array.from(
    bodyContainer.querySelectorAll<HTMLElement>(".st-cell[data-row-index][data-col-index]"),
  );

const sortCells = (cells: HTMLElement[]): HTMLElement[] =>
  [...cells].sort((left, right) => {
    const leftRow = Number(left.getAttribute("data-row-index"));
    const rightRow = Number(right.getAttribute("data-row-index"));
    if (leftRow !== rightRow) return leftRow - rightRow;
    return Number(left.getAttribute("data-col-index")) - Number(right.getAttribute("data-col-index"));
  });

const firstVisibleCell = (bodyContainer: HTMLElement): HTMLElement | null =>
  sortCells(visibleCells(bodyContainer))[0] ?? null;

const neighborCell = (
  bodyContainer: HTMLElement,
  current: HTMLElement,
  key: string,
): HTMLElement | null => {
  const currentRow = Number(current.getAttribute("data-row-index"));
  const currentCol = Number(current.getAttribute("data-col-index"));
  const cells = visibleCells(bodyContainer);

  if (key === "ArrowDown" || key === "ArrowUp") {
    const sameColumn = cells.filter(
      (cell) => Number(cell.getAttribute("data-col-index")) === currentCol,
    );
    const ordered = sortCells(sameColumn);
    const index = ordered.indexOf(current);
    if (index === -1) return null;
    if (key === "ArrowDown") return ordered[index + 1] ?? null;
    return ordered[index - 1] ?? null;
  }

  const sameRow = sortCells(
    cells.filter((cell) => Number(cell.getAttribute("data-row-index")) === currentRow),
  );
  const index = sameRow.indexOf(current);
  if (index === -1) return null;
  if (key === "ArrowRight") return sameRow[index + 1] ?? null;
  return sameRow[index - 1] ?? null;
};

const focusCell = (
  cellElement: HTMLElement,
  options: BodyKeyboardNavigationOptions,
): void => {
  cellElement.focus({ preventScroll: true });
  cellElement.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  if (!options.getSelectableCells()) return;
  const cell = readCell(cellElement);
  if (!cell) return;
  options.getSelectionManager()?.selectSingleCell(cell);
};

export const attachBodyKeyboardNavigation = (
  bodyContainer: HTMLElement,
  options: BodyKeyboardNavigationOptions,
): (() => void) => {
  const onKeyDown = (event: Event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (!ARROW_KEYS.has(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      target.getAttribute("contenteditable") === "true"
    ) {
      return;
    }

    const selectableCells = options.getSelectableCells();
    const rowSelectionOwnsArrows = options.getEnableRowSelection() && !selectableCells;
    if (rowSelectionOwnsArrows) return;

    const focusedCell = target.closest<HTMLElement>(".st-cell");
    if (focusedCell && selectableCells) return;

    let nextCell: HTMLElement | null = null;
    if (!focusedCell || !bodyContainer.contains(focusedCell)) {
      if (target !== bodyContainer) return;
      nextCell = firstVisibleCell(bodyContainer);
    } else {
      nextCell = neighborCell(bodyContainer, focusedCell, event.key);
    }

    if (!nextCell) return;
    event.preventDefault();
    focusCell(nextCell, options);
  };

  bodyContainer.addEventListener("keydown", onKeyDown);
  return () => {
    bodyContainer.removeEventListener("keydown", onKeyDown);
  };
};
