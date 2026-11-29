export const ARCHITECTURES = [
  {
    id: "centralized",
    label: "One plain database",
    detail: "Fast and simple—one boss holds the pen.",
  },
  {
    id: "distributed",
    label: "Backup servers (one boss)",
    detail: "Copies in several cities, still one company deciding.",
  },
  {
    id: "blockchain",
    label: "Shared blockchain ledger",
    detail: "Each member keeps a copy and verifies every handoff.",
  },
] as const;

export type ArchitectureId = (typeof ARCHITECTURES)[number]["id"];

export const SCENARIOS = {
  logistics: {
    title: "Job 1: Three rival companies, one gelato crate",
    brief:
      "Häagen-Dazs, FedEx, and Marriott pass one pistachio gelato crate from freezer to van to hotel. Each company needs to verify handoffs, and none of them will let a rival run the only official log.",
  },
  inventory: {
    title: "Job 2: Counting cone boxes in Häagen-Dazs’s own warehouse",
    brief:
      "Häagen-Dazs counts empty waffle-cone boxes on its own back shelves. Only Häagen-Dazs’s staff scan updates, FedEx and Marriott never touch these shelves, and forklift scans need to save right away.",
  },
} as const;

export type ScenarioId = keyof typeof SCENARIOS;

export type Fit = "fits" | "caveat" | "extra";

export type Assessment = {
  fit: Fit;
  fitLabel: string;
  summary: string;
  control: string;
  storage: string;
  propose: string;
  verify: string;
  authority: string;
  tradeoff: string;
};

const ASSESSMENTS: Record<ScenarioId, Record<ArchitectureId, Assessment>> = {
  logistics: {
    centralized: {
      fit: "caveat",
      fitLabel: "Only works if they hand one boss the pen",
      summary:
        "Fast and cheap, right up until the gelato melts and everyone realizes one operator owns the only official log.",
      control:
        "One company—or a vendor the three hire—runs the server and decides which custody lines stick.",
      storage:
        "The official log sits inside that single operator’s database; the others only get a login screen.",
      propose:
        "Any company can submit a handoff form, and the operator can delay it, edit it, or drop it.",
      verify:
        "Rivals can read whatever appears on screen, with no independent copy to block a quiet edit.",
      authority:
        "A handoff becomes official the instant that single database saves the row.",
      tradeoff:
        "Writes stay snappy and setup stays tiny, yet the core goal—nobody owning the sole log—fails.",
    },
    distributed: {
      fit: "caveat",
      fitLabel: "Backup machines, still one boss",
      summary:
        "Spreading servers across three cities survives power cuts, yet one organization still calls every shot.",
      control:
        "One of the companies, or a single cloud host, still owns the servers and the rulebook.",
      storage:
        "Replica servers mirror the primary machine controlled by that one operator.",
      propose:
        "Companies send updates in, and the controlling organization decides what the replicas copy.",
      verify:
        "Partners can read a replica, yet they have zero vote on which version wins a dispute.",
      authority:
        "A line becomes official when the controlling operator commits it and replicas sync up.",
      tradeoff:
        "Great uptime if one data center goes dark, while trust and governance stay parked in one pair of hands.",
    },
    blockchain: {
      fit: "fits",
      fitLabel: "Best fit — shared custody, zero lone boss",
      summary:
        "Every company keeps a matching gelato log, checks proposed handoffs, and blocks solo rewrites.",
      control:
        "Membership and acceptance rules are shared across the consortium. No single company runs the log alone.",
      storage:
        "Häagen-Dazs, FedEx, and Marriott each maintain a full independent copy.",
      propose:
        "Any member company can propose a signed custody handoff when the crate moves.",
      verify:
        "The other members check the signature and custody sequence against their own copy.",
      authority:
        "A handoff becomes official history once the shared consensus rule accepts it—invalid lines bounce.",
      tradeoff:
        "Slower writes and real governance overhead, paid in exchange for a log no rival can doctor alone.",
    },
  },
  inventory: {
    centralized: {
      fit: "fits",
      fitLabel: "Best fit — fast, simple, and Bob-proof",
      summary:
        "Häagen-Dazs already employs the crew counting its own shelves. One plain database nails the job.",
      control:
        "Häagen-Dazs runs its own database and sets its own internal permissions.",
      storage:
        "Cone-box counts live cleanly inside Häagen-Dazs’s private database.",
      propose:
        "Häagen-Dazs’s warehouse staff scan barcodes straight into the app.",
      verify:
        "Häagen-Dazs’s software checks permissions and stock math—FedEx and Marriott stay out of it.",
      authority:
        "Each scan is official the millisecond Häagen-Dazs’s database commits the write.",
      tradeoff:
        "Blazing speed and low cost, with zero outside committee needed because there is only one company involved.",
    },
    distributed: {
      fit: "caveat",
      fitLabel: "Fine for backups, still internal IT",
      summary:
        "Adding replica servers protects Häagen-Dazs if one machine dies—still one company, not a blockchain.",
      control:
        "Häagen-Dazs alone owns and administers every replica server.",
      storage:
        "Backup copies sit on extra Häagen-Dazs machines in case hardware fails.",
      propose:
        "Häagen-Dazs’s own forklift crew submits every shelf update.",
      verify:
        "Häagen-Dazs’s internal app validates writes; outside carriers never touch these counts.",
      authority:
        "Counts become official when Häagen-Dazs’s primary database commits and replicas catch up.",
      tradeoff:
        "Useful crash insurance for busy warehouses, at higher server cost—and still governed by one boss.",
    },
    blockchain: {
      fit: "extra",
      fitLabel: "Total overkill — put the marker down, Bob",
      summary:
        "Asking outside companies to validate Häagen-Dazs’s cardboard cone boxes adds every cost for zero benefit.",
      control:
        "Governance and rule changes would be shared with outsiders who don’t even use this warehouse.",
      storage:
        "Every network member would store a copy of Häagen-Dazs’s private shelf counts.",
      propose:
        "Simple barcode scans would turn into signed network proposals broadcast to outside nodes.",
      verify:
        "Outside organizations would spend compute checking boxes they never touch.",
      authority:
        "Every shelf count would wait on multi-party consensus before becoming official.",
      tradeoff:
        "Slower forklift scans, leaked internal stock numbers, and committee headaches solving a trust problem nobody had.",
    },
  },
};

export function assessChoice(scenario: ScenarioId, choice: ArchitectureId) {
  return ASSESSMENTS[scenario][choice];
}
