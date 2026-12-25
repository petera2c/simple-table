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
const extras: HTMLElement[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
  for (const extra of extras.splice(0)) {
    extra.remove();
  }
});

describe("cell keyboard shortcuts", () => {
  it("does not select the grid when Ctrl+A is pressed outside the table", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      height: "300px",
      selectableCells: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="name"]')));

    const cell = container.querySelector('.st-cell[data-accessor="name"]');
    cell?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    cell?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => table.getAPI().getSelectedCells().size > 0);

    const outside = document.createElement("button");
    outside.textContent = "Outside";
    document.body.appendChild(outside);
    extras.push(outside);
    outside.focus();
    await waitFor(() => document.activeElement === outside);

    outside.dispatchEvent(
      new KeyboardEvent("keydown", { key: "a", ctrlKey: true, bubbles: true }),
    );

    expect(table.getAPI().getSelectedCells().size).toBe(1);
  });
});
