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

type Person = { id: number; first: string; last: string };

const columns: ColumnDef[] = [
  {
    accessor: "fullName",
    label: "Full name",
    width: 200,
    filterable: true,
    type: "string",
    valueGetter: ({ row }) => {
      if (!row || typeof row !== "object") return "";
      const first = "first" in row ? String(row.first) : "";
      const last = "last" in row ? String(row.last) : "";
      return `${first} ${last}`.trim();
    },
  },
];

const rows: Person[] = [
  { id: 1, first: "Ada", last: "Lovelace" },
  { id: 2, first: "Alan", last: "Turing" },
  { id: 3, first: "Grace", last: "Hopper" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("column filter valueGetter", () => {
  it("filters on the valueGetter result, not the raw accessor", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      height: "300px",
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => container.querySelectorAll(".st-cell[data-accessor='fullName']").length === 3);

    await table.getAPI().applyFilter({
      accessor: "fullName",
      operator: "contains",
      value: "Turing",
    });

    await waitFor(() => table.getAPI().getVisibleRows().length === 1);
    const visible = table.getAPI().getVisibleRows();
    expect(visible).toHaveLength(1);
    expect(visible[0]?.row).toMatchObject({ id: 2, last: "Turing" });
  });
});
