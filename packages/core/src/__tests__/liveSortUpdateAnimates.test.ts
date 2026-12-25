import { afterEach, describe, expect, it } from "vitest";
import { SimpleTableVanilla } from "../index";
import type { ColumnDef } from "../types/ColumnDef";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(predicate: () => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await wait(20);
  }
  throw new Error("Timed out waiting for condition");
}

const columns: ColumnDef[] = [
  { accessor: "name", label: "Name", width: 160, sortable: true },
  { accessor: "score", label: "Score", width: 120, type: "number", sortable: true },
];

const rows = [
  { id: 1, name: "Ada", score: 10 },
  { id: 2, name: "Grace", score: 20 },
  { id: 3, name: "Alan", score: 30 },
];

const rowId = (row: unknown): string | undefined => {
  if (!row || typeof row !== "object" || !("id" in row)) return undefined;
  return String(row.id);
};

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

const cellTransform = (container: HTMLElement): string => {
  const cells = container.querySelectorAll<HTMLElement>(".st-cell");
  for (const cell of cells) {
    if (cell.style.transform && cell.style.transform !== "none") {
      return cell.style.transform;
    }
  }
  return "";
};

describe("live sort updates", () => {
  it("slides rows when a live value change reorders a sorted table", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      getRowId: ({ row }) => rowId(row),
      height: "250px",
      initialSortColumn: "score",
      initialSortDirection: "asc",
      animations: { enabled: true, duration: 400 },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => container.querySelectorAll(".st-cell").length > 0);
    await waitFor(() => table.getAPI().getVisibleRows()[0]?.row && rowId(table.getAPI().getVisibleRows()[0]?.row) === "1");

    table.getAPI().updateData({ rowId: 3, accessor: "score", newValue: 1 });

    await waitFor(() => rowId(table.getAPI().getVisibleRows()[0]?.row) === "3");
    await waitFor(() => cellTransform(container).includes("translate"));

    expect(cellTransform(container)).toContain("translate");
  });
});
