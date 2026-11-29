import type { PlaybackPhase } from "./playback";

export const STATE_ROWS = [
  { id: "pool-eth", label: "Pool ETH", before: "10", after: "10.1", delta: "+0.1" },
  {
    id: "pool-usdc",
    label: "Pool USDC",
    before: "22,000",
    after: "21,780",
    delta: "−220",
  },
  { id: "alice-eth", label: "Alice ETH", before: "1.2", after: "1.1", delta: "−0.1" },
  { id: "alice-usdc", label: "Alice USDC", before: "0", after: "220", delta: "+220" },
] as const;

export const STATE_CODE = ["if (ethIn >= 0.1) {", "  sendUSDC();", "}"];

export const STATE_STEPS = [
  { id: "submit", label: "Submit", detail: "Alice calls the swap with 0.1 ETH." },
  { id: "execute", label: "Execute", detail: "The contract exchanges ETH and USDC." },
  { id: "update", label: "Update", detail: "Stored balances now match the trade." },
] as const;

export function stateRevealed(phase: PlaybackPhase, step: number, reduced: boolean) {
  if (reduced) return true;
  return phase !== "idle" && (phase === "done" || step >= STATE_STEPS.length - 1);
}

export function stateStatus(phase: PlaybackPhase, step: number, reduced: boolean) {
  if (reduced) return "Animation is off. The after column is the updated state.";
  if (phase === "idle") return "Press Play to run a valid 0.1 ETH swap.";
  const item = STATE_STEPS[step] ?? STATE_STEPS[0];
  const word =
    phase === "playing" ? "Playing" : phase === "done" ? "Finished" : "Paused";
  return `${word}. ${item.label}. ${item.detail}`;
}
