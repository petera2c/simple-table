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
  { accessor: "joined", label: "Joined", width: 140, type: "date", filterable: true },
];

const rows = [
  { id: 1, joined: "2024-01-10" },
  { id: 2, joined: "2023-03-15" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("date filter input name", () => {
  it("gives the date filter input an accessible name", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-icon-container[aria-label="Filter Joined"]')));

    const filter = container.querySelector<HTMLElement>('.st-icon-container[aria-label="Filter Joined"]');
    filter?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => Boolean(document.querySelector('[role="dialog"] input')));

    const input = document.querySelector<HTMLInputElement>('[role="dialog"] input');
    expect(input?.getAttribute("aria-label")).toBeTruthy();
  });
});
