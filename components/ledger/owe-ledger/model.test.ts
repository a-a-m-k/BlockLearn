import { describe, expect, it } from "vitest";

import { KEEPER_NAME, getNets, uniquePeople } from "./model";

describe("owe-ledger model", () => {
  const entries = [
    { from: "Alice", to: "Bob", amount: 22 },
    { from: "Bob", to: "Emma", amount: 2 },
    { from: "Emma", to: "Alice", amount: 5 },
  ];

  it("lists unique people in first-seen order", () => {
    expect(uniquePeople(entries)).toEqual(["Alice", "Bob", "Emma"]);
    expect(uniquePeople([{ from: "Bob", to: "Bob" }])).toEqual(["Bob"]);
  });

  it("nets amounts so the keeper can settle", () => {
    expect(getNets(entries)).toEqual({
      Alice: -17,
      Bob: 20,
      Emma: -3,
    });
  });

  it("names the notebook keeper", () => {
    expect(KEEPER_NAME).toBe("Bob");
  });
});
