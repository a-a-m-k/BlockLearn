import type { PlaybackPhase } from "@/components/lab-controls";

export const STATE_ROWS = [
  { id: "stall-jars", label: "Stall jars", before: "18", after: "20", delta: "+2" },
  { id: "stall-cash", label: "Stall cash", before: "240", after: "228", delta: "−12" },
  { id: "alice-jars", label: "Alice jars", before: "6", after: "4", delta: "−2" },
  { id: "alice-cash", label: "Alice cash", before: "15", after: "27", delta: "+12" },
] as const;

export const STATE_CODE = ["if (jarsIn >= 2) {", "  payCash();", "}"];

export const STATE_STEPS = [
  { id: "submit", label: "Submit", detail: "Alice calls the trade with 2 jars." },
  { id: "execute", label: "Execute", detail: "The stall takes the jars and pays $12." },
  { id: "update", label: "Update", detail: "Stored balances now match the trade." },
] as const;

export function stateRevealed(phase: PlaybackPhase, step: number, reduced: boolean) {
  if (reduced) return true;
  return phase !== "idle" && (phase === "done" || step >= STATE_STEPS.length - 1);
}

export function stateStatus(phase: PlaybackPhase, step: number, reduced: boolean) {
  if (reduced) return "Animation is off. The after column is the updated state.";
  if (phase === "idle") return "Press Play to run a valid honey trade.";
  const item = STATE_STEPS[step] ?? STATE_STEPS[0];
  const word =
    phase === "playing" ? "Playing" : phase === "done" ? "Finished" : "Paused";
  return `${word}. ${item.label}. ${item.detail}`;
}
