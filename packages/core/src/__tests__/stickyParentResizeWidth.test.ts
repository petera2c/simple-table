import { afterEach, describe, expect, it } from "vitest";
import { updateColumnWidthsInDOM } from "../utils/resizeUtils/domUpdates";
import type ColumnDef from "../types/ColumnDef";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("updateColumnWidthsInDOM — sticky parent sections", () => {
  it("resizes pinned sticky parent sections with the header and body during a live width update", () => {
    const root = document.createElement("div");
    root.className = "simple-table-root";

    const leftHeader = document.createElement("div");
    leftHeader.className = "st-header-pinned-left";
    leftHeader.style.width = "200px";

    const leftBody = document.createElement("div");
    leftBody.className = "st-body-pinned-left";
    leftBody.style.width = "200px";

    const leftSticky = document.createElement("div");
    leftSticky.className = "st-sticky-section-left";
    leftSticky.style.width = "200px";

    const rightHeader = document.createElement("div");
    rightHeader.className = "st-header-pinned-right";
    rightHeader.style.width = "120px";

    const rightBody = document.createElement("div");
    rightBody.className = "st-body-pinned-right";
    rightBody.style.width = "120px";

    const rightSticky = document.createElement("div");
    rightSticky.className = "st-sticky-section-right";
    rightSticky.style.width = "120px";

    const container = document.createElement("div");
    container.className = "st-body-container";

    root.append(leftHeader, leftBody, leftSticky, rightHeader, rightBody, rightSticky, container);
    document.body.appendChild(root);

    const headers: ColumnDef[] = [
      { accessor: "name", label: "Name", width: 260, pinned: "left" },
      { accessor: "amount", label: "Amount", width: 140 },
      { accessor: "status", label: "Status", width: 160, pinned: "right" },
    ];

    updateColumnWidthsInDOM(headers, undefined, undefined, root);

    expect(leftSticky.style.width).toBe(leftBody.style.width);
    expect(rightSticky.style.width).toBe(rightBody.style.width);
    expect(leftSticky.style.width).not.toBe("200px");
    expect(rightSticky.style.width).not.toBe("120px");
  });
});
