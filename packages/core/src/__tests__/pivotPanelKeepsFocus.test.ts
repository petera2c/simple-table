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
  { accessor: "region", label: "Region", width: 120, type: "string" },
  { accessor: "sales", label: "Sales", width: 100, type: "number" },
];

const rows = [
  { id: 1, region: "West", sales: 10 },
  { id: 2, region: "East", sales: 20 },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("pivot panel keyboard", () => {
  it("keeps focus in the panel after a field is placed", async () => {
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
      enableColumnEditor: true,
      enableColumnEditorInitOpen: true,
      enablePivotPanel: true,
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector(".st-pivot-panel-action")));

    const regionRow = Array.from(container.querySelectorAll(".st-pivot-panel-field")).find(
      (row) => row.querySelector(".st-pivot-panel-field-label")?.textContent === "Region",
    );
    const rowsButton = Array.from(regionRow?.querySelectorAll("button") ?? []).find(
      (button) => button.textContent === "Rows",
    );
    rowsButton?.focus();
    rowsButton?.click();

    await waitFor(() =>
      Boolean(container.querySelector('[data-pivot-zone="rows"] .st-pivot-panel-chip')),
    );

    const panel = container.querySelector(".st-pivot-panel");
    expect(panel?.contains(document.activeElement)).toBe(true);
  });
});
