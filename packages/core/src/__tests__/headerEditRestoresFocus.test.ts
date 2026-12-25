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

describe("header edit focus restore", () => {
  it("returns focus to the header after Escape cancels header editing", async () => {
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
      selectableColumns: true,
      enableHeaderEditing: true,
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));

    const header = container.querySelector<HTMLElement>('.st-header-cell[data-accessor="name"]');
    header?.focus();
    header?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() =>
      Boolean(
        container
          .querySelector('.st-header-cell[data-accessor="name"]')
          ?.classList.contains("st-header-selected"),
      ),
    );

    const liveHeader = container.querySelector<HTMLElement>('.st-header-cell[data-accessor="name"]');
    liveHeader?.focus();
    liveHeader?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() => document.activeElement?.classList.contains("st-header-edit-input") === true);

    const input = container.querySelector<HTMLInputElement>(".st-header-edit-input");
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    input?.blur();
    await waitFor(() => !container.querySelector(".st-header-edit-input"));

    const restored = container.querySelector<HTMLElement>('.st-header-cell[data-accessor="name"]');
    expect(document.activeElement).toBe(restored);
  });
});
