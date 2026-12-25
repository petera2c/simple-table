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
  document.querySelectorAll("[data-testid='header-dropdown']").forEach((el) => el.remove());
});

describe("headerDropdown", () => {
  it("opens the custom dropdown when a header is clicked", async () => {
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
        menu.className = "st-dropdown-content";
        menu.textContent = `Menu ${header.label}`;
        return menu;
      },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="name"]')));

    const nameLabel = container.querySelector('.st-header-cell[data-accessor="name"] .st-header-label');
    nameLabel?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await wait(50);

    const menu =
      container.querySelector("[data-testid='header-dropdown']") ??
      document.querySelector("[data-testid='header-dropdown']");
    expect(menu?.textContent).toBe("Menu Name");
  });
});
