export const ARCHITECTURES = [
  {
    id: "centralized",
    label: "Centralized database",
    detail: "One operator keeps the authoritative store.",
  },
  {
    id: "distributed",
    label: "Distributed system, one organization",
    detail: "Several copies. One organization still decides.",
  },
  {
    id: "blockchain",
    label: "Decentralized blockchain",
    detail: "Each participant keeps a copy and can verify updates.",
  },
] as const;

export type ArchitectureId = (typeof ARCHITECTURES)[number]["id"];

export const SCENARIOS = {
  logistics: {
    title: "Three logistics companies",
    brief:
      "Northline, Harbor, and Portside need one shipment history. Each company wants to verify updates. None of them wants another company to control the only authoritative database.",
  },
  inventory: {
    title: "One company’s warehouse",
    brief:
      "Northline tracks boxes inside its own warehouse. Only Northline’s staff update the counts. Harbor and Portside do not write this record, and Northline needs the count to update quickly.",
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
      fitLabel: "Only if they accept one operator",
      summary:
        "A single database is simple and fast. For this shipment record it places the authoritative history with one operator.",
      control:
        "One company, or a vendor the three appoint, operates the system and decides which lines are official.",
      storage:
        "The authoritative record sits in that operator’s database. The others may receive a login to read it.",
      propose:
        "A company can submit a custody line. The operator can refuse it, edit it, or save a different one.",
      verify:
        "The other companies can read what was stored. They do not hold an independent copy that can reject the operator’s version.",
      authority: "A line becomes official when the operator’s database saves it.",
      tradeoff:
        "Updates stay fast and the system stays small. The condition that no company controls the only authoritative history is unmet.",
    },
    distributed: {
      fit: "caveat",
      fitLabel: "Copies, and still one decider",
      summary:
        "Several machines can hold the shipment record. One organization still approves every change.",
      control:
        "One of the companies, or a host they share, administers the servers and the acceptance rule.",
      storage:
        "Replicas sit in more than one place. They follow the controlling organization’s copy.",
      propose:
        "A company can send an update into the system. The controlling organization decides whether the replicas take it.",
      verify:
        "The other companies can read a replica and notice a difference. They do not share the decision about which line counts.",
      authority:
        "An update becomes authoritative when the controlling organization commits it and the replicas catch up.",
      tradeoff:
        "Extra machines help when one server fails, and one operator can still order writes quickly. Governance stays with that operator.",
    },
    blockchain: {
      fit: "fits",
      fitLabel: "Fits this situation",
      summary:
        "Each company can check the shipment history, and none of them keeps the only authoritative copy.",
      control:
        "Membership and the acceptance rule belong to the participants together. No single company operates the record alone.",
      storage: "Northline, Harbor, and Portside each keep a copy.",
      propose: "Any member can propose a custody update.",
      verify:
        "The other members check the proposal against their copy and the shared rules.",
      authority:
        "The update becomes shared history when the acceptance rule is met. A proposal that fails the check stays off the record.",
      tradeoff:
        "The companies gain a history none of them can rewrite alone. They take on slower updates, a membership process, and more coordination than one database requires.",
    },
  },
  inventory: {
    centralized: {
      fit: "fits",
      fitLabel: "Fits this situation",
      summary:
        "Northline already trusts its own staff with the warehouse count. One database matches that job.",
      control: "Northline controls the system.",
      storage: "The count lives in Northline’s database.",
      propose: "Northline’s staff submit the updates.",
      verify:
        "Northline’s own application checks them. Harbor and Portside are not parties to this record.",
      authority: "A count becomes official when Northline’s database saves it.",
      tradeoff:
        "Writes stay fast and the system stays small. There is no shared membership to run, because one organization is the writer.",
    },
    distributed: {
      fit: "caveat",
      fitLabel: "Heavier than this count needs",
      summary:
        "Northline can keep replicas of its own database. That is still one operator, and it is more system than a single warehouse count requires.",
      control: "Northline controls every server.",
      storage: "Copies sit on more than one of Northline’s machines.",
      propose: "Northline’s staff submit the updates.",
      verify:
        "Northline’s system checks them. The other logistics companies are not verifiers of this count.",
      authority:
        "A count becomes official when Northline’s system commits it and the replicas match.",
      tradeoff:
        "Replicas help when a machine fails. They add operating cost, and they still leave the decision with Northline. A shared ledger would add participants who do not write this record.",
    },
    blockchain: {
      fit: "extra",
      fitLabel: "More machinery than this count needs",
      summary:
        "A blockchain asks independent parties to verify and govern a record that only Northline writes.",
      control:
        "Membership and acceptance would be shared, including with companies that do not run this warehouse.",
      storage: "Each participant would keep a copy of Northline’s internal counts.",
      propose:
        "Updates would enter as proposals on the shared system, in front of parties who do not stock the warehouse.",
      verify:
        "Other organizations would check lines that belong to Northline’s operation.",
      authority:
        "A count would become official only after the shared acceptance rule, which waits on participants who are not the warehouse.",
      tradeoff:
        "Shared governance, extra latency, and coordination cost arrive without a second organization that needs to check the history.",
    },
  },
};

export function assessChoice(scenario: ScenarioId, choice: ArchitectureId) {
  return ASSESSMENTS[scenario][choice];
}
