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
  { accessor: "name", label: "Name", width: 140 },
  { accessor: "role", label: "Role", width: 140 },
];

const rows = [
  { id: 1, name: "Ada", role: "Math" },
  { id: 2, name: "Alan", role: "Code" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

const nameWidth = (table: SimpleTableVanilla): number => {
  const header = table.getAPI().getHeaders().find((column) => column.accessor === "name");
  if (header && typeof header.width === "number") return header.width;
  return 0;
};

describe("header keyboard resize", () => {
  it("lets a resize handle take focus and widen the column with ArrowRight", async () => {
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
      columnResizing: true,
      animations: { enabled: false },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(
      () =>
        container.querySelector(
          '.st-header-cell[data-accessor="name"] .st-header-resize-handle-container',
        ) != null,
    );

    const handle = container.querySelector<HTMLElement>(
      '.st-header-cell[data-accessor="name"] .st-header-resize-handle-container',
    );
    expect(handle).toBeTruthy();
    expect(handle?.getAttribute("tabindex")).toBe("0");

    const before = nameWidth(table);
    handle?.focus();
    expect(document.activeElement).toBe(handle);

    handle?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await waitFor(() => nameWidth(table) > before);

    expect(nameWidth(table)).toBeGreaterThan(before);
  });
});
