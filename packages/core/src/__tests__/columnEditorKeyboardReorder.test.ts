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
  { accessor: "id", label: "ID", width: 80 },
  { accessor: "name", label: "Name", width: 140 },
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

describe("column editor keyboard reorder", () => {
  it("moves a column down from the focused reorder handle", async () => {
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
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-checkbox-item[data-accessor="name"]')));

    const handle = container.querySelector<HTMLElement>(
      '.st-header-checkbox-item[data-accessor="name"] .st-drag-icon-container',
    );
    expect(handle?.getAttribute("tabindex")).toBe("0");
    expect(handle?.getAttribute("aria-label")).toBe("Reorder Name");

    handle?.focus();
    handle?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );

    await waitFor(
      () => table.getAPI().getHeaders().map((header) => header.accessor).join(",") === "id,age,name",
    );
    expect(table.getAPI().getHeaders().map((header) => header.accessor)).toEqual(["id", "age", "name"]);
  });
});
