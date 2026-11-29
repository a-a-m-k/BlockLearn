export const PARTICIPANTS = ["Alice", "Bob", "Emma", "Alex"] as const;

export type ParticipantName = (typeof PARTICIPANTS)[number];

export type Vote = "approve" | "reject" | "abstain";

export type AgreementStatus = "pending" | "accepted" | "rejected";

/** This example accepts a proposal only when three of the four known copies approve. */
export const QUORUM = 3;

export type AgreementState = {
  votes: Partial<Record<ParticipantName, Vote>>;
};

export const INITIAL_AGREEMENT: AgreementState = {
  votes: {},
};

export type AgreementView = {
  status: AgreementStatus;
  approvals: number;
  rejections: number;
  undecided: number;
  summary: string;
};

export function withVote(
  state: AgreementState,
  name: ParticipantName,
  vote: Vote,
): AgreementState {
  return { votes: { ...state.votes, [name]: vote } };
}

/** Abstaining again clears that participant’s choice. It is not a rejection. */
export function withAbstain(
  state: AgreementState,
  name: ParticipantName,
): AgreementState {
  const votes = { ...state.votes };
  if (votes[name] === "abstain") delete votes[name];
  else votes[name] = "abstain";
  return { votes };
}

function abstained(state: AgreementState) {
  return PARTICIPANTS.filter((name) => state.votes[name] === "abstain");
}

export function agreementView(state: AgreementState): AgreementView {
  let approvals = 0;
  let rejections = 0;
  let undecided = 0;

  for (const name of PARTICIPANTS) {
    const vote = state.votes[name];
    if (vote === "approve") approvals += 1;
    else if (vote === "reject") rejections += 1;
    else if (vote !== "abstain") undecided += 1;
  }

  const possible = approvals + undecided;
  const status: AgreementStatus =
    approvals >= QUORUM
      ? "accepted"
      : possible < QUORUM
        ? "rejected"
        : "pending";

  const sittingOut = abstained(state);
  const offlineNote = sittingOut.length
    ? ` ${sittingOut.join(" and ")} abstained. That is not a no vote, and it still counts against this example’s threshold of ${QUORUM}.`
    : "";

  const summary =
    status === "accepted"
      ? `Accepted. ${approvals} of ${PARTICIPANTS.length} approved, which meets this example’s threshold of ${QUORUM}.${offlineNote}`
      : status === "rejected"
        ? `Rejected. At most ${possible} of ${PARTICIPANTS.length} can still approve, short of ${QUORUM}.${offlineNote}`
        : `Pending. ${approvals} of ${PARTICIPANTS.length} have approved, and ${undecided} ${undecided === 1 ? "check is" : "checks are"} still open. This example needs ${QUORUM}.${offlineNote}`;

  return { status, approvals, rejections, undecided, summary };
}

export function quorumStatusWord(view: AgreementView) {
  return view.status === "accepted"
    ? "Quorum reached. Accepted"
    : view.status === "rejected"
      ? "Quorum not reached"
      : "Pending";
}

/** Every status line that can appear under the quorum diagram. */
export function quorumStatusSamples() {
  const choices = [undefined, "approve", "reject", "abstain"] as const;
  const lines = new Set<string>();

  function walk(index: number, votes: Partial<Record<ParticipantName, Vote>>) {
    if (index === PARTICIPANTS.length) {
      const state = { votes };
      const view = agreementView(state);
      lines.add(`${quorumStatusWord(view)}. ${quorumExplanation(state, view)}`);
      return;
    }
    for (const choice of choices) {
      const next = { ...votes };
      if (choice) next[PARTICIPANTS[index]!] = choice;
      walk(index + 1, next);
    }
  }

  walk(0, {});
  return [...lines];
}

/** Narrative under the network. The status word stays in the summary. */
export function quorumExplanation(state: AgreementState, view: AgreementView) {
  if (view.status === "accepted") {
    return "The required threshold has been reached. The proposal is accepted in this example.";
  }
  if (view.status === "rejected") {
    return "There are no longer enough eligible participants to reach three approvals.";
  }
  if (view.rejections > 0 && view.approvals === 0) {
    return "One participant rejected the proposal. The remaining decisions determine whether the threshold can still be reached.";
  }
  if (view.rejections > 0) {
    return `${view.approvals} approved and ${view.rejections} rejected. The remaining decisions determine whether the threshold can still be reached.`;
  }
  const sittingOut = abstained(state);
  if (sittingOut.length > 0 && view.approvals === 0) {
    const who =
      sittingOut.length === 1
        ? "One participant abstained."
        : `${sittingOut.length} participants abstained.`;
    return `${who} Sitting this round out is not a no vote. The proposal can still be accepted if three participants approve.`;
  }
  if (view.approvals === 0) {
    return "Four participants have received a proposed update. Each independently checks it.";
  }
  const remaining = QUORUM - view.approvals;
  const approved =
    view.approvals === 1
      ? "One participant has"
      : view.approvals === 2
        ? "Two participants have"
        : `${view.approvals} participants have`;
  const needed =
    remaining === 1
      ? "One more approval is needed."
      : `${remaining} more approvals are needed.`;
  const away =
    sittingOut.length === 1
      ? " One participant abstained. That is not a no vote."
      : sittingOut.length > 1
        ? ` ${sittingOut.length} participants abstained. That is not a no vote.`
        : "";
  return `${approved} approved. ${needed}${away}`;
}
