import { describe, expect, it } from "vitest";

import { spendConflict } from "./conflict-model";

describe("spendConflict", () => {
  it("accepts one payment and rejects the overlapping pair", () => {
    const result = spendConflict(42, [22, 22]);

    expect(result.oneFits).toBe(true);
    expect(result.bothFit).toBe(false);
    expect(result.total).toBe(44);
    expect(result.shortfall).toBe(2);
  });

  it("reports no shortfall when the pair fits", () => {
    expect(spendConflict(50, [22, 22]).shortfall).toBe(0);
  });
});
