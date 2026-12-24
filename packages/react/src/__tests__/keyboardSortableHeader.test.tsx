import { createElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SimpleTable } from "../index";
import type { HeaderRendererProps, ReactColumnDef } from "../index";

/**
 * A sortable column that is not the active sort column has no sort icon, so its
 * header label is the only keyboard target for starting a sort. Keyboard users
 * must be able to focus that label and sort with Enter or Space.
 */

let container: HTMLDivElement | null = null;
let root: Root | null = null;

afterEach(() => {
  root?.unmount();
  root = null;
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

function mount(node: React.ReactElement): HTMLDivElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  container = host;
  root = createRoot(host);
  root.render(node);
  return host;
}

const rows = [
  { id: 1, name: "Charlie", age: 30 },
  { id: 2, name: "Alice", age: 40 },
  { id: 3, name: "Bob", age: 20 },
];

const columns: ReactColumnDef[] = [
  { accessor: "name", label: "Name", width: 140, type: "string", sortable: true },
  { accessor: "age", label: "Age", width: 100, type: "number", sortable: true },
  { accessor: "id", label: "ID", width: 80, type: "number" },
];

function headerCell(host: HTMLElement, accessor: string): HTMLElement {
  const cell = host.querySelector<HTMLElement>(
    `.st-header-cell[data-accessor="${accessor}"]`,
  );
  if (!cell) throw new Error(`Header cell not found: ${accessor}`);
  return cell;
}

function headerLabel(host: HTMLElement, accessor: string): HTMLElement {
  const label = headerCell(host, accessor).querySelector<HTMLElement>(".st-header-label");
  if (!label) throw new Error(`Header label not found: ${accessor}`);
  return label;
}

function bodyTexts(host: HTMLElement, accessor: string): string[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>(`.st-cell[data-accessor="${accessor}"]`),
  )
    .sort((a, b) => {
      const topA = parseFloat(a.style.top || "0");
      const topB = parseFloat(b.style.top || "0");
      if (topA !== topB) return topA - topB;
      return (
        Number(a.getAttribute("data-row-index") ?? 0) -
        Number(b.getAttribute("data-row-index") ?? 0)
      );
    })
    .map((el) => (el.textContent ?? "").trim());
}

function pressKey(target: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

describe("SimpleTable (React adapter) — keyboard sorting on unsorted headers", () => {
  it("makes unsorted sortable headers focusable and sorts on Enter", async () => {
    const onSortChange = vi.fn();
    const host = mount(
      createElement(SimpleTable, {
        columns,
        rows,
        getRowId: (p: { row: unknown }) => String((p.row as { id?: number })?.id),
        height: "250px",
        theme: "light",
        animations: { enabled: false },
        onSortChange,
      }),
    );

    await waitFor(() => bodyTexts(host, "name").length === 3);

    const nameCell = headerCell(host, "name");
    const nameLabel = headerLabel(host, "name");
    expect(nameCell.getAttribute("aria-sort")).toBe("none");
    expect(nameLabel.getAttribute("role")).toBe("button");
    expect(nameLabel.getAttribute("tabindex")).toBe("0");
    expect(nameLabel.getAttribute("aria-label")).toBe("Sort Name ascending");

    expect(headerLabel(host, "age").getAttribute("role")).toBe("button");
    expect(headerLabel(host, "id").getAttribute("role")).toBeNull();
    expect(headerLabel(host, "id").getAttribute("tabindex")).toBeNull();

    const event = pressKey(nameLabel, "Enter");
    expect(event.defaultPrevented).toBe(true);

    await waitFor(() => bodyTexts(host, "name")[0] === "Alice");
    expect(bodyTexts(host, "name")).toEqual(["Alice", "Bob", "Charlie"]);
    expect(onSortChange).toHaveBeenCalledWith(
      expect.objectContaining({
        direction: "asc",
        key: expect.objectContaining({ accessor: "name" }),
      }),
    );

    // Once the column is active, its sort icon becomes the single keyboard
    // control and the label no longer duplicates that tab stop.
    await waitFor(
      () =>
        headerCell(host, "name").querySelector(
          '.st-icon-container[aria-label="Sort Name descending"]',
        ) !== null,
    );
    expect(headerLabel(host, "name").getAttribute("role")).toBeNull();
    expect(headerLabel(host, "name").getAttribute("tabindex")).toBeNull();
    expect(headerLabel(host, "name").getAttribute("aria-label")).toBeNull();
  });

  it("sorts on Space and updates the keyboard control as sortable changes live", async () => {
    const onSortChange = vi.fn();

    function Harness() {
      const [ageSortable, setAgeSortable] = useState(false);
      return createElement(
        "div",
        null,
        createElement(
          "button",
          {
            type: "button",
            "data-toggle-sortable": "true",
            onClick: () => setAgeSortable(true),
          },
          "enable age sorting",
        ),
        createElement(SimpleTable, {
          columns: [
            { accessor: "name", label: "Name", width: 140, type: "string", sortable: true },
            {
              accessor: "age",
              label: "Age",
              width: 100,
              type: "number",
              sortable: ageSortable,
            },
          ],
          rows,
          getRowId: (p: { row: unknown }) => String((p.row as { id?: number })?.id),
          height: "250px",
          theme: "light",
          animations: { enabled: false },
          onSortChange,
        }),
      );
    }

    const host = mount(createElement(Harness));
    await waitFor(() => bodyTexts(host, "name").length === 3);

    const ageCell = headerCell(host, "age");
    expect(ageCell.getAttribute("aria-sort")).toBeNull();
    expect(headerLabel(host, "age").getAttribute("role")).toBeNull();

    host.querySelector<HTMLButtonElement>("[data-toggle-sortable]")!.click();
    await waitFor(() => headerLabel(host, "age").getAttribute("role") === "button");
    expect(headerLabel(host, "age").getAttribute("aria-label")).toBe("Sort Age ascending");

    const event = pressKey(headerLabel(host, "age"), " ");
    expect(event.defaultPrevented).toBe(true);

    await waitFor(() => bodyTexts(host, "name")[0] === "Bob");
    expect(bodyTexts(host, "name")).toEqual(["Bob", "Charlie", "Alice"]);
    expect(bodyTexts(host, "age")).toEqual(["20", "30", "40"]);
    expect(onSortChange).toHaveBeenCalledWith(
      expect.objectContaining({
        direction: "asc",
        key: expect.objectContaining({ accessor: "age" }),
      }),
    );
    await waitFor(() => headerLabel(host, "age").getAttribute("role") === null);
    expect(
      headerCell(host, "age").querySelector(
        '.st-icon-container[aria-label="Sort Age descending"]',
      ),
    ).not.toBeNull();
  });

  it("leaves custom headers to own their keyboard control", async () => {
    function CustomHeader(_props: HeaderRendererProps) {
      return createElement("span", { className: "custom-header" }, "Custom");
    }

    const host = mount(
      createElement(SimpleTable, {
        columns: [
          {
            accessor: "name",
            label: "Name",
            width: 140,
            type: "string",
            sortable: true,
            headerRenderer: CustomHeader,
          },
        ],
        rows,
        getRowId: (p: { row: unknown }) => String((p.row as { id?: number })?.id),
        height: "250px",
        theme: "light",
        animations: { enabled: false },
      }),
    );

    await waitFor(() => host.querySelector(".custom-header") !== null);
    const label = headerLabel(host, "name");
    expect(label.getAttribute("role")).toBeNull();
    expect(label.getAttribute("tabindex")).toBeNull();
  });
});