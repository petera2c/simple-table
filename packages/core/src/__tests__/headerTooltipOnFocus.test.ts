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
  { accessor: "name", label: "Name", width: 140, tooltip: "Full name of the person" },
  { accessor: "age", label: "Age", width: 80 },
];

const rows = [
  { id: 1, name: "Ada", age: 36 },
  { id: 2, name: "Alan", age: 41 },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("header tooltip keyboard", () => {
  it("shows the header tooltip when the header receives keyboard focus", async () => {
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
    const label = header?.querySelector<HTMLElement>(".st-header-label-text");
    if (label) {
      label.getBoundingClientRect = () => ({
        width: 120,
        height: 20,
        top: 10,
        bottom: 30,
        left: 10,
        right: 130,
        x: 10,
        y: 10,
        toJSON: () => ({}),
      });
    }
    header?.focus();
    await wait(600);

    const tooltip = document.querySelector(".st-tooltip") || container.querySelector(".st-tooltip");
    expect(tooltip?.textContent).toBe("Full name of the person");
  });
});
