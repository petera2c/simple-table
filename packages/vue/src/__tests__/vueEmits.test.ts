import { createApp, defineComponent, h, type App } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SimpleTable } from "../index";
import type { VueColumnDef } from "../index";

const columns: VueColumnDef[] = [
  { accessor: "id", label: "ID", width: 80, type: "number" },
  { accessor: "name", label: "Name", width: 120, type: "string", sortable: true },
];

const rows = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
];

let host: HTMLDivElement | null = null;
let app: App | null = null;

afterEach(() => {
  app?.unmount();
  app = null;
  host?.remove();
  host = null;
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForElement(
  scope: HTMLElement,
  selector: string,
  timeoutMs = 3000,
): Promise<HTMLElement> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const el = scope.querySelector<HTMLElement>(selector);
    if (el) return el;
    await wait(20);
  }
  throw new Error(`Timed out waiting for element: ${selector}`);
}

function findSortableHeaderLabel(scope: HTMLElement): HTMLElement {
  const labels = Array.from(scope.querySelectorAll<HTMLElement>(".st-header-label"));
  const label = labels.find((el) => el.textContent?.includes("Name"));
  if (!label) throw new Error("Sortable header label not found");
  return label;
}

const getRowId = (p: { row: { id: number } }) => String(p.row.id);

describe("SimpleTable (Vue adapter) — sortChange emit", () => {
  it("emits sortChange once when the parent listens with @sort-change", async () => {
    const onSortChange = vi.fn();
    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;

    const Host = defineComponent({
      components: { SimpleTable },
      setup() {
        return { columns, rows, getRowId, onSortChange };
      },
      template: `
        <SimpleTable
          :columns="columns"
          :rows="rows"
          :getRowId="getRowId"
          height="250px"
          theme="light"
          @sort-change="onSortChange"
        />
      `,
    });

    app = createApp(Host);
    app.mount(el);

    await waitForElement(el, ".st-header-label");
    findSortableHeaderLabel(el).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await wait(50);

    expect(onSortChange).toHaveBeenCalledTimes(1);
  });
});
