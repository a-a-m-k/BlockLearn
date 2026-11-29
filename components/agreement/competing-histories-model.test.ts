import { describe, expect, it } from "vitest";

import {
  CONFIRM_BLOCKS,
  MESSAGE_TRAVEL,
  PARTICIPANTS,
  PROPOSALS,
  SELECTED_HISTORY,
  TIMELINE,
  confirmationsAt,
  frameAt,
  messageArrival,
  phaseAt,
} from "./competing-histories-model";

describe("competing histories story", () => {
  it("assigns History A to Alice and Alex, and History B to Bob and Emma", () => {
    expect(PARTICIPANTS.filter((person) => person.history === "A").map((person) => person.name)).toEqual([
      "Alice",
      "Alex",
    ]);
    expect(PARTICIPANTS.filter((person) => person.history === "B").map((person) => person.name)).toEqual([
      "Bob",
      "Emma",
    ]);
    expect(PROPOSALS.A).toBe("Bob pays Emma $15");
    expect(PROPOSALS.B).toBe("Bob pays Alice $15");
    expect(SELECTED_HISTORY).toBe("A");
  });

  it("keeps each action window at the requested length", () => {
    expect(TIMELINE.shared.end - TIMELINE.shared.start).toBe(2000);
    expect(TIMELINE.split.end - TIMELINE.split.start).toBe(3000);
    expect(TIMELINE.messages.end - TIMELINE.messages.start).toBe(3000);
    expect(TIMELINE.resolve.end - TIMELINE.resolve.start).toBe(3000);
    expect(TIMELINE.confirm.end - TIMELINE.confirm.start).toBe(4000);
    expect(TIMELINE.split.start).toBeGreaterThan(TIMELINE.shared.end);
    expect(TIMELINE.messages.start).toBeGreaterThan(TIMELINE.split.end);
    expect(TIMELINE.resolve.start).toBeGreaterThan(TIMELINE.messages.end);
    expect(TIMELINE.confirm.start).toBeGreaterThan(TIMELINE.resolve.end);
  });

  it("holds the previous explanation through each pause", () => {
    expect(phaseAt(0)).toBe("shared");
    expect(phaseAt(TIMELINE.split.start - 1)).toBe("shared");
    expect(phaseAt(TIMELINE.split.start)).toBe("split");
    expect(phaseAt(TIMELINE.messages.start - 1)).toBe("split");
    expect(phaseAt(TIMELINE.messages.start)).toBe("messages");
    expect(phaseAt(TIMELINE.resolve.start)).toBe("resolve");
    expect(phaseAt(TIMELINE.confirm.start - 1)).toBe("resolve");
    expect(phaseAt(TIMELINE.total)).toBe("confirm");
  });

  it("counts confirmations only after the selected branch is extended", () => {
    expect(confirmationsAt(TIMELINE.resolve.end)).toBe(0);
    expect(frameAt(TIMELINE.confirm.start)).toEqual({
      phase: "confirm",
      confirmations: 1,
    });
    expect(confirmationsAt(TIMELINE.confirm.start + 1000)).toBe(2);
    expect(confirmationsAt(TIMELINE.confirm.start + 2000)).toBe(3);
    expect(confirmationsAt(TIMELINE.confirm.start + 3000)).toBe(4);
    expect(frameAt(TIMELINE.total).confirmations).toBe(CONFIRM_BLOCKS.length);
  });

  it("delivers every message inside the propagation window", () => {
    for (const travel of MESSAGE_TRAVEL) {
      const arrival = messageArrival(travel.name);
      expect(arrival).toBeGreaterThan(TIMELINE.messages.start);
      expect(arrival).toBeLessThanOrEqual(TIMELINE.messages.end);
    }
  });
});
