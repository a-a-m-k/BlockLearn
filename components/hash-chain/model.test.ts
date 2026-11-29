import { describe, expect, it } from "vitest";

import { hashHex, serializeBlock } from "@/lib/fingerprint";

import {
  CHAIN,
  CURRENT_BLOCK,
  TRANSACTIONS,
  blockLabel,
  hashLines,
} from "./model";

describe("hash-chain model", () => {
  it("fingerprints the current block from its transactions", () => {
    expect(CURRENT_BLOCK.hash).toBe(
      hashHex(serializeBlock(CURRENT_BLOCK.number, TRANSACTIONS)),
    );
  });

  it("puts the live block first in the display chain", () => {
    expect(CHAIN[0]).toEqual({
      number: CURRENT_BLOCK.number,
      hash: CURRENT_BLOCK.hash,
      current: true,
    });
    expect(CHAIN.slice(1).every((block) => !block.current)).toBe(true);
  });

  it("splits hashes and labels for the diagram", () => {
    expect(hashLines("abcdefghijklmnop")).toEqual(["abcdefgh", "ijklmnop"]);
    expect(blockLabel(101)).toBe("#101");
    expect(blockLabel(7)).toBe("#007");
  });
});
