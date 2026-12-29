/**
 * Find the edge of data in a direction (pure helper for keyboard navigation).
 */
export function findEdgeInDirection(
  tableRowsLength: number,
  leafHeadersLength: number,
  enableRowSelection: boolean,
  startRow: number,
  startCol: number,
  direction: "up" | "down" | "left" | "right",
): { rowIndex: number; colIndex: number } {
  if (direction === "up") return { rowIndex: 0, colIndex: startCol };
  if (direction === "down") return { rowIndex: tableRowsLength - 1, colIndex: startCol };

  let selectionOffset = 0;
  if (enableRowSelection) selectionOffset = 1;
  if (direction === "left") return { rowIndex: startRow, colIndex: selectionOffset };
  if (direction === "right") {
    return { rowIndex: startRow, colIndex: leafHeadersLength - 1 + selectionOffset };
  }

  return { rowIndex: startRow, colIndex: startCol };
}
