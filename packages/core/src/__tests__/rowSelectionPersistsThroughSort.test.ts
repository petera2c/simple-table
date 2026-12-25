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
  { accessor: "id", label: "ID", width: 80, type: "number", sortable: true },
  { accessor: "name", label: "Name", width: 200, sortable: true },
];

type Employee = { id: number; name: string };

const rows: Employee[] = [
  { id: 1, name: "Alice Johnson" },
  { id: 2, name: "Bob Smith" },
  { id: 3, name: "Charlie Brown" },
  { id: 4, name: "Diana Prince" },
  { id: 5, name: "Eve Adams" },
];

const employeeId = (row: unknown): string | undefined => {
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

describe("row selection identity", () => {
  it("keeps the same data row selected after sort when getRowId is set", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      getRowId: (p) => employeeId(p.row),
      height: "400px",
      enableRowSelection: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-row-index="0"]')));

    const firstCheckbox = container.querySelector<HTMLInputElement>(
      '.st-selection-cell[data-row-index="0"] input[type="checkbox"]',
    );
    expect(firstCheckbox).toBeTruthy();
    firstCheckbox?.click();

    await waitFor(() => table.getAPI().getSelectedRowsData().length === 1);
    expect(table.getAPI().getSelectedRowsData()[0]).toMatchObject({ id: 1, name: "Alice Johnson" });

    await table.getAPI().applySortState({ accessor: "name", direction: "desc" });
    await waitFor(() => {
      const nameCell = container.querySelector('.st-cell[data-row-index="0"][data-accessor="name"]');
      return nameCell?.textContent?.includes("Eve") === true;
    });

    const selected = table.getAPI().getSelectedRowsData();
    expect(selected).toHaveLength(1);
    expect(selected[0]).toMatchObject({ id: 1, name: "Alice Johnson" });
  });
});
