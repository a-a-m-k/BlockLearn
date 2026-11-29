import { describe, expect, it } from "vitest";

import {
  ILLUSTRATION_NOTE,
  PARTICIPANTS,
  PROPOSAL_TEXT,
  PROPOSER,
  checksFinished,
  createSharedHistoryState,
  illustrativeAcceptanceMet,
  phaseAnnouncement,
  playIllustration,
  proposalText,
  simulationBeats,
  stepSharedHistory,
  type SharedHistoryAction,
  type SharedHistoryState,
} from "./shared-history-model";

function apply(actions: SharedHistoryAction[], state = createSharedHistoryState()) {
  return actions.reduce((current, action) => stepSharedHistory(current, action), state);
}

function until(
  predicate: (state: SharedHistoryState) => boolean,
): SharedHistoryState {
  let state = createSharedHistoryState();
  for (const beat of simulationBeats()) {
    state = stepSharedHistory(state, beat.action);
    if (predicate(state)) return state;
  }
  return state;
}

describe("shared history simulation", () => {
  it("starts with one proposal that is not shared history", () => {
    const state = createSharedHistoryState();

    expect(state.proposer).toBe(PROPOSER);
    expect(state.proposal).toBe("proposed");
    expect(proposalText()).toBe(PROPOSAL_TEXT);
    expect(checksFinished(state)).toBe(0);
    expect(illustrativeAcceptanceMet(state)).toBe(false);
    for (const name of PARTICIPANTS) {
      expect(state.status[name]).toBe("waiting");
    }
    expect(phaseAnnouncement(state)).toMatch(/not shared history/);
    expect(stepSharedHistory(state, { type: "accept" })).toBe(state);
  });

  it("keeps a finished check separate from acceptance", () => {
    const state = apply([
      { type: "check", name: "Emma" },
      { type: "finish", name: "Emma", outcome: "approved" },
    ]);

    expect(state.status.Emma).toBe("approved");
    expect(state.status.Alice).toBe("waiting");
    expect(state.proposal).toBe("checking");
    expect(checksFinished(state)).toBe(1);
    expect(illustrativeAcceptanceMet(state)).toBe(false);
    expect(stepSharedHistory(state, { type: "accept" })).toBe(state);
    expect(phaseAnnouncement(state)).toMatch(/not shared history/);
  });

  it("refuses acceptance when any check is rejected", () => {
    let state = createSharedHistoryState();
    for (const name of PARTICIPANTS) {
      state = stepSharedHistory(state, { type: "check", name });
      state = stepSharedHistory(state, {
        type: "finish",
        name,
        outcome: name === "Alex" ? "rejected" : "approved",
      });
    }

    expect(state.status.Alex).toBe("rejected");
    expect(checksFinished(state)).toBe(4);
    expect(illustrativeAcceptanceMet(state)).toBe(false);
    expect(stepSharedHistory(state, { type: "accept" })).toBe(state);
    expect(phaseAnnouncement(state)).toMatch(/stays out of shared history/);
  });

  it("shows every approval before the update becomes shared history", () => {
    const ready = until(
      (current) => illustrativeAcceptanceMet(current) && current.proposal !== "accepted",
    );

    expect(ready.proposal).toBe("checking");
    expect(phaseAnnouncement(ready)).toMatch(/still not shared history/);
  });

  it("accepts the update only after every shown participant approves", () => {
    const state = playIllustration();

    expect(state.proposal).toBe("accepted");
    expect(illustrativeAcceptanceMet(state)).toBe(true);
    expect(checksFinished(state)).toBe(PARTICIPANTS.length);
    for (const name of PARTICIPANTS) {
      expect(state.status[name]).toBe("approved");
    }
    expect(phaseAnnouncement(state)).toMatch(/now shared history/);
  });

  it("schedules a single increasing timeline", () => {
    const beats = simulationBeats();

    expect(beats[0]?.action.type).toBe("check");
    expect(beats.at(-1)?.action.type).toBe("accept");
    for (let index = 1; index < beats.length; index += 1) {
      expect(beats[index]!.at).toBeGreaterThan(beats[index - 1]!.at);
    }
  });

  it("keeps the picture note to one distinction", () => {
    expect(ILLUSTRATION_NOTE).toMatch(/not the same as accepting/i);
    expect(ILLUSTRATION_NOTE).not.toMatch(/quorum|vote/i);
    expect(playIllustration().proposal).toBe("accepted");
  });
});
