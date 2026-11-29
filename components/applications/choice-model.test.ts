import { describe, expect, it } from "vitest";

import { ARCHITECTURES, SCENARIOS, assessChoice, type ScenarioId } from "./choice-model";

const FACTS = [
  "control",
  "storage",
  "propose",
  "verify",
  "authority",
  "tradeoff",
] as const;

describe("architecture choice", () => {
  it("matches a shared shipment history with a blockchain", () => {
    const result = assessChoice("logistics", "blockchain");
    expect(result.fit).toBe("fits");
    expect(result.control).toMatch(/No single company/);
  });

  it("treats a single operator as a caveat when no company should own the history", () => {
    expect(assessChoice("logistics", "centralized").fit).toBe("caveat");
    expect(assessChoice("logistics", "distributed").fit).toBe("caveat");
    expect(assessChoice("logistics", "distributed").control).toMatch(/One of the companies/);
  });

  it("matches an internal warehouse count with the company’s own database", () => {
    expect(assessChoice("inventory", "centralized").fit).toBe("fits");
    expect(assessChoice("inventory", "blockchain").fit).toBe("extra");
    expect(assessChoice("inventory", "distributed").fit).toBe("caveat");
  });

  it("explains control, storage, proposals, verification, authority, and trade-offs for every pair", () => {
    for (const scenario of Object.keys(SCENARIOS) as ScenarioId[]) {
      for (const architecture of ARCHITECTURES) {
        const result = assessChoice(scenario, architecture.id);
        expect(result.fitLabel.length).toBeGreaterThan(8);
        expect(result.summary.length).toBeGreaterThan(20);
        for (const fact of FACTS) {
          expect(result[fact].length).toBeGreaterThan(20);
        }
      }
    }
  });
});
