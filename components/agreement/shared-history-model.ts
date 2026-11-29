export const PARTICIPANTS = ["Alice", "Bob", "Emma", "Alex"] as const;

export type ParticipantName = (typeof PARTICIPANTS)[number];

/** Illustrative proposer. Other networks choose a proposer differently. */
export const PROPOSER: ParticipantName = "Alice";

/** Bob creates the record. He is the sender, not the proposer. */
export const PROPOSAL_TEXT = "Bob pays Emma $15";

const CHECK_ORDER: readonly ParticipantName[] = ["Alice", "Bob", "Emma", "Alex"];

export type NodeStatus = "waiting" | "checking" | "approved" | "rejected";

export type ProposalPhase = "proposed" | "checking" | "accepted";

export const STATUS_LABEL: Record<NodeStatus, string> = {
  waiting: "Waiting",
  checking: "Checking",
  approved: "Approved",
  rejected: "Rejected",
};

export type SharedHistoryState = {
  proposer: ParticipantName | null;
  proposal: ProposalPhase;
  status: Record<ParticipantName, NodeStatus>;
};

export type SharedHistoryAction =
  | { type: "check"; name: ParticipantName }
  | { type: "finish"; name: ParticipantName; outcome: "approved" | "rejected" }
  | { type: "accept" };

const FIRST_CHECK_AT = 500;
const CHECK_GAP = 900;
const APPROVE_AFTER = 650;
const ACCEPT_GAP = 900;

export const ILLUSTRATION_NOTE =
  "Receiving a proposal is not the same as accepting it into shared history.";

export function createSharedHistoryState(): SharedHistoryState {
  return {
    proposer: PROPOSER,
    proposal: "proposed",
    status: {
      Alice: "waiting",
      Bob: "waiting",
      Emma: "waiting",
      Alex: "waiting",
    },
  };
}

export function proposalText() {
  return PROPOSAL_TEXT;
}

export function checksFinished(state: SharedHistoryState) {
  let count = 0;
  for (const name of PARTICIPANTS) {
    const status = state.status[name];
    if (status === "approved" || status === "rejected") count += 1;
  }
  return count;
}

/** Illustrative condition: every shown participant approved the check. */
export function illustrativeAcceptanceMet(state: SharedHistoryState) {
  return PARTICIPANTS.every((name) => state.status[name] === "approved");
}

function withStatus(
  state: SharedHistoryState,
  name: ParticipantName,
  status: NodeStatus,
): SharedHistoryState {
  if (state.status[name] === status) return state;
  return { ...state, status: { ...state.status, [name]: status } };
}

export function stepSharedHistory(
  state: SharedHistoryState,
  action: SharedHistoryAction,
): SharedHistoryState {
  switch (action.type) {
    case "check": {
      if (state.status[action.name] !== "waiting") return state;
      if (state.proposal !== "proposed" && state.proposal !== "checking") return state;
      const checking =
        state.proposal === "proposed" ? { ...state, proposal: "checking" as const } : state;
      return withStatus(checking, action.name, "checking");
    }
    case "finish":
      if (state.proposal !== "checking" || state.status[action.name] !== "checking") {
        return state;
      }
      return withStatus(state, action.name, action.outcome);
    case "accept":
      if (state.proposal !== "checking" || !illustrativeAcceptanceMet(state)) return state;
      return { ...state, proposal: "accepted" };
  }
}

export type SimulationBeat = {
  at: number;
  action: SharedHistoryAction;
};

export function simulationBeats(): SimulationBeat[] {
  const beats: SimulationBeat[] = [];

  CHECK_ORDER.forEach((name, index) => {
    const start = FIRST_CHECK_AT + index * CHECK_GAP;
    beats.push({ at: start, action: { type: "check", name } });
    beats.push({
      at: start + APPROVE_AFTER,
      action: { type: "finish", name, outcome: "approved" },
    });
  });

  const last = beats.at(-1);
  beats.push({ at: (last?.at ?? FIRST_CHECK_AT) + ACCEPT_GAP, action: { type: "accept" } });
  return beats;
}

export function playIllustration(state: SharedHistoryState = createSharedHistoryState()) {
  return simulationBeats().reduce(
    (current, beat) => stepSharedHistory(current, beat.action),
    state,
  );
}

export function phaseAnnouncement(state: SharedHistoryState) {
  if (state.proposal === "proposed") {
    return `${PROPOSER} proposes ${PROPOSAL_TEXT}. It is not shared history.`;
  }
  if (state.proposal === "checking") {
    if (illustrativeAcceptanceMet(state)) {
      return "Every check passed. The update is still not shared history.";
    }
    const rejected = PARTICIPANTS.filter((name) => state.status[name] === "rejected");
    if (rejected.length > 0) {
      return "A check was rejected, so the update stays out of shared history.";
    }
    return "Each copy checks the proposal. A check is not shared history.";
  }
  return `${PROPOSAL_TEXT} is now shared history.`;
}
