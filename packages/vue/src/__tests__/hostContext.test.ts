import { createApp, defineComponent, h, inject, provide, type App } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { SimpleTable } from "../index";
import type { CellRendererProps, VueColumnDef } from "../index";

const rows = [
  { id: 1, name: "Alice", score: 10 },
  { id: 2, name: "Bob", score: 20 },
];

let container: HTMLDivElement | null = null;
let app: App | null = null;

afterEach(() => {
  app?.unmount();
  app = null;
  container?.remove();
  container = null;
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(predicate: () => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await wait(20);
  }
  throw new Error("Timed out waiting for condition");
}

const getRowId = (p: { row: unknown }) => String((p.row as { id?: number })?.id);

describe("SimpleTable (Vue adapter) — host provide/inject reaches custom cells", () => {
  it("lets a custom cellRenderer inject a value from a host provider", async () => {
    const CtxCell = defineComponent({
      name: "CtxCell",
      setup() {
        const label = inject("st-test-host-label", "DEFAULT_NO_PROVIDER");
        return () => h("span", { class: "ctx-cell" }, String(label));
      },
    });

    const columns: VueColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
      {
        accessor: "score",
        label: "Score",
        width: 120,
        type: "number",
        cellRenderer: CtxCell,
      },
    ];

    const host = document.createElement("div");
    document.body.appendChild(host);
    container = host;
    app = createApp({
      setup() {
        provide("st-test-host-label", "FROM_HOST");
        return () =>
          h(SimpleTable as never, {
            columns,
            rows,
            getRowId,
            height: "250px",
            theme: "light",
          });
      },
    });
    app.mount(host);

    await waitFor(() => host.querySelectorAll(".ctx-cell").length > 0);
    const cells = Array.from(host.querySelectorAll(".ctx-cell"));
    expect(cells.every((cell) => cell.textContent === "FROM_HOST")).toBe(true);
    expect(host.textContent).not.toContain("DEFAULT_NO_PROVIDER");
  });

  it("renders a #cell-score slot inside the host tree", async () => {
    const columns: VueColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
      { accessor: "score", label: "Score", width: 120, type: "number" },
    ];

    const host = document.createElement("div");
    document.body.appendChild(host);
    container = host;
    app = createApp({
      setup() {
        return () =>
          h(
            SimpleTable as never,
            {
              columns,
              rows,
              getRowId,
              height: "250px",
              theme: "light",
            },
            {
              "cell-score": (props: CellRendererProps) =>
                h("span", { class: "slot-cell" }, `slot:${String(props.value)}`),
            },
          );
      },
    });
    app.mount(host);

    await waitFor(() => host.querySelector(".slot-cell") !== null);
    expect(host.querySelector(".slot-cell")?.textContent).toBe("slot:10");
  });

  it("lets a #cell-score slot inject a value from a host provider", async () => {
    const SlotCell = defineComponent({
      name: "SlotCell",
      setup() {
        const label = inject("st-test-host-label", "DEFAULT_NO_PROVIDER");
        return () => h("span", { class: "slot-ctx-cell" }, String(label));
      },
    });

    const columns: VueColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
      { accessor: "score", label: "Score", width: 120, type: "number" },
    ];

    const host = document.createElement("div");
    document.body.appendChild(host);
    container = host;
    app = createApp({
      setup() {
        provide("st-test-host-label", "FROM_HOST");
        return () =>
          h(
            SimpleTable as never,
            {
              columns,
              rows,
              getRowId,
              height: "250px",
              theme: "light",
            },
            {
              "cell-score": () => h(SlotCell),
            },
          );
      },
    });
    app.mount(host);

    await waitFor(() => host.querySelectorAll(".slot-ctx-cell").length > 0);
    const cells = Array.from(host.querySelectorAll(".slot-ctx-cell"));
    expect(cells.every((cell) => cell.textContent === "FROM_HOST")).toBe(true);
    expect(host.textContent).not.toContain("DEFAULT_NO_PROVIDER");
  });

  it("renders an #empty slot when there are no rows", async () => {
    const columns: VueColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
    ];

    const host = document.createElement("div");
    document.body.appendChild(host);
    container = host;
    app = createApp({
      setup() {
        return () =>
          h(
            SimpleTable as never,
            {
              columns,
              rows: [],
              getRowId,
              height: "250px",
              theme: "light",
            },
            {
              empty: () => h("div", { class: "empty-slot" }, "No people yet"),
            },
          );
      },
    });
    app.mount(host);

    await waitFor(() => host.querySelector(".empty-slot") !== null);
    expect(host.querySelector(".empty-slot")?.textContent).toBe("No people yet");
  });

  it("renders a tableEmptyStateRenderer vnode when there are no rows", async () => {
    const columns: VueColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
    ];

    const host = document.createElement("div");
    document.body.appendChild(host);
    container = host;
    app = createApp({
      setup() {
        return () =>
          h(SimpleTable as never, {
            columns,
            rows: [],
            getRowId,
            height: "250px",
            theme: "light",
            tableEmptyStateRenderer: h("div", { class: "empty-vnode" }, "No people yet"),
          });
      },
    });
    app.mount(host);

    await waitFor(() => host.querySelector(".empty-vnode") !== null);
    expect(host.querySelector(".empty-vnode")?.textContent).toBe("No people yet");
  });
});
