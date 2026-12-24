import { afterEach, describe, expect, it } from "vitest";
import { unmount } from "svelte";
import { mountSimpleTable } from "../index";
import type { SvelteColumnDef } from "../index";
import EmptyComponentParent from "./fixtures/EmptyComponentParent.svelte";
import EmptySnippetParent from "./fixtures/EmptySnippetParent.svelte";
import HostContextParent from "./fixtures/HostContextParent.svelte";
import SnippetParent from "./fixtures/SnippetParent.svelte";
import { mount } from "svelte";

const rows = [
  { id: 1, name: "Alice", score: 10 },
  { id: 2, name: "Bob", score: 20 },
];

let host: HTMLDivElement | null = null;
let instance: ReturnType<typeof mount> | ReturnType<typeof mountSimpleTable> | null = null;

afterEach(() => {
  if (instance) unmount(instance);
  instance = null;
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

describe("SimpleTable (Svelte adapter) — host context reaches custom cells", () => {
  it("lets a custom cellRenderer read context from a host parent", async () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    instance = mount(HostContextParent, {
      target: el,
      props: { rows },
    });

    await waitFor(() => el.querySelectorAll(".ctx-cell").length > 0);
    const cells = Array.from(el.querySelectorAll(".ctx-cell"));
    expect(cells.every((cell) => cell.textContent === "FROM_HOST")).toBe(true);
    expect(el.textContent).not.toContain("DEFAULT_NO_PROVIDER");
  });

  it("renders a cell snippet with host context and the cell value", async () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    instance = mount(SnippetParent, {
      target: el,
      props: { rows },
    });

    await waitFor(() => el.querySelectorAll(".snippet-cell").length > 0);
    const cells = Array.from(el.querySelectorAll(".snippet-cell"));
    expect(cells.some((cell) => cell.textContent === "FROM_HOST:Alice")).toBe(true);
    expect(cells.some((cell) => cell.textContent === "FROM_HOST:10")).toBe(true);
    expect(el.textContent).not.toContain("DEFAULT_NO_PROVIDER");
  });

  it("renders an empty snippet when there are no rows", async () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    instance = mount(EmptySnippetParent, { target: el });

    await waitFor(() => el.querySelector(".empty-snippet") !== null);
    expect(el.querySelector(".empty-snippet")?.textContent).toBe("No people yet");
  });

  it("renders a tableEmptyStateRenderer component when there are no rows", async () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    host = el;
    instance = mount(EmptyComponentParent, { target: el });

    await waitFor(() => el.querySelector(".empty-component") !== null);
    expect(el.querySelector(".empty-component")?.textContent).toBe("No people yet");
  });
});
