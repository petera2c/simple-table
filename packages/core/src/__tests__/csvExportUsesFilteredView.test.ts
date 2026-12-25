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
  { accessor: "name", label: "Name", width: 140, filterable: true, sortable: true },
  { accessor: "role", label: "Role", width: 140, filterable: true },
];

const rows = [
  { id: 1, name: "Ada", role: "Math" },
  { id: 2, name: "Alan", role: "Code" },
  { id: 3, name: "Grace", role: "Code" },
];

const mounted: { table: SimpleTableVanilla; container: HTMLElement }[] = [];

afterEach(() => {
  for (const entry of mounted.splice(0)) {
    entry.table.destroy();
    entry.container.remove();
  }
});

async function exportCsv(table: SimpleTableVanilla): Promise<string> {
  let capturedBlob: Blob | null = null;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalClick = HTMLAnchorElement.prototype.click;

  URL.createObjectURL = (blob: Blob | MediaSource) => {
    if (blob instanceof Blob) capturedBlob = blob;
    return "blob:fake-url";
  };
  URL.revokeObjectURL = () => {};
  HTMLAnchorElement.prototype.click = () => {};

  table.getAPI().exportToCSV({ filename: "view.csv" });
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
  HTMLAnchorElement.prototype.click = originalClick;

  if (!capturedBlob) throw new Error("CSV blob was not created");
  const blob = capturedBlob;
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

describe("CSV export view", () => {
  it("exports only the filtered rows", async () => {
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

    await waitFor(() => container.querySelectorAll(".st-cell[data-accessor='name']").length === 3);

    await table.getAPI().applyFilter({
      accessor: "name",
      operator: "contains",
      value: "Alan",
    });
    await waitFor(() => table.getAPI().getVisibleRows().length === 1);

    const csv = await exportCsv(table);
    expect(csv).toContain("Alan");
    expect(csv).not.toContain("Ada");
    expect(csv).not.toContain("Grace");
  });

  it("exports only the filtered rows when the flatten cache is empty", async () => {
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
    mounted.push({ table, container });

    await table.getAPI().applyFilter({
      accessor: "name",
      operator: "contains",
      value: "Alan",
    });

    const csv = await exportCsv(table);
    expect(csv).toContain("Alan");
    expect(csv).not.toContain("Ada");
    expect(csv).not.toContain("Grace");
  });

  it("exports the filtered rows from onFilterChange", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    let table: SimpleTableVanilla | null = null;
    let csvFromCallback = "";
    table = new SimpleTableVanilla(container, {
      columns,
      rows,
      getRowId: ({ row }) => {
        if ("id" in row) return String(row.id);
        return undefined;
      },
      height: "300px",
      animations: { enabled: false },
      onFilterChange: () => {
        if (!table) return;
        void exportCsv(table).then((csv) => {
          csvFromCallback = csv;
        });
      },
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => container.querySelectorAll(".st-cell[data-accessor='name']").length === 3);

    await table.getAPI().applyFilter({
      accessor: "name",
      operator: "contains",
      value: "Alan",
    });
    await waitFor(() => csvFromCallback.length > 0);

    expect(csvFromCallback).toContain("Alan");
    expect(csvFromCallback).not.toContain("Ada");
    expect(csvFromCallback).not.toContain("Grace");
  });
});
