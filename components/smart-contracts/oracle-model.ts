import type { PlaybackPhase } from "./playback";

export const RAIN_THRESHOLD_MM = 10;

export const READINGS = [
  { id: "dry", mm: 4, label: "4 mm" },
  { id: "wet", mm: 18, label: "18 mm" },
] as const;

export type ReadingId = (typeof READINGS)[number]["id"];

export const ORACLE_STEPS = [
  { id: "data", label: "Weather", detail: "A station measures the week’s rain." },
  { id: "oracle", label: "Oracle", detail: "An oracle attests to that measurement." },
  { id: "tx", label: "Transaction", detail: "The attestation is submitted on-chain." },
  { id: "check", label: "Condition", detail: "The contract checks rain under 10 mm." },
  { id: "state", label: "State", detail: "Payout or no payout is written." },
] as const;

export function readingById(id: ReadingId) {
  return READINGS.find((item) => item.id === id) ?? READINGS[0];
}

export function insuranceResult(mm: number) {
  const pays = mm < RAIN_THRESHOLD_MM;
  return {
    pays,
    condition: pays ? `${mm} mm is under 10 mm` : `${mm} mm is not under 10 mm`,
    state: pays ? "500 USDC paid to the farmer" : "No payout",
  };
}

export function oracleStatus(
  phase: PlaybackPhase,
  step: number,
  mm: number,
  reduced: boolean,
) {
  const result = insuranceResult(mm);
  if (reduced) {
    return `Animation is off. ${result.condition}. ${result.state}.`;
  }
  if (phase === "idle") {
    return `Rainfall is ${mm} mm. Press Play to submit it through an oracle.`;
  }
  const item = ORACLE_STEPS[step] ?? ORACLE_STEPS[0];
  const word =
    phase === "playing" ? "Playing" : phase === "done" ? "Finished" : "Paused";
  const outcome = phase === "done" ? ` ${result.state}.` : "";
  return `${word}. ${item.label}. ${item.detail}${outcome}`;
}
