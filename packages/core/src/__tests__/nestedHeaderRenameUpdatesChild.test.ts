import { afterEach, describe, expect, it } from "vitest";
import { SimpleTableVanilla } from "../index";
import type { ColumnDef } from "../types/ColumnDef";
import { findHeaderByAccessor } from "../utils/headerUtils";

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
  { accessor: "id", label: "ID", width: 60, type: "number" },
  {
    accessor: "group1",
    label: "Group",
    width: 200,
    children: [
      { accessor: "a", label: "A", width: 100, type: "string" },
      { accessor: "b", label: "B", width: 100, type: "string" },
    ],
  },
];

const rows = [
  { id: 1, a: "A1", b: "B1" },
  { id: 2, a: "A2", b: "B2" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("nested header rename", () => {
  it("updates a child header label", async () => {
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
      enableHeaderEditing: true,
      selectableColumns: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="a"]')));

    table.getAPI().setHeaderRename({ accessor: "a" });
    await waitFor(() =>
      Boolean(container.querySelector('.st-header-cell[data-accessor="a"] input')),
    );

    const input = container.querySelector<HTMLInputElement>(
      '.st-header-cell[data-accessor="a"] input',
    );
    if (!input) throw new Error("Header rename input missing");
    input.value = "Alpha";
    input.dispatchEvent(new Event("blur"));
    await wait(50);

    expect(findHeaderByAccessor(table.getAPI().getHeaders(), "a")?.label).toBe("Alpha");
    expect(
      container.querySelector('.st-header-cell[data-accessor="a"]')?.textContent,
    ).toContain("Alpha");
  });
});
