export const SWAP_LINES = [
  { code: "if (paid >= 2) {", kind: "cond" as const },
  { code: "  dropPretzel();", kind: "action" as const },
  { code: "}", kind: "end" as const },
];

export const LINE_STEP_MS = 550;

export const AMOUNTS = [
  { id: "full", paid: "$2", actor: "Alice", hint: "full price", passes: true },
  { id: "short", paid: "$1.95", actor: "Bob", hint: "almost", passes: false },
] as const;

export type AmountId = (typeof AMOUNTS)[number]["id"];
export type IfThenPhase = "idle" | "running" | "done";

export function requestSwap(phase: IfThenPhase) {
  if (phase === "running") return null;
  return { phase: "running" as const, line: -1 };
}

export function beginSwapLines() {
  return { step: 0, phase: "running" as const, line: 0 };
}

export function reducedSwap(lineCount: number) {
  return { phase: "done" as const, line: lineCount - 1 };
}

export function advanceSwapLine(step: number, lineCount: number) {
  const next = step + 1;
  if (next >= lineCount) {
    return { step: next, phase: "done" as const };
  }
  return { step: next, phase: "running" as const, line: next };
}

export function swapLineAppearance(
  phase: IfThenPhase,
  index: number,
  line: number,
) {
  return {
    active: phase !== "idle" && index <= line,
    current: phase === "running" && index === line,
  };
}

export function amountById(id: AmountId) {
  return AMOUNTS.find((item) => item.id === id) ?? AMOUNTS[0];
}

export function evaluation(id: AmountId) {
  const amount = amountById(id);
  if (amount.passes) {
    return {
      passes: true,
      condition: "$2 meets paid >= 2",
      action: "dropPretzel() ran",
      state: "Pretzel dropped for Alice",
      headline: "Condition met",
      detail: "Alice’s $2 cleared the rule—the pretzel dropped.",
    };
  }
  return {
    passes: false,
    condition: "$1.95 is below $2",
    action: "dropPretzel() skipped",
    state: "Bob keeps his $1.95 — no pretzel",
    headline: "Condition failed",
    fee: "The fee can still be paid.",
    detail: "Bob’s $1.95 came up short—gate stayed shut.",
  };
}
