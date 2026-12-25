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

type UserRow = { id: string; name: string };
type DeptRow = { id: string; name: string; users: UserRow[] };

const columns: ColumnDef[] = [
  { accessor: "name", label: "Name", width: 220, type: "string", expandable: true },
  { accessor: "id", label: "Id", width: 80, type: "string" },
];

function makeDepts(count: number): DeptRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `dept-${i}`,
    name: `Dept ${i}`,
    users: [
      { id: `dept-${i}-a`, name: `User ${i}a` },
      { id: `dept-${i}-b`, name: `User ${i}b` },
    ],
  }));
}

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("grouped pagination", () => {
  it("pages by parent groups, not flattened rows", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows: makeDepts(12),
      getRowId: ({ row }) => {
        if ("id" in row) return String(row.id);
        return undefined;
      },
      height: "400px",
      rowGrouping: ["users"],
      expandAll: true,
      enablePagination: true,
      rowsPerPage: 5,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector(".st-footer-results-text")));

    const footer = container.querySelector(".st-footer-results-text")?.textContent ?? "";
    expect(table.getAPI().getTotalPages()).toBe(3);
    expect(footer).toContain("of 12");
  });
});
