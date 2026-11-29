export const FLOW_STEPS = [
  {
    id: "create",
    label: "Create",
    band: "submission",
    detail: "Alice writes a swap: 0.1 ETH to the contract.",
  },
  {
    id: "submit",
    label: "Sign and submit",
    band: "submission",
    detail: "She signs and sends it. The contract has not run.",
  },
  {
    id: "invoke",
    label: "Invoke",
    band: "execution",
    detail: "Execution loads the deployed code and calls it.",
  },
  {
    id: "evaluate",
    label: "Evaluate",
    band: "execution",
    detail: "The condition can pass or fail. Signing did not decide that.",
  },
  {
    id: "record",
    label: "Record",
    band: "inclusion",
    detail: "The protocol writes the outcome into a block, filled or not.",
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
