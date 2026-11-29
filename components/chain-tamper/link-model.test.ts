import { describe, expect, it } from "vitest";

import { CHAIN_BLOCKS, hashesFor, shortHash } from "./link-model";

describe("chain-tamper link model", () => {
  it("keeps three linked blocks of records", () => {
    expect(CHAIN_BLOCKS).toHaveLength(3);
    expect(CHAIN_BLOCKS[0]!.records[0]).toEqual({
      from: "Alice",
      to: "Bob",
      amount: 22,
    });
  });

  it("changes every hash after the first amount is edited", async () => {
    const clean = await hashesFor(22);
    const tampered = await hashesFor(23);

    expect(clean[0]).toHaveLength(64);
    expect(tampered[0]).not.toBe(clean[0]);
    expect(tampered[1]).not.toBe(clean[1]);
    expect(tampered[2]).not.toBe(clean[2]);
  });

  it("shortens hashes for the diagram labels", () => {
    expect(shortHash("")).toBe("…");
    expect(shortHash("short")).toBe("short");
    expect(shortHash("0123456789abcdef0123")).toBe("01234567…0123");
  });
});
