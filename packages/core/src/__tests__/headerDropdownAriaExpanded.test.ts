import { afterEach, describe, expect, it } from "vitest";
import { SimpleTableVanilla } from "../index";
import type { ColumnDef } from "../types/ColumnDef";
import type HeaderDropdownProps from "../types/HeaderDropdownProps";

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

describe("header dropdown accessibility", () => {
  it("exposes aria-expanded on a header that opens a dropdown", async () => {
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
      headerDropdown: ({ header, isOpen }: HeaderDropdownProps) => {
        if (!isOpen) return null;
        const menu = document.createElement("div");
        menu.dataset.testid = "header-dropdown";
        menu.textContent = `Menu ${header.label}`;
        return menu;
      },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));

    const header = container.querySelector<HTMLElement>('.st-header-cell[data-accessor="name"]');
    expect(header?.getAttribute("aria-haspopup")).toBe("true");
    expect(header?.getAttribute("aria-expanded")).toBe("false");

    header?.focus();
    header?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() => header?.getAttribute("aria-expanded") === "true");

    expect(header?.getAttribute("aria-expanded")).toBe("true");
  });
});
