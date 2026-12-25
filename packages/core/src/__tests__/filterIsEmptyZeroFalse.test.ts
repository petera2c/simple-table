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
  { accessor: "count", label: "Count", width: 100, type: "number", filterable: true },
  { accessor: "active", label: "Active", width: 100, type: "boolean", filterable: true },
];

const rows = [
  { id: 1, count: 0, active: false },
  { id: 2, count: 4, active: true },
  { id: 3, count: null, active: null },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("isEmpty filter", () => {
  it("does not treat 0 or false as empty", async () => {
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

    await waitFor(() => table.getAPI().getVisibleRows().length === 3);

    await table.getAPI().applyFilter({
      accessor: "count",
      operator: "isEmpty",
    });
    await waitFor(() => table.getAPI().getVisibleRows().length === 1);
    expect(table.getAPI().getVisibleRows()[0]?.row).toMatchObject({ id: 3 });

    await table.getAPI().clearFilter("count");
    await table.getAPI().applyFilter({
      accessor: "active",
      operator: "isEmpty",
    });
    await waitFor(() => table.getAPI().getVisibleRows().length === 1);
    expect(table.getAPI().getVisibleRows()[0]?.row).toMatchObject({ id: 3 });
  });
});
