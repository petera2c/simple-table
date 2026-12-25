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
  { accessor: "salary", label: "Salary", width: 140, editable: true, type: "number" },
];

const rows = [{ id: 1, salary: 120000 }];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

describe("invalid number edit", () => {
  it("keeps the previous value when the input is emptied", async () => {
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

    await waitFor(() => Boolean(container.querySelector('.st-cell[data-accessor="salary"]')));

    const cell = container.querySelector('.st-cell[data-accessor="salary"]');
    cell?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));

    await waitFor(() => Boolean(container.querySelector(".editable-cell-input")));
    const input = container.querySelector(".editable-cell-input");
    expect(input).toBeTruthy();
    if (input && "value" in input) {
      input.value = "";
    }
    input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    input?.dispatchEvent(new FocusEvent("blur", { bubbles: true }));

    await waitFor(() => !container.querySelector(".editable-cell-input"));

    expect(edits).toEqual([]);
    expect(table.getAPI().getVisibleRows()[0]?.row).toMatchObject({ salary: 120000 });
    expect(container.querySelector('.st-cell[data-accessor="salary"]')?.textContent).toContain("120000");
  });
});
