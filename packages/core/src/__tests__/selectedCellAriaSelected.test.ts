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
  { accessor: "name", label: "Name", width: 140 },
  { accessor: "role", label: "Role", width: 140 },
];

const rows = [
  { id: 1, name: "Ada", role: "Math" },
  { id: 2, name: "Alan", role: "Code" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("selected cell aria-selected", () => {
  it("exposes aria-selected on a selected cell", async () => {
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
      selectableCells: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="name"]')));

    const cell = container.querySelector<HTMLElement>('.st-cell[data-accessor="name"]');
    cell?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    cell?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => table.getAPI().getSelectedCells().size > 0);
    await waitFor(() => cell?.classList.contains("st-cell-selected-first") === true);

    expect(cell?.getAttribute("aria-selected")).toBe("true");
    const other = container.querySelector<HTMLElement>('.st-cell[data-accessor="role"]');
    expect(other?.getAttribute("aria-selected")).toBe("false");
  });
});
