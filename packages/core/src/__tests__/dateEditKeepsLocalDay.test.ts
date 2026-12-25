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
  { accessor: "hireDate", label: "Hire Date", width: 160, editable: true, type: "date" },
];

const rows = [{ id: 1, hireDate: "2020-01-15" }];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("date edit local day", () => {
  it("stores the calendar day that was clicked", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const edits: unknown[] = [];
    const table = new SimpleTableVanilla(container, {
      columns,
      rows,
      height: "300px",
      animations: { enabled: false },
      onCellEdit: (props) => {
        edits.push(props.newValue);
      },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="hireDate"]')));

    const cell = container.querySelector('.st-cell[data-accessor="hireDate"]');
    expect(cell).toBeTruthy();
    cell?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));

    await waitFor(() => Boolean(document.querySelector(".st-datepicker-day")));

    const day20 = Array.from(document.querySelectorAll(".st-datepicker-day")).find(
      (el) => el.textContent === "20" && !el.classList.contains("other-month"),
    );
    expect(day20).toBeTruthy();
    day20?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    await waitFor(() => edits.length === 1);
    expect(edits[0]).toBe("2020-01-20");
  });

  it("stores the calendar day picked in a date filter", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const filters: unknown[] = [];
    const table = new SimpleTableVanilla(container, {
      columns: [{ accessor: "hireDate", label: "Hire Date", width: 160, filterable: true, type: "date" }],
      rows: [
        { id: 1, hireDate: "2020-01-15" },
        { id: 2, hireDate: "2020-01-20" },
      ],
      height: "300px",
      animations: { enabled: false },
      onFilterChange: (props) => {
        filters.push(props);
      },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector('.st-header-cell[data-accessor="hireDate"] .st-icon-container')));

    container
      .querySelector('.st-header-cell[data-accessor="hireDate"] .st-icon-container')
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    await waitFor(() => Boolean(document.querySelector(".st-filter-input")));
    document.querySelector(".st-filter-input")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    await waitFor(() => Boolean(document.querySelector(".st-datepicker-day")));

    const day20 = Array.from(document.querySelectorAll(".st-datepicker-day")).find(
      (el) => el.textContent === "20" && !el.classList.contains("other-month"),
    );
    expect(day20).toBeTruthy();
    day20?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    await waitFor(() => {
      const input = document.querySelector(".st-filter-input");
      return Boolean(input && "value" in input && String(input.value).length > 0);
    });

    const input = document.querySelector(".st-filter-input");
    const display = input && "value" in input ? String(input.value) : "";
    expect(display).toMatch(/\b20\b/);
    expect(display).not.toMatch(/\b19\b/);
  });
});
