import { describe, expect, it } from "vitest";

import { isDiagramBlock } from "@/components/diagram-block";
import { STRUCTURAL_BLOCK_TYPES } from "@/lib/content/blocks";
import type { ContentBlock } from "@/lib/chapter-content";

describe("diagram-block registry", () => {
  it("treats structural types as non-diagrams", () => {
    for (const type of STRUCTURAL_BLOCK_TYPES) {
      const block = { type } as ContentBlock;
      expect(isDiagramBlock(block)).toBe(false);
    }
  });

  it("treats interactive types as diagrams", () => {
    expect(isDiagramBlock({ type: "architecture-compare" })).toBe(true);
    expect(isDiagramBlock({ type: "hash-check" })).toBe(true);
    expect(isDiagramBlock({ type: "competing-histories" })).toBe(true);
    expect(
      isDiagramBlock({
        type: "owe-ledger",
        entries: [{ from: "Alice", to: "Bob", amount: "22" }],
      }),
    ).toBe(true);
  });
});
