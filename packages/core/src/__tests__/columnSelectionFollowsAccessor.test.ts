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
  { accessor: "id", label: "ID", width: 80, type: "number" },
  { accessor: "name", label: "Name", width: 140 },
  { accessor: "department", label: "Department", width: 140 },
];

const rows = [
  { id: 1, name: "Ada", department: "Math" },
  { id: 2, name: "Alan", department: "Code" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

function headerSelected(container: HTMLElement, accessor: string): boolean {
  return Boolean(
    container.querySelector(`.st-header-cell[data-accessor="${accessor}"].st-header-selected`),
  );
}

describe("column selection identity", () => {
  it("keeps the same column selected after a reorder", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      getRowId: ({ row }) => {
        if ("id" in row) return String(row.id);
        return undefined;
      },
      height: "300px",
      selectableColumns: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));

    const nameLabel = container.querySelector('.st-header-cell[data-accessor="name"] .st-header-label');
    nameLabel?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => headerSelected(container, "name"));

    table.update({
      columns: [columns[1], columns[0], columns[2]],
    });
    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));
    await wait(50);

    expect(headerSelected(container, "name")).toBe(true);
    expect(headerSelected(container, "id")).toBe(false);
  });
});
