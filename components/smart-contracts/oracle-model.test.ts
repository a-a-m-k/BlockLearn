import { describe, expect, it } from "vitest";

import { insuranceResult, oracleStatus } from "./oracle-model";

describe("weather insurance oracle", () => {
  it("pays only when the submitted reading is under 10 mm", () => {
    expect(insuranceResult(4)).toMatchObject({
      pays: true,
      state: "500 USDC paid to the farmer",
    });
    expect(insuranceResult(18)).toMatchObject({
      pays: false,
      state: "No payout",
    });
  });

  it("names the reading before playback and the outcome when finished", () => {
    expect(oracleStatus("idle", 0, 4, false)).toMatch(/4 mm/);
    expect(oracleStatus("done", 4, 18, false)).toMatch(/No payout/);
    expect(oracleStatus("idle", 0, 4, true)).toMatch(/Animation is off/);
  });
});
