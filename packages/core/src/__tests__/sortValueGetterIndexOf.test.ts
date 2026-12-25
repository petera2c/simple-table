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

const ROW_COUNT = 20000;

const columns: ColumnDef[] = [
  {
    accessor: "score",
    label: "Score",
    width: 120,
    type: "number",
    sortable: true,
    valueGetter: ({ row }) => {
      if (!row || typeof row !== "object" || !("score" in row)) return 0;
      return Number(row.score);
    },
  },
];

const rows = Array.from({ length: ROW_COUNT }, (_, i) => ({
  id: i,
  score: ((i * 7919) % ROW_COUNT) + 1,
}));

const firstVisibleScore = (table: SimpleTableVanilla): number | undefined => {
  const row = table.getAPI().getVisibleRows()[0]?.row;
  if (!row || typeof row !== "object" || !("score" in row)) return undefined;
  return Number(row.score);
};

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("sort valueGetter index lookup", () => {
  it("sorts a large valueGetter column without scanning the row list on every compare", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      height: "300px",
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => table.getAPI().getVisibleRows().length > 0);

    const started = Date.now();
    await table.getAPI().applySortState({ accessor: "score", direction: "asc" });
    const elapsed = Date.now() - started;

    await waitFor(() => firstVisibleScore(table) === 1);

    expect(table.getAPI().getVisibleRows()[0]?.row).toMatchObject({ score: 1 });
    expect(elapsed).toBeLessThan(500);
  });
});
