export const FLOW_STEPS = [
  {
    id: "create",
    label: "Draft swap",
    band: "submission",
    detail: "Alice drafts a swap: 0.1 ETH → USDC at the contract’s address.",
  },
  {
    id: "submit",
    label: "Sign and submit",
    band: "submission",
    detail: "Her wallet signs and broadcasts the call—the contract still has not run.",
  },
  {
    id: "invoke",
    label: "Load code",
    band: "execution",
    detail: "A proposer includes the call, and nodes load the contract’s deployed code.",
  },
  {
    id: "evaluate",
    label: "Check rule",
    band: "execution",
    detail: "Nodes test ethIn >= 0.1—the condition can pass or fail regardless of her signature.",
  },
  {
    id: "record",
    label: "Seal in block",
    band: "inclusion",
    detail: "Consensus seals the result into the block, filled or not—and the fee is paid.",
  },
] as const;

export type FlowStepId = (typeof FLOW_STEPS)[number]["id"];
export type FlowBand = (typeof FLOW_STEPS)[number]["band"];

export const FLOW_BANDS = [
  { id: "submission", label: "Submission", span: 2 },
  { id: "execution", label: "Execution", span: 2 },
  { id: "inclusion", label: "Inclusion", span: 1 },
] as const;

export type FlowNodeState = "upcoming" | "reached" | "current";

export function flowNodeState(
  index: number,
  step: number,
  reduced: boolean,
): FlowNodeState {
  if (reduced) return "reached";
  if (index < step) return "reached";
  if (index === step) return "current";
  return "upcoming";
}

/** 0 at the first stage, 1 once the path has reached the last stage. */
export function flowFill(step: number, reduced: boolean) {
  if (reduced) return 1;
  const last = FLOW_STEPS.length - 1;
  if (last <= 0) return 1;
  return step / last;
}

export function flowStatus(step: number, reduced: boolean) {
  const item = FLOW_STEPS[step] ?? FLOW_STEPS[0];
  if (reduced) return "Every stage is shown at once.";
  if (!item) return "Follow the swap from the signed request to the recorded outcome.";
  return `Stage ${step + 1} of ${FLOW_STEPS.length}. ${item.label}. ${item.detail}`;
}
