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

describe("closed column editor keyboard", () => {
  it("keeps closed column editor controls out of the tab order", async () => {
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
    });
    table.mount();
    mounted.push({ table, container });

    await waitFor(() => Boolean(container.querySelector(".st-column-editor-popout")));

    const popout = container.querySelector<HTMLElement>(".st-column-editor-popout");
    expect(popout).toBeTruthy();
    expect(popout?.classList.contains("open")).toBe(false);

    const checkbox = popout?.querySelector<HTMLInputElement>(".st-checkbox-input");
    expect(checkbox).toBeTruthy();

    const tabbableInClosedPopout = [
      ...container.querySelectorAll<HTMLElement>(
        "a[href], button, input, select, textarea, [tabindex]",
      ),
    ].filter((element) => {
      if (!popout?.contains(element)) return false;
      if (element.closest("[inert]")) return false;
      return element.getAttribute("tabindex") !== "-1";
    });

    expect(tabbableInClosedPopout).toEqual([]);
    expect(popout?.hasAttribute("inert")).toBe(true);
  });
});
