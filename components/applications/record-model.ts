import type { FaceMood, FaceVariant } from "@/components/ledger/face-types";

export const ORGS = [
  { id: "northline", person: "Alice", org: "Northline", variant: "short" },
  { id: "harbor", person: "Bob", org: "Harbor", variant: "mustache" },
  { id: "portside", person: "Emma", org: "Portside", variant: "spiky" },
] as const satisfies readonly {
  id: string;
  person: string;
  org: string;
  variant: FaceVariant;
}[];

export type OrgId = (typeof ORGS)[number]["id"];

export const RECORD_STEPS = [
  {
    id: "shared",
    label: "Shared copies",
    short: "Copies",
    detail: "The same line on every copy",
  },
  {
    id: "propose",
    label: "Northline proposes",
    short: "Propose",
    detail: "One company asks for a change",
  },
  {
    id: "verify",
    label: "The others verify",
    short: "Verify",
    detail: "Harbor and Portside check it",
  },
  {
    id: "accept",
    label: "Accepted history",
    short: "Accept",
    detail: "The line is on every copy",
  },
] as const;

export type RecordStep = (typeof RECORD_STEPS)[number]["id"];

export const HISTORY_LINE = "NL-418 loaded at Northline";
export const PROPOSAL_LINE = "Custody of NL-418 moves to Harbor";

export type LineTone = "history" | "proposal" | "accepted";

export function orgBeat(step: RecordStep, orgId: OrgId): string {
  if (step === "shared") return "Same line";
  if (step === "propose" && orgId === "northline") return "Proposing";
  if (step === "propose") return "Received";
  if (step === "verify" && orgId !== "northline") return "Checking";
  if (step === "verify") return "Waiting";
  return "Accepted";
}

const NOTES: Record<RecordStep, Record<OrgId, string>> = {
  shared: {
    northline: "Northline holds this line.",
    harbor: "Harbor holds the same line.",
    portside: "Portside holds the same line.",
  },
  propose: {
    northline: "Northline proposed the transfer. It is waiting on the others.",
    harbor: "Proposal received. Harbor has not accepted it.",
    portside: "Proposal received. Portside has not accepted it.",
  },
  verify: {
    northline: "Northline is waiting. Harbor and Portside are checking the proposal.",
    harbor: "Harbor checked it against this copy. The loaded line still matches.",
    portside: "Portside checked it against this copy. The loaded line still matches.",
  },
  accept: {
    northline: "Accepted shared history.",
    harbor: "Accepted shared history.",
    portside: "Accepted shared history.",
  },
};

const ANNOUNCEMENTS: Record<RecordStep, string> = {
  shared:
    "Northline, Harbor, and Portside each hold the same custody line for crate NL-418.",
  propose:
    "Northline proposed moving custody to Harbor. The proposal is on the other copies, and it is not shared history yet.",
  verify:
    "Harbor and Portside verified the proposal against their own copies. They decide whether it is accepted.",
  accept:
    "The transfer is accepted shared history on every copy. Northline could not make it official alone.",
};

export function copyLines(step: RecordStep): { text: string; tone: LineTone }[] {
  if (step === "shared") {
    return [{ text: HISTORY_LINE, tone: "history" }];
  }

  return [
    { text: HISTORY_LINE, tone: "history" },
    { text: PROPOSAL_LINE, tone: step === "accept" ? "accepted" : "proposal" },
  ];
}

export function copyNote(step: RecordStep, org: OrgId) {
  return NOTES[step][org];
}

export function copyMood(step: RecordStep): FaceMood {
  return step === "accept" ? "happy" : "neutral";
}

export function stepAnnouncement(step: RecordStep) {
  return ANNOUNCEMENTS[step];
}
