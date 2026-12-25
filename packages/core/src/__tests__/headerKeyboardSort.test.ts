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
  { accessor: "name", label: "Name", width: 140, sortable: true },
  { accessor: "role", label: "Role", width: 140, sortable: true },
];

const rows = [
  { id: 1, name: "Charlie", role: "Math" },
  { id: 2, name: "Alice", role: "Code" },
  { id: 3, name: "Bob", role: "Ops" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

const nameCells = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.st-cell[data-accessor="name"]'))
    .sort((a, b) => Number.parseFloat(a.style.top) - Number.parseFloat(b.style.top))
    .map((cell) => cell.textContent?.trim());

describe("header keyboard sort", () => {
  it("lets a sortable header take focus and sort on Enter", async () => {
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
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));

    const header = container.querySelector<HTMLElement>('.st-header-cell[data-accessor="name"]');
    expect(header).toBeTruthy();
    expect(header?.getAttribute("tabindex")).toBe("0");

    header?.focus();
    expect(document.activeElement).toBe(header);

    header?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() => nameCells(container)[0] === "Alice");

    expect(nameCells(container)).toEqual(["Alice", "Bob", "Charlie"]);
  });
});
