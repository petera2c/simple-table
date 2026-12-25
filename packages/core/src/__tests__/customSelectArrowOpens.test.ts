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

describe("custom select keyboard", () => {
  it("opens the aggregation list with ArrowDown", async () => {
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
    await waitFor(() =>
      Boolean(container.querySelector(".st-pivot-panel-agg .st-custom-select-trigger")),
    );

    const trigger = container.querySelector<HTMLElement>(
      ".st-pivot-panel-agg .st-custom-select-trigger",
    );
    trigger?.focus();
    trigger?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );

    await waitFor(() => trigger?.getAttribute("aria-expanded") === "true");
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector(".st-custom-select-option")).toBeTruthy();
  });
});
