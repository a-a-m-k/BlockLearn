import { describe, expect, it } from "vitest";

import {
  ORGS,
  RECORD_STEPS,
  copyLines,
  copyNote,
  stepAnnouncement,
} from "./record-model";

describe("shared shipment record", () => {
  it("keeps a proposal off the accepted history until the others accept it", () => {
    expect(copyLines("shared")).toEqual([
      expect.objectContaining({ tone: "history" }),
    ]);
    expect(copyLines("propose").map((line) => line.tone)).toEqual([
      "history",
      "proposal",
    ]);
    expect(copyLines("verify").some((line) => line.tone === "accepted")).toBe(
      false,
    );
    expect(copyLines("accept").map((line) => line.tone)).toEqual([
      "history",
      "accepted",
    ]);
  });

  it("names who verifies and who cannot accept the line alone", () => {
    expect(copyNote("verify", "harbor")).toMatch(/Harbor/);
    expect(copyNote("verify", "portside")).toMatch(/Portside/);
    expect(stepAnnouncement("accept")).toMatch(/could not make it official alone/);
    expect(RECORD_STEPS.map((step) => step.id)).toEqual([
      "shared",
      "propose",
      "verify",
      "accept",
    ]);
    expect(ORGS).toHaveLength(3);
  });
});
