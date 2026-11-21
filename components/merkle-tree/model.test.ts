import { describe, expect, it } from "vitest";

import { merkleLevels } from "./model";

const LABELS = ["Alice pays Bob $22", "Emma pays Alex $5", "Bob pays Emma $8", "Alex pays Alice $10"];

describe("merkleLevels", () => {
  it("changes the root when one record changes", async () => {
    const before = await merkleLevels(LABELS);
    const after = await merkleLevels(LABELS.map((label, index) => (index === 0 ? "Alice pays Bob $23" : label)));
    expect(after.level0[0]).not.toBe(before.level0[0]);
    expect(after.level0[1]).toBe(before.level0[1]);
    expect(after.root).not.toBe(before.root);
    expect(after.root).toHaveLength(64);
  });
});
