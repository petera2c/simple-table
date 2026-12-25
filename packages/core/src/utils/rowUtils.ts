import TableRow from "../types/TableRow";
import Row from "../types/Row";
import { Accessor } from "../types/ColumnDef";
import CellValue from "../types/CellValue";
import { CustomTheme } from "../types/CustomTheme";
import { GetRowId } from "../types/GetRowId";
import { GenerateRowIdParams } from "../types/GenerateRowIdParams";

/**
 * Calculate the height of a nested grid based on the number of child rows
 * @param childRowCount - Number of rows in the nested grid
 * @param rowHeight - Height of each row
 * @param headerHeight - Height of the header
 * @param customTheme - Custom theme configuration
 * @returns Calculated height in pixels (includes padding, borders, row separators, and header border)
 */
export const calculateNestedGridHeight = ({
  childRowCount,
  rowHeight,
  headerHeight,
  customTheme,
}: {
  childRowCount: number;
  rowHeight: number;
  headerHeight: number;
  customTheme: CustomTheme;
}): number => {
  // Calculate content height: header + header border + (rows * rowHeight) + row separators + top/bottom padding + table borders
  const contentHeight =
    headerHeight +
    // Header has a bottom border separating it from rows
    customTheme.rowSeparatorWidth +
    childRowCount * (rowHeight + customTheme.rowSeparatorWidth) +
    customTheme.nestedGridPaddingTop +
    customTheme.nestedGridPaddingBottom +
    customTheme.nestedGridBorderWidth;

  // Return the minimum of content height and max height (max height also includes padding and borders)
  return Math.min(
    contentHeight,
    customTheme.nestedGridMaxHeight +
      customTheme.nestedGridPaddingTop +
      customTheme.nestedGridPaddingBottom +
      customTheme.nestedGridBorderWidth,
  );
};

/**
 * Calculate the final wrapper height for a nested grid, accounting for custom heights
 *
 * @param calculatedHeight - The default calculated height based on child rows
 * @param customHeight - Optional custom height from nestedTable config (e.g., "200px" or 200)
 * @param customTheme - Custom theme configuration for padding
 * @returns Final height in pixels for the wrapper (includes padding)
 */
export const calculateFinalNestedGridHeight = ({
  calculatedHeight,
  customHeight,
  customTheme,
}: {
  calculatedHeight: number;
  customHeight?: string | number;
  customTheme: CustomTheme;
}): number => {
  // If a custom height is specified, add padding to get the wrapper height
  if (customHeight) {
    const heightValue =
      typeof customHeight === "string"
        ? parseFloat(customHeight) // Parse "200px" to 200
        : customHeight;
    return heightValue + customTheme.nestedGridPaddingTop + customTheme.nestedGridPaddingBottom;
  }

  // Otherwise, use the calculated height (which already includes padding)
  return calculatedHeight;
};

/**
 * Calculate the inner height for a nested SimpleTable component
 * This accounts for the padding that's applied to the wrapper
 *
 * @param calculatedHeight - The total height of the nested grid row (from calculateNestedGridHeight)
 * @param customHeight - Optional custom height from nestedTable config (e.g., "200px")
 * @param customTheme - Custom theme configuration for padding
 * @returns Height value to pass to the nested SimpleTable (string with units)
 */
export const calculateNestedTableHeight = ({
  calculatedHeight,
  customHeight,
  customTheme,
}: {
  calculatedHeight: number;
  customHeight?: string | number;
  customTheme: CustomTheme;
}): string => {
  // If a custom height is specified in the nestedTable config, use that
  if (customHeight) {
    return typeof customHeight === "string" ? customHeight : `${customHeight}px`;
  }

  // Otherwise, calculate from the parent's calculated height minus padding
  const innerHeight =
    calculatedHeight - customTheme.nestedGridPaddingTop - customTheme.nestedGridPaddingBottom;
  return `${innerHeight}px`;
};

/**
 * Parse a path segment that may contain array notation
 * Example: "albums[0]" returns { key: "albums", index: 0 }
 *          "name" returns { key: "name", index: null }
 */
const parsePathSegment = (segment: string): { key: string; index: number | null } => {
  const arrayMatch = segment.match(/^(.+?)\[(\d+)\]$/);
  if (arrayMatch) {
    return {
      key: arrayMatch[1],
      index: parseInt(arrayMatch[2], 10),
    };
  }
  return { key: segment, index: null };
};

/**
 * Get a nested property value from an object using dot notation and array bracket notation
 * Examples:
 *   getNestedValue(row, "latest.rank") returns row.latest.rank
 *   getNestedValue(row, "albums[0].title") returns row.albums[0].title
 *   getNestedValue(row, "releaseDate[0]") returns row.releaseDate[0]
 */
export const getNestedValue = (obj: Row, path: Accessor): CellValue => {
  const pathStr = String(path);

  // If the accessor is a simple property (no dots or brackets), use direct access for performance
  if (!pathStr.includes(".") && !pathStr.includes("[")) {
    return obj[path] as CellValue;
  }

  // For nested paths, split by dots and traverse the object
  const segments = pathStr.split(".");

  return segments.reduce((current: any, segment: string) => {
    if (current === null || current === undefined) {
      return undefined;
    }

    const { key, index } = parsePathSegment(segment);

    // First access the key
    let value = current[key];

    // If an array index was specified, access that index
    if (index !== null && Array.isArray(value)) {
      value = value[index];
    }

    return value;
  }, obj) as CellValue;
};

/**
 * True when both arrays have the same length and the same row object references
 * at each index. Used by FilterManager / SortManager so in-place live updates
 * that recompute filter/sort only notify subscribers when membership or order
 * actually changed (`.filter()` / `handleSort` always allocate new arrays).
 */
export const rowsOrderEqual = (a: Row[], b: Row[]): boolean => {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
};

/**
 * Set a nested property value in an object using dot notation and array bracket notation
 * Examples:
 *   setNestedValue(row, "latest.rank", 5) sets row.latest.rank = 5
 *   setNestedValue(row, "albums[0].title", "New Album") sets row.albums[0].title = "New Album"
 *   setNestedValue(row, "releaseDate[0]", "2024") sets row.releaseDate[0] = "2024"
 */
export const setNestedValue = (obj: Row, path: Accessor, value: CellValue): void => {
  const pathStr = String(path);

  // If the accessor is a simple property (no dots or brackets), use direct access for performance
  if (!pathStr.includes(".") && !pathStr.includes("[")) {
    obj[path] = value;
    return;
  }

  // For nested paths, split by dots and traverse/create the object structure
  const segments = pathStr.split(".");
  let current: any = obj;

  for (let i = 0; i < segments.length - 1; i++) {
    const { key, index } = parsePathSegment(segments[i]);

    // Create intermediate objects/arrays if they don't exist
    if (current[key] === null || current[key] === undefined) {
      // Determine if next segment expects an array
      const nextSegment = segments[i + 1];
      const nextParsed = parsePathSegment(nextSegment);
      current[key] = nextParsed.index !== null ? [] : {};
    }

    // Navigate to the key
    current = current[key];

    // If an array index was specified, navigate to that index
    if (index !== null) {
      if (!Array.isArray(current)) {
        throw new Error(
          `Expected array at ${segments.slice(0, i + 1).join(".")}, but found ${typeof current}`,
        );
      }

      // Ensure the array has enough elements
      while (current.length <= index) {
        current.push(null);
      }

      // Create object at index if needed
      if (current[index] === null || current[index] === undefined) {
        current[index] = {};
      }

      current = current[index];
    }
  }

  // Handle the final segment
  const { key: lastKey, index: lastIndex } = parsePathSegment(segments[segments.length - 1]);

  if (lastIndex !== null) {
    // Setting a value in an array
    if (!Array.isArray(current[lastKey])) {
      current[lastKey] = [];
    }

    // Ensure the array has enough elements
    while (current[lastKey].length <= lastIndex) {
      current[lastKey].push(null);
    }

    current[lastKey][lastIndex] = value;
  } else {
    // Setting a simple property
    current[lastKey] = value;
  }
};

/**
 * Check if an array contains Row objects (vs primitive arrays like string[] or number[])
 */
export const isRowArray = (data: any): data is Row[] => {
  return Array.isArray(data) && data.length > 0 && typeof data[0] === "object" && data[0] !== null;
};

/**
 * Generate the row ID array from index path and optional custom identifier.
 *
 * The row ID is always an array that includes:
 * - The index at each level of nesting
 * - The grouping key between levels (for readability)
 * - An optional custom identifier from getRowId (appended at the end)
 *
 * Examples:
 * - Root row (index 1): [1]
 * - Nested store (parent index 1, store index 5): [1, "stores", 5]
 * - With custom ID: [1, "stores", 5, "STORE-101"]
 * - Deep nesting: [1, "stores", 5, "products", 2, "PROD-24"]
 *
 * @param params - Object containing row data, getRowId function, and metadata
 * @returns An array representing the unique row ID path
 */
export const generateRowId = (params: GenerateRowIdParams): (string | number)[] => {
  const { getRowId, rowPath } = params;

  // Start with the full row path (already contains indices and grouping keys)
  const result: (string | number)[] = [...rowPath];

  // If custom getRowId is provided, append its value to the path (skip nullish).
  if (getRowId) {
    const customId = getRowId({
      row: params.row,
      depth: params.depth,
      index: params.index,
      rowPath: params.rowPath,
      rowIndexPath: params.rowIndexPath,
      groupingKey: params.groupingKey,
    });
    if (customId !== undefined && customId !== null && customId !== "") {
      result.push(customId);
    }
  }

  return result;
};

/**
 * Convert a row ID array to a string for use as Map keys, Set members, etc.
 *
 * @param rowId - Array of strings/numbers representing the row ID path
 * @returns A string representation of the row ID
 */
export const rowIdToString = (rowId: (string | number)[]): string => {
  return rowId.join("-");
};

/**
 * Fallback stable-key store used when the consumer does not supply `getRowId`.
 *
 * Keyed on the row object reference, so any two renders/sorts that share the
 * same row instance will resolve to the same key. `[...rows].sort(...)` and
 * filter operations both preserve references, so this is sufficient to keep
 * cell identity (and therefore FLIP sort animations) stable without requiring
 * the consumer to provide `getRowId`.
 *
 * Entries are weakly held; they are cleaned up automatically when the row
 * object is no longer referenced.
 */
const fallbackStableKeyByRow = new WeakMap<object, string>();
let fallbackStableKeyCounter = 0;

const getFallbackStableKey = (row: Row): string => {
  if (row && typeof row === "object") {
    const existing = fallbackStableKeyByRow.get(row);
    if (existing !== undefined) return existing;
    const next = `__row_${++fallbackStableKeyCounter}`;
    fallbackStableKeyByRow.set(row, next);
    return next;
  }
  // Primitive rows are unusual but tolerate them by stringifying.
  return `__row_p_${String(row)}`;
};

/**
 * Generate a position-independent stable row key.
 *
 * Unlike `generateRowId`, the stable key never includes positional indices, so
 * it survives sort/filter operations. It is used as the basis for the cell DOM
 * `id` and the animation coordinator's snapshot key, allowing the same DOM
 * element to be reused for the same logical row across re-orders (enabling
 * FLIP-based sort animations).
 *
 * When `getRowId` is provided, the key is derived from the user-supplied id.
 * When it is not, the key falls back to the row object's identity (via a
 * WeakMap) so animations still work for plain row arrays. For nested rows the
 * parent's stable key is included as a prefix so siblings of different parents
 * do not collide.
 */
export const generateStableRowKey = (params: {
  getRowId?: GetRowId;
  row: Row;
  depth: number;
  index: number;
  rowPath: (string | number)[];
  rowIndexPath: number[];
  groupingKey?: string;
  parentStableKey?: string | null;
}): string => {
  const { getRowId } = params;

  const customId = getRowId
    ? getRowId({
        row: params.row,
        depth: params.depth,
        index: params.index,
        rowPath: params.rowPath,
        rowIndexPath: params.rowIndexPath,
        groupingKey: params.groupingKey,
      })
    : undefined;

  // Nullish / empty custom ids must not become the shared key "undefined".
  const baseKey =
    customId !== undefined && customId !== null && customId !== ""
      ? String(customId)
      : getFallbackStableKey(params.row);

  const parts: string[] = [];
  if (params.parentStableKey) parts.push(params.parentStableKey);
  if (params.groupingKey && params.depth > 0) parts.push(params.groupingKey);
  parts.push(baseKey);
  return parts.join("/");
};

export type IndexedSourceRow = {
  row: Row;
  index: number;
  depth: number;
  rowPath: (string | number)[];
  rowIndexPath: number[];
  groupingKey?: string;
  parentStableKey: string | null;
};

/** Index every source row, including grouped children, by `getRowId`. */
export const indexRowsById = ({
  rows,
  getRowId,
  rowGrouping,
}: {
  rows: Row[];
  getRowId?: GetRowId;
  rowGrouping?: Accessor[];
}): Map<string, IndexedSourceRow> => {
  const map = new Map<string, IndexedSourceRow>();
  if (!getRowId) return map;

  const visit = (
    currentRows: Row[],
    depth: number,
    parentIdPath: (string | number)[],
    parentIndexPath: number[],
    parentStableKey: string | null,
  ): void => {
    const groupingKey = rowGrouping?.[depth];
    currentRows.forEach((row, index) => {
      const rowPath = [...parentIdPath, index];
      const rowIndexPath = [...parentIndexPath, index];
      const id = getRowId({
        row,
        depth,
        index,
        rowPath,
        rowIndexPath,
        groupingKey,
      });
      const stableRowKey = generateStableRowKey({
        getRowId,
        row,
        depth,
        index,
        rowPath,
        rowIndexPath,
        groupingKey,
        parentStableKey,
      });
      if (id !== undefined && id !== null && id !== "") {
        map.set(String(id), {
          row,
          index,
          depth,
          rowPath,
          rowIndexPath,
          groupingKey,
          parentStableKey,
        });
      }
      if (groupingKey && isRowArray(row[groupingKey])) {
        visit(row[groupingKey], depth + 1, rowPath, rowIndexPath, stableRowKey);
      }
    });
  };

  visit(rows, 0, [], [], null);
  return map;
};

/**
 * Canonical string key for per-row expandable UI state: {@link expandedRows},
 * {@link collapsedRows}, and entries in {@link rowStateMap} (loading/error/empty).
 *
 * Mirrors {@link TableRow.stableRowKey} whenever it is defined so expand state survives
 * sort/filter reorder while positional `rowId` indices change.
 * Falls back to {@link rowIdToString}(rowId) for synthetic rows without a stable key.
 */
export const expandStateKey = (tableRow: {
  stableRowKey?: string;
  rowId: (string | number)[];
}): string => {
  if (tableRow.stableRowKey) return tableRow.stableRowKey;
  return rowIdToString(tableRow.rowId);
};

/** Stable key for row selection. Survives sort and filter when `stableRowKey` is set. */
export const rowSelectionKey = (tableRow: {
  stableRowKey?: string;
  rowId: (string | number)[];
}): string => expandStateKey(tableRow);

/**
 * Stable identity for full-width chrome rows (nested grid, loading/error state)
 * under an expanded parent. Parent {@link expandStateKey} survives sort; path-based
 * `rowId` does not, so SectionRenderer must key DOM maps on this instead.
 */
export const nestedChromeRowKey = (
  parentExpandStateKey: string | number,
  groupingKey: string | undefined,
): string =>
  `${String(parentExpandStateKey)}\u001Fnested-chrome\u001F${String(groupingKey ?? "")}`;

/**
 * Get nested rows from a row based on the grouping path
 */
export const getNestedRows = (row: Row, groupingKey: string): Row[] => {
  const nestedData = row[groupingKey];
  // Only return as Row[] if it's an array of objects (potential rows)
  if (isRowArray(nestedData)) {
    return nestedData;
  }
  return [];
};

/**
 * Check if a row has nested rows for a given grouping key
 */
export const hasNestedRows = (row: Row, groupingKey?: string): boolean => {
  if (!groupingKey) return false;
  const nestedData = row[groupingKey];
  return isRowArray(nestedData);
};

/**
 * Determine if a row is expanded based on expandedDepths and manual row overrides
 * @param expandStateRowId - Canonical key for expandable row state ({@link expandStateKey}).
 * Matches keys in expandedRows/collapsedRows (stable across sort/filter when stableRowKey is used).
 * @param depth - The depth level of the row (0-indexed)
 * @param expandedDepths - Set of depth levels that are expanded
 * @param expandedRows - Map of row IDs to their depths for rows that user wants expanded
 * @param collapsedRows - Map of row IDs to their depths for rows that user wants collapsed
 * @returns true if the row is expanded, false otherwise
 */
export const isRowExpanded = (
  expandStateRowId: string | number,
  depth: number,
  expandedDepths: Set<number>,
  expandedRows: Map<string, number>,
  collapsedRows: Map<string, number>,
): boolean => {
  const rowIdStr = String(expandStateRowId);
  const isManuallyExpanded = expandedRows.has(rowIdStr) && expandedRows.get(rowIdStr) === depth;
  const isManuallyCollapsed = collapsedRows.has(rowIdStr) && collapsedRows.get(rowIdStr) === depth;

  if (expandedDepths.has(depth)) {
    // Depth is expanded - row is expanded unless manually collapsed
    return !isManuallyCollapsed;
  } else {
    // Depth is collapsed - row is collapsed unless manually expanded (pending)
    return isManuallyExpanded;
  }
};

