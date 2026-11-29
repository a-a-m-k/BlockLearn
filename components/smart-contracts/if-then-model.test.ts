import { describe, expect, it } from "vitest";

import {
  SWAP_LINES,
  advanceSwapLine,
  beginSwapLines,
  evaluation,
  reducedSwap,
  requestSwap,
  swapLineAppearance,
} from "./if-then-model";

describe("if-then swap", () => {
  it("walks each line, then finishes on the last one", () => {
    expect(requestSwap("idle")).toEqual({ phase: "running", line: -1 });
    expect(requestSwap("running")).toBeNull();
    expect(beginSwapLines()).toEqual({ step: 0, phase: "running", line: 0 });

    const first = advanceSwapLine(0, SWAP_LINES.length);
    const second = advanceSwapLine(first.step, SWAP_LINES.length);
    const third = advanceSwapLine(second.step, SWAP_LINES.length);

    expect(first).toEqual({ step: 1, phase: "running", line: 1 });
    expect(second).toEqual({ step: 2, phase: "running", line: 2 });
    expect(third).toEqual({ step: 3, phase: "done" });
  });

  it("jumps to the last line when motion is reduced", () => {
    expect(reducedSwap(SWAP_LINES.length)).toEqual({ phase: "done", line: 2 });
  });

  it("highlights the current line while the rule is running", () => {
    expect(swapLineAppearance("idle", 0, -1)).toEqual({
      active: false,
      current: false,
    });
    expect(swapLineAppearance("running", 0, 0)).toEqual({
      active: true,
      current: true,
    });
    expect(swapLineAppearance("running", 1, 0)).toEqual({
      active: false,
      current: false,
    });
  });

  it("drops a pretzel at $2 and skips the action at $1.95", () => {
    expect(evaluation("full")).toMatchObject({
      passes: true,
      headline: "Condition met",
      state: "Pretzel dropped for Alice",
    });
    expect(evaluation("short")).toMatchObject({
      passes: false,
      headline: "Condition failed",
      action: "dropPretzel() skipped",
      fee: "The fee can still be paid.",
    });
  });
});
