import { describe, expect, it } from "vitest";
import { ScrollManager } from "../managers/ScrollManager";

describe("onLoadMore", () => {
  it("fires once while the user stays near the bottom", () => {
    const calls = { n: 0 };
    const manager = new ScrollManager({
      onLoadMore: () => {
        calls.n += 1;
      },
      infiniteScrollThreshold: 200,
    });

    manager.handleScroll(500, 0, 300, 800);
    manager.handleScroll(510, 0, 300, 800);
    manager.handleScroll(520, 0, 300, 800);

    expect(calls.n).toBe(1);
    manager.destroy();
  });
});
