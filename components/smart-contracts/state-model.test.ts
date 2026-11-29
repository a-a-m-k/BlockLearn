import { describe, expect, it } from "vitest";

import { STATE_CODE, STATE_ROWS, stateRevealed, stateStatus } from "./state-model";

describe("swap state", () => {
  it("keeps the code fixed and moves the balances", () => {
    expect(STATE_CODE[0]).toBe("if (ethIn >= 0.1) {");
    expect(STATE_ROWS.map((row) => [row.before, row.after])).toEqual([
      ["10", "10.1"],
      ["22,000", "21,780"],
      ["1.2", "1.1"],
      ["0", "220"],
    ]);
  });

  it("reveals the after column only once the exchange has run", () => {
    expect(stateRevealed("idle", 0, false)).toBe(false);
    expect(stateRevealed("playing", 1, false)).toBe(false);
    expect(stateRevealed("playing", 2, false)).toBe(true);
    expect(stateRevealed("done", 2, false)).toBe(true);
    expect(stateRevealed("idle", 0, true)).toBe(true);
    expect(stateStatus("playing", 0, false)).toMatch(/^Playing\. Submit/);
  });
});
