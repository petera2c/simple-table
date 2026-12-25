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
  { accessor: "name", label: "Name", width: 140, filterable: true },
];

const rows = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Alan" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("custom select accessibility", () => {
  it("gives the filter operator select a resolvable accessible name", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-icon-container[aria-label="Filter Name"]')));

    const filter = container.querySelector<HTMLElement>('.st-icon-container[aria-label="Filter Name"]');
    filter?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => Boolean(document.querySelector(".st-custom-select-trigger")));

    const trigger = document.querySelector<HTMLElement>(".st-custom-select-trigger");
    const labelledBy = trigger?.getAttribute("aria-labelledby");
    if (labelledBy) {
      expect(document.getElementById(labelledBy)).toBeTruthy();
      return;
    }
    const name = trigger?.getAttribute("aria-label") || trigger?.textContent?.trim();
    expect(name).toBeTruthy();
  });
});
