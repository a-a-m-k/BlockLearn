import type { FaceMood, FaceVariant } from "@/components/ledger/face-types";

export const ORGS = [
  { id: "northline", person: "Alice", org: "Häagen-Dazs", variant: "short" },
  { id: "harbor", person: "Bob", org: "FedEx", variant: "mustache" },
  { id: "portside", person: "Emma", org: "Marriott", variant: "spiky" },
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
    label: "Matching logs",
    short: "Matched",
    detail: "All three copies say Häagen-Dazs",
  },
  {
    id: "propose",
    label: "Häagen-Dazs hands off",
    short: "Hand off",
    detail: "Asks to pass crate to FedEx",
  },
  {
    id: "verify",
    label: "Rivals check it",
    short: "Check",
    detail: "FedEx & Marriott inspect",
  },
  {
    id: "accept",
    label: "Sealed on all three",
    short: "Sealed",
    detail: "Official custody history",
  },
] as const;

export type RecordStep = (typeof RECORD_STEPS)[number]["id"];

export const HISTORY_LINE = "Pistachio gelato packed at Häagen-Dazs (-18°C)";
export const PROPOSAL_LINE = "Custody moves to Bob’s van at FedEx";

export type LineTone = "history" | "proposal" | "accepted";

export function orgBeat(step: RecordStep, orgId: OrgId): string {
  if (step === "shared") return "Logs match";
  if (step === "propose" && orgId === "northline") return "Proposing";
  if (step === "propose") return "Heard rumor";
  if (step === "verify" && orgId !== "northline") return "Checking";
  if (step === "verify") return "Waiting";
  return "Sealed";
}

const NOTES: Record<RecordStep, Record<OrgId, string>> = {
  shared: {
    northline: "Häagen-Dazs’s log shows the packed gelato crate.",
    harbor: "FedEx’s log matches word for word.",
    portside: "Marriott’s log matches word for word.",
  },
  propose: {
    northline: "Häagen-Dazs proposed handing the crate to FedEx and waits.",
    harbor: "Handoff request arrived—FedEx hasn’t approved it yet.",
    portside: "Handoff request arrived—Marriott hasn’t approved it yet.",
  },
  verify: {
    northline: "Häagen-Dazs waits while FedEx and Marriott inspect the handoff.",
    harbor: "FedEx checked its copy: Häagen-Dazs really holds the crate right now.",
    portside: "Marriott checked its copy: the custody chain lines up cleanly.",
  },
  accept: {
    northline: "Sealed into shared custody history.",
    harbor: "Sealed into shared custody history.",
    portside: "Sealed into shared custody history.",
  },
};

const ANNOUNCEMENTS: Record<RecordStep, string> = {
  shared:
    "Häagen-Dazs, FedEx, and Marriott start with the exact same custody line for the pistachio gelato crate.",
  propose:
    "Häagen-Dazs proposes handing the crate to Bob’s van at FedEx—right now it is only a pending request, not official history.",
  verify:
    "FedEx and Marriott check that Häagen-Dazs actually holds the crate on their own copies before signing off.",
  accept:
    "All three logs seal the handoff as official custody history. Häagen-Dazs could not make it official alone.",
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
