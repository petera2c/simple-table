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
  { accessor: "hireDate", label: "Hire Date", width: 160, filterable: true, type: "date" },
];

const rows = [
  { id: 1, hireDate: "2020-01-15" },
  { id: 2, hireDate: "2020-01-20" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("date filter picker keyboard", () => {
  it("lets keyboard users focus a day and choose it with Enter", async () => {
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

    await waitFor(() =>
      Boolean(container.querySelector('.st-header-cell[data-accessor="hireDate"] .st-icon-container')),
    );

    container
      .querySelector('.st-header-cell[data-accessor="hireDate"] .st-icon-container')
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await waitFor(() => Boolean(document.querySelector(".st-filter-container .st-filter-input")));

    const input = document.querySelector<HTMLInputElement>(".st-filter-container .st-filter-input");
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() => Boolean(document.querySelector(".st-datepicker-day")));

    const day = [...document.querySelectorAll<HTMLElement>(".st-datepicker-day")].find(
      (element) => element.textContent === "20" && !element.classList.contains("other-month"),
    );
    expect(day?.getAttribute("tabindex")).toBe("0");
    expect(day?.getAttribute("role")).toBe("button");

    day?.focus();
    expect(document.activeElement).toBe(day);
    day?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await waitFor(() => (input?.value ?? "").includes("20"));

    expect(input?.value).toContain("20");
  });
});
