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
  { accessor: "id", label: "ID", width: 80 },
  {
    accessor: "role",
    label: "Role",
    width: 140,
    editable: true,
    type: "enum",
    enumOptions: [
      { label: "Developer", value: "Developer" },
      { label: "Designer", value: "Designer" },
    ],
  },
];

const rows = [
  { id: 1, role: "Designer" },
  { id: 2, role: "Developer" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("enum editor keyboard", () => {
  it("focuses the current option after the dropdown is visible", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="role"]')));

    const cell = container.querySelector<HTMLElement>('.st-cell[data-accessor="role"]');
    cell?.focus();
    cell?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    await waitFor(() => {
      const dropdown = document.querySelector<HTMLElement>(".st-dropdown-content");
      return Boolean(dropdown) && dropdown?.style.visibility === "visible";
    });
    await waitFor(() => document.activeElement?.classList.contains("st-dropdown-item") === true);

    expect(document.activeElement?.textContent).toBe("Designer");
  });
});
