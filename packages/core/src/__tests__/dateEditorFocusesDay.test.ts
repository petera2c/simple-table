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
  { accessor: "hireDate", label: "Hire Date", width: 140, editable: true, type: "date" },
];

const rows = [
  { id: 1, hireDate: "2020-01-15" },
  { id: 2, hireDate: "2021-06-02" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("date editor keyboard", () => {
  it("focuses the selected day when Enter opens the date picker", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="hireDate"]')));

    const cell = container.querySelector<HTMLElement>('.st-cell[data-accessor="hireDate"]');
    cell?.focus();
    cell?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    await waitFor(() => document.activeElement?.classList.contains("st-datepicker-day") === true);

    expect(document.activeElement?.classList.contains("selected")).toBe(true);
    expect(document.activeElement?.textContent).toBe("15");
  });
});
