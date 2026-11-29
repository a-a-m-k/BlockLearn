import { describe, expect, it } from "vitest";

import {
  INITIAL_AGREEMENT,
  QUORUM,
  agreementView,
  quorumExplanation,
  withAbstain,
  withVote,
} from "./quorum-model";

describe("quorum agreement", () => {
  it("stays pending until three approvals are still possible and not yet reached", () => {
    const one = withVote(INITIAL_AGREEMENT, "Alice", "approve");
    const view = agreementView(one);

    expect(view.status).toBe("pending");
    expect(view.approvals).toBe(1);
    expect(view.undecided).toBe(3);
    expect(view.summary).toContain(`needs ${QUORUM}`);
  });

  it("accepts once three of the four approve", () => {
    const state = ["Alice", "Bob", "Emma"].reduce(
      (current, name) =>
        withVote(current, name as "Alice" | "Bob" | "Emma", "approve"),
      INITIAL_AGREEMENT,
    );

    expect(agreementView(state).status).toBe("accepted");
    expect(agreementView(state).summary).toMatch(/^Accepted/);
  });

  it("rejects when the remaining votes cannot reach the threshold", () => {
    const state = withVote(
      withVote(INITIAL_AGREEMENT, "Alice", "reject"),
      "Bob",
      "reject",
    );

    const view = agreementView(state);
    expect(view.status).toBe("rejected");
    expect(view.rejections).toBe(2);
    expect(view.summary).toMatch(/^Rejected/);
  });

  it("lets an abstention count against the threshold without counting as a rejection", () => {
    const aside = withAbstain(
      withVote(withVote(INITIAL_AGREEMENT, "Alice", "approve"), "Bob", "approve"),
      "Emma",
    );
    const waiting = agreementView(aside);

    expect(aside.votes.Emma).toBe("abstain");
    expect(waiting.rejections).toBe(0);
    expect(waiting.status).toBe("pending");

    const accepted = agreementView(withVote(aside, "Alex", "approve"));
    expect(accepted.status).toBe("accepted");
    expect(accepted.summary).toContain("Emma abstained");

    const rejected = agreementView(withVote(aside, "Alex", "reject"));
    expect(rejected.status).toBe("rejected");
    expect(rejected.rejections).toBe(1);
  });

  it("lets more than one participant abstain, and clears that choice when chosen again", () => {
    const approved = withVote(INITIAL_AGREEMENT, "Alex", "approve");
    const aside = withAbstain(approved, "Alex");
    expect(aside.votes.Alex).toBe("abstain");
    expect(withAbstain(aside, "Alex").votes.Alex).toBeUndefined();

    const two = withAbstain(withAbstain(INITIAL_AGREEMENT, "Emma"), "Bob");
    const view = agreementView(two);
    expect(view.rejections).toBe(0);
    expect(view.status).toBe("rejected");
    expect(view.summary).toContain("Bob and Emma abstained");
  });

  it("explains the threshold without treating offline as a rejection", () => {
    expect(quorumExplanation(INITIAL_AGREEMENT, agreementView(INITIAL_AGREEMENT))).toMatch(/received a proposed update/);
    const two = withVote(withVote(INITIAL_AGREEMENT, "Alice", "approve"), "Bob", "approve");
    expect(quorumExplanation(two, agreementView(two))).toMatch(/One more approval/);
    const accepted = withVote(two, "Emma", "approve");
    expect(quorumExplanation(accepted, agreementView(accepted))).toMatch(/accepted in this example/);
    const away = withAbstain(INITIAL_AGREEMENT, "Alex");
    expect(quorumExplanation(away, agreementView(away))).toMatch(/abstained/);
    expect(quorumExplanation(away, agreementView(away))).not.toMatch(/rejected/i);
  });

  it("replaces an abstention when that participant votes again", () => {
    const aside = withAbstain(INITIAL_AGREEMENT, "Bob");
    const next = withVote(aside, "Bob", "reject");
    expect(next.votes.Bob).toBe("reject");
    expect(agreementView(next).rejections).toBe(1);
  });
});
