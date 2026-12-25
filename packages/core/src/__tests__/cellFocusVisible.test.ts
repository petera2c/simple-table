import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("cell focus visibility", () => {
  it("keeps a visible outline when a cell is focused from the keyboard", () => {
    const css = readFileSync(resolve(__dirname, "../styles/base.css"), "utf8");
    const block = css.match(/\.st-cell:focus-visible\s*\{[^}]+\}/g)?.at(-1);
    expect(block).toBeTruthy();
    expect(block).not.toMatch(/outline:\s*none/);
    expect(block).toMatch(/outline:\s*1px solid/);
  });
});
