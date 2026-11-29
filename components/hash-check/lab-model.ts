export const ORIGINAL = "Alice pays Bob $22";
export const HASH_MS = 700;

export type OutputView = "hash" | "details";

export const OUTPUT_TABS: { id: OutputView; label: string }[] = [
  { id: "hash", label: "Hash" },
  { id: "details", label: "Details" },
];

export function bitsChanged(before: string, after: string) {
  let changed = 0;
  const length = Math.min(before.length, after.length);
  for (let index = 0; index < length; index += 1) {
    const xor = Number.parseInt(before[index] ?? "0", 16) ^ Number.parseInt(after[index] ?? "0", 16);
    changed += (xor & 1) + ((xor >> 1) & 1) + ((xor >> 2) & 1) + ((xor >> 3) & 1);
  }
  return changed;
}

export function hexCharsChanged(before: string, after: string) {
  let changed = 0;
  const length = Math.min(before.length, after.length);
  for (let index = 0; index < length; index += 1) {
    if (before[index] !== after[index]) changed += 1;
  }
  return changed + Math.abs(before.length - after.length);
}

export function tweakOneCharacter(value: string) {
  const match = value.match(/^(.*?)(\d)(\D*)$/);
  if (!match) return `${value}!`;
  const digit = String((Number(match[2]) + 1) % 10);
  return `${match[1]}${digit}${match[3]}`;
}

export function money(value: string) {
  return value.match(/\$[\d,.]+/)?.[0];
}

export function clip(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "empty";
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 11)}…`;
}

/** Short labels under the two fingerprints: the amount, or the edited slice. */
export function pairLabels(before: string, after: string): [string, string] {
  if (before === after) {
    const label = money(before) ?? clip(before);
    return [label, label];
  }
  const leftMoney = money(before);
  const rightMoney = money(after);
  if (leftMoney && rightMoney && leftMoney !== rightMoney) return [leftMoney, rightMoney];

  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let endBefore = before.length;
  let endAfter = after.length;
  while (endBefore > start && endAfter > start && before[endBefore - 1] === after[endAfter - 1]) {
    endBefore -= 1;
    endAfter -= 1;
  }
  const left = before.slice(Math.max(0, start - 1), endBefore + 1);
  const right = after.slice(Math.max(0, start - 1), endAfter + 1);
  return [clip(left), clip(right)];
}

export type LabState = {
  text: string;
  setText: (value: string | ((prev: string) => string)) => void;
  originalHash: string;
  currentHash: string;
  hashing: boolean;
  ready: boolean;
  matches: boolean;
  flipped: number;
  percent: number;
  charsChanged: number;
  charPercent: number;
  beforeLabel: string;
  afterLabel: string;
};
