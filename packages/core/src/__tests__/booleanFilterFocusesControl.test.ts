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
  { accessor: "active", label: "Active", width: 120, type: "boolean", filterable: true },
];

const rows = [
  { id: 1, active: true },
  { id: 2, active: false },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("boolean filter keyboard", () => {
  it("moves focus into the boolean filter when it opens", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-icon-container[aria-label="Filter Active"]')));

    const filter = container.querySelector<HTMLElement>('.st-icon-container[aria-label="Filter Active"]');
    filter?.focus();
    filter?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));

    await waitFor(() => Boolean(document.querySelector('[role="dialog"] .st-custom-select-trigger')));
    await wait(80);

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.contains(document.activeElement)).toBe(true);
  });
});
