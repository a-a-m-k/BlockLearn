import { describe, expect, it } from "vitest";

import {
  FLOW_STEPS,
  flowFill,
  flowNodeState,
  flowStatus,
} from "./flow-model";

describe("contract execution flow", () => {
  it("keeps signing, execution, and inclusion apart", () => {
    expect(FLOW_STEPS.map((step) => step.band)).toEqual([
      "submission",
      "submission",
      "execution",
      "execution",
      "inclusion",
    ]);
    expect(FLOW_STEPS[1]?.detail).toMatch(/has not run/);
    expect(FLOW_STEPS[3]?.detail).toMatch(/pass or fail/);
    expect(FLOW_STEPS[4]?.detail).toMatch(/filled or not/);
  });

  it("fills the path as the step advances", () => {
    expect(flowFill(0, false)).toBe(0);
    expect(flowFill(2, false)).toBe(0.5);
    expect(flowFill(4, false)).toBe(1);
    expect(flowFill(0, true)).toBe(1);
  });

  it("marks the active stage and shows the whole path when motion is reduced", () => {
    expect(flowNodeState(0, 0, false)).toBe("current");
    expect(flowNodeState(2, 2, false)).toBe("current");
    expect(flowNodeState(1, 2, false)).toBe("reached");
    expect(flowNodeState(3, 2, false)).toBe("upcoming");
    expect(flowNodeState(4, 0, true)).toBe("reached");
    expect(flowStatus(1, false)).toMatch(/^Stage 2 of 5\. Sign and submit/);
    expect(flowStatus(0, true)).toMatch(/Every stage is shown/);
  });
});
