export const PARTICIPANTS = [
  { name: "Alice", history: "A" },
  { name: "Bob", history: "B" },
  { name: "Emma", history: "B" },
  { name: "Alex", history: "A" },
] as const;

export type ParticipantName = (typeof PARTICIPANTS)[number]["name"];
export type HistoryId = "A" | "B";

export const PROPOSALS = {
  A: "Bob pays Emma $15",
  B: "Bob pays Alice $15",
} as const;

/** This illustration extends History A. The measure (work, stake, or quorum) is protocol-specific. */
export const SELECTED_HISTORY: HistoryId = "A";

export const CONFIRM_BLOCKS = [101, 102, 103, 104] as const;

export const STORY = [
  {
    id: "shared",
    title: "Shared history",
    text: "Everyone agrees on the history up to Block 100.",
  },
  {
    id: "split",
    title: "Competing proposals",
    text: "History A is Bob pays Emma $15. History B is Bob pays Alice $15. Both claim to follow Block 100, and both spend the same $15.",
  },
  {
    id: "messages",
    title: "Different messages arrive",
    text: "Alice and Alex see History A. Bob and Emma see History B. Who sees a branch first is a separate fact from which branch the protocol will extend.",
  },
  {
    id: "resolve",
    title: "The rule picks one branch",
    text: "A fork-choice rule, fixed in advance, compares the two branches. In this picture it keeps History A, so the next block will be built on A. History B stops.",
  },
  {
    id: "confirm",
    title: "Confirmations",
    text: "Blocks 101 through 104 are built on History A. Each one confirms that choice. On some protocols, more of these blocks make the branch harder to replace. Finality is a separate guarantee.",
  },
] as const;

export type PhaseId = (typeof STORY)[number]["id"];

export const PROTOCOL_NOTE =
  "The rule kept History A. Bitcoin compares accumulated work. Ethereum follows the head with more attesting stake, and finalizes a checkpoint later. A quorum keeps the proposal that reaches its threshold.";

const SHARED_MS = 2000;
const SPLIT_MS = 3000;
const MESSAGES_MS = 3000;
const RESOLVE_MS = 3000;
const CONFIRM_MS = 4000;
const PAUSE_MS = 1000;
const CONFIRM_PAUSE_MS = 600;

function span(start: number, duration: number) {
  return { start, end: start + duration };
}

function buildTimeline() {
  let cursor = 0;
  const shared = span(cursor, SHARED_MS);
  cursor = shared.end + PAUSE_MS;
  const split = span(cursor, SPLIT_MS);
  cursor = split.end + PAUSE_MS;
  const messages = span(cursor, MESSAGES_MS);
  cursor = messages.end + PAUSE_MS;
  const resolve = span(cursor, RESOLVE_MS);
  cursor = resolve.end + CONFIRM_PAUSE_MS;
  const confirm = span(cursor, CONFIRM_MS);
  return { shared, split, messages, resolve, confirm, total: confirm.end };
}

export const TIMELINE = buildTimeline();

export const CONFIRM_STEP_MS =
  (TIMELINE.confirm.end - TIMELINE.confirm.start) / CONFIRM_BLOCKS.length;

/** Travel windows are offsets from the start of message propagation. */
export const MESSAGE_TRAVEL = [
  { name: "Alice", delay: 0, duration: 1200 },
  { name: "Bob", delay: 400, duration: 1300 },
  { name: "Alex", delay: 700, duration: 1200 },
  { name: "Emma", delay: 1050, duration: 1300 },
] as const;

export type StoryFrame = {
  phase: PhaseId;
  confirmations: number;
};

export function unit(ms: number) {
  return ms / TIMELINE.total;
}

export function phaseAt(elapsedMs: number): PhaseId {
  const ms = clampMs(elapsedMs);
  if (ms < TIMELINE.split.start) return "shared";
  if (ms < TIMELINE.messages.start) return "split";
  if (ms < TIMELINE.resolve.start) return "messages";
  if (ms < TIMELINE.confirm.start) return "resolve";
  return "confirm";
}

export function confirmationsAt(elapsedMs: number) {
  const ms = clampMs(elapsedMs);
  if (ms < TIMELINE.confirm.start) return 0;
  const index = Math.floor((ms - TIMELINE.confirm.start) / CONFIRM_STEP_MS);
  return Math.min(CONFIRM_BLOCKS.length, index + 1);
}

export function frameAt(elapsedMs: number): StoryFrame {
  return {
    phase: phaseAt(elapsedMs),
    confirmations: confirmationsAt(elapsedMs),
  };
}

export function storyCopy(phase: PhaseId) {
  return STORY.find((item) => item.id === phase) ?? STORY[0];
}

export function messageArrival(name: ParticipantName) {
  const travel = MESSAGE_TRAVEL.find((item) => item.name === name);
  if (!travel) return TIMELINE.messages.end;
  return TIMELINE.messages.start + travel.delay + travel.duration;
}

function clampMs(elapsedMs: number) {
  if (elapsedMs <= 0) return 0;
  if (elapsedMs >= TIMELINE.total) return TIMELINE.total;
  return elapsedMs;
}
