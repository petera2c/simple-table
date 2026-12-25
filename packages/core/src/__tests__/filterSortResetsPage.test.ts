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
  { accessor: "name", label: "Name", width: 160, sortable: true, filterable: true },
  { accessor: "department", label: "Department", width: 140, filterable: true },
];

const rows = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  department: i < 4 ? "Engineering" : "Sales",
}));

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

function mountTable() {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const table = new SimpleTableVanilla(container, {
    columns,
    rows,
    getRowId: ({ row }) => {
      if ("id" in row) return String(row.id);
      return undefined;
    },
    height: "400px",
    enablePagination: true,
    rowsPerPage: 10,
    animations: { enabled: false },
  });
  table.mount();
  mounted.push({ table, container });
  return { table, container };
}

describe("filter and sort page reset", () => {
  it("returns to page 1 after a filter that leaves fewer pages", async () => {
    const { table, container } = mountTable();
    await waitFor(() => Boolean(container.querySelector(".st-footer-results-text")));

    await table.getAPI().setPage(3);
    await waitFor(() => table.getAPI().getCurrentPage() === 3);

    await table.getAPI().applyFilter({
      accessor: "department",
      operator: "equals",
      value: "Engineering",
    });
    await waitFor(() => table.getAPI().getFilterState().department !== undefined);

    expect(table.getAPI().getCurrentPage()).toBe(1);
    expect(table.getAPI().getVisibleRows().length).toBeGreaterThan(0);
  });

  it("returns to page 1 after a sort", async () => {
    const { table, container } = mountTable();
    await waitFor(() => Boolean(container.querySelector(".st-footer-results-text")));

    await table.getAPI().setPage(2);
    await waitFor(() => table.getAPI().getCurrentPage() === 2);

    await table.getAPI().applySortState({ accessor: "name", direction: "desc" });
    await waitFor(() => table.getAPI().getSortState()?.direction === "desc");

    expect(table.getAPI().getCurrentPage()).toBe(1);
  });
});
