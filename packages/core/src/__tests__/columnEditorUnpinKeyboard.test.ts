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
  { accessor: "name", label: "Name", width: 140, pinned: "left" },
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

describe("column editor unpin keyboard", () => {
  it("lets keyboard users unpin a pinned column", async () => {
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

    await waitFor(() => Boolean(container.querySelector(".st-column-pin-pinned-active")));

    const unpin = container.querySelector<HTMLElement>(".st-column-pin-pinned-active");
    expect(unpin).toBeTruthy();
    expect(unpin?.tagName).toBe("BUTTON");
    expect(unpin?.getAttribute("aria-label")).toBe("Unpin Name");

    unpin?.focus();
    expect(document.activeElement).toBe(unpin);
    unpin?.click();

    await waitFor(() => !container.querySelector(".st-column-pin-pinned-active"));
    expect(container.querySelector(".st-column-pin-pinned-active")).toBeNull();
    expect(container.querySelector('[aria-label="Pin Name to left"]')).toBeTruthy();
  });
});
