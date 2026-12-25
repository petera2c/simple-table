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

describe("pivot aggregation keyboard", () => {
  it("keeps focus on the aggregation select after changing it", async () => {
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

    await waitFor(() => Boolean(container.querySelector('[aria-label="Add Sales to Values"]')));
    container.querySelector<HTMLElement>('[aria-label="Add Sales to Values"]')?.click();

    await waitFor(() => Boolean(container.querySelector(".st-pivot-panel-agg .st-custom-select-trigger")));

    const trigger = container.querySelector<HTMLElement>(".st-pivot-panel-agg .st-custom-select-trigger");
    trigger?.focus();
    trigger?.click();

    await waitFor(() => Boolean(document.querySelector(".st-custom-select-option")));
    await wait(50);

    const average = Array.from(document.querySelectorAll<HTMLElement>(".st-custom-select-option")).find(
      (option) => option.textContent === "Average",
    );
    average?.focus();
    average?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );

    await waitFor(
      () => container.querySelector(".st-pivot-panel-agg")?.getAttribute("data-agg") === "average",
    );
    await waitFor(
      () =>
        document.activeElement ===
        container.querySelector(".st-pivot-panel-agg .st-custom-select-trigger"),
    );

    const nextTrigger = container.querySelector(".st-pivot-panel-agg .st-custom-select-trigger");
    expect(document.activeElement).toBe(nextTrigger);
  });
});
