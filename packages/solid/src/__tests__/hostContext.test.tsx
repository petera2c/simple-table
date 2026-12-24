import { createContext, useContext } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it } from "vitest";
import { SimpleTable } from "../index";
import type { CellRendererProps, SolidColumnDef } from "../index";

const rows = [
  { id: 1, name: "Alice", score: 10 },
  { id: 2, name: "Bob", score: 20 },
];

let host: HTMLDivElement | null = null;
let dispose: (() => void) | null = null;

afterEach(() => {
  dispose?.();
  dispose = null;
  host?.remove();
  host = null;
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

describe("SimpleTable (Solid adapter) — host context reaches custom cells", () => {
  it("lets a custom cellRenderer read context from a host provider", async () => {
    const Ctx = createContext("DEFAULT_NO_PROVIDER");

    function CtxCell(_props: CellRendererProps) {
      const label = useContext(Ctx);
      return <span class="ctx-cell">{label}</span>;
    }

    const columns: SolidColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
      {
        accessor: "score",
        label: "Score",
        width: 120,
        type: "number",
        cellRenderer: CtxCell,
      },
    ];

    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    dispose = render(
      () => (
        <Ctx.Provider value="FROM_HOST">
          <SimpleTable
            columns={columns}
            rows={rows}
            getRowId={(p: { row: unknown }) => String((p.row as { id?: number })?.id)}
            height="250px"
            theme="light"
          />
        </Ctx.Provider>
      ),
      el,
    );

    await waitFor(() => el.querySelectorAll(".ctx-cell").length > 0);
    const cells = Array.from(el.querySelectorAll(".ctx-cell"));
    expect(cells.every((cell) => cell.textContent === "FROM_HOST")).toBe(true);
    expect(el.textContent).not.toContain("DEFAULT_NO_PROVIDER");
  });

  it("renders a tableEmptyStateRenderer node when there are no rows", async () => {
    const columns: SolidColumnDef[] = [
      { accessor: "name", label: "Name", width: 120, type: "string" },
    ];

    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    dispose = render(
      () => (
        <SimpleTable
          columns={columns}
          rows={[]}
          getRowId={(p: { row: { id: number } }) => String(p.row.id)}
          height="250px"
          theme="light"
          tableEmptyStateRenderer={<div class="empty-node">No people yet</div>}
        />
      ),
      el,
    );

    await waitFor(() => el.querySelector(".empty-node") !== null);
    expect(el.querySelector(".empty-node")?.textContent).toBe("No people yet");
  });
});
