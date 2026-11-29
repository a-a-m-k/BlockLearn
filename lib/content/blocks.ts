export type ConsensusCompareMethod = {
  title: string;
  subtitle: string;
  text: string;
  items: string[];
  minersTitle?: string;
  miners?: {
    name: string;
    trying: string;
    hash: string;
    status: string;
    solved: boolean;
  }[];
  result: {
    headline: string;
    text: string;
    waitingText?: string;
    rewardLabel?: string;
    reward?: string;
  };
  validatorsTitle?: string;
  validators?: {
    name: string;
    stake: number;
    winner: boolean;
  }[];
  callout?: { title: string; text: string };
  footer?: {
    attemptsLabel: string;
    attempts: number;
    verifying: string;
    status: string;
  };
};

export type ContentIconName =
  | "file-code"
  | "vault"
  | "satellite"
  | "shield-alert"
  | "bot"
  | "graduation-cap"
  | "smartphone"
  | "coins"
  | "hourglass"
  | "cloud-rain"
  | "hand-coins"
  | "bug"
  | "users"
  | "key"
  | "pen-line"
  | "wallet"
  | "circle-dollar-sign"
  | "lock-open"
  | "sprout"
  | "cloud-sun"
  | "arrow-left-right";

/** Non-diagram content shapes. Diagram types are every other `ContentBlock["type"]`. */
export type StructuralBlockType =
  | "paragraph"
  | "list"
  | "icon-scene"
  | "figure"
  | "callout"
  | "steps"
  | "disclosure"
  | "section";

export const STRUCTURAL_BLOCK_TYPES = [
  "paragraph",
  "list",
  "icon-scene",
  "figure",
  "callout",
  "steps",
  "disclosure",
  "section",
] as const satisfies readonly StructuralBlockType[];

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: { label: string; text: string }[] }
  | {
      type: "icon-scene";
      label: string;
      items: { icon: ContentIconName; label: string; detail?: string }[];
    }
  | {
      type: "figure";
      src: string;
      alt: string;
      width: number;
      height: number;
    }
  | { type: "callout"; title: string; text: string; tone?: "brand" | "notice" }
  | {
      type: "steps";
      title: string;
      items: {
        title: string;
        text: string;
        icon: "shield-check" | "user" | "network";
      }[];
    }
  | {
      type: "owe-ledger";
      entries: { from: string; to: string; amount: string }[];
    }
  | {
      type: "distributed-ledger";
      entries: { from: string; to: string; amount: string }[];
    }
  | { type: "architecture-compare" }
  | { type: "network-propagation" }
  | { type: "network-types" }
  | { type: "hash-chain" }
  | { type: "hash-check" }
  | { type: "block-anatomy" }
  | { type: "chain-link" }
  | { type: "merkle-tree" }
  | { type: "tamper-detect" }
  | {
      type: "disclosure";
      summary: string;
      text: string;
    }
  | { type: "transaction-path" }
  | {
      type: "transaction-kinds";
      kinds: {
        id: string;
        label: string;
        before: { label: string; value: string; delta?: string }[];
        after: { label: string; value: string; delta?: string }[];
        lines: { label: string; value: string }[];
      }[];
    }
  | {
      type: "create-transaction";
      asset: string;
      action: string;
      from: string;
      to: string;
      signature: string;
      steps: { title: string; short: string; text: string }[];
    }
  | {
      type: "conflict-transactions";
      balanceLabel: string;
      balance: string;
      balanceValue: number;
      attempts: {
        id: string;
        from: string;
        to: string;
        amount: string;
        amountValue: number;
      }[];
      note: string;
    }
  | {
      type: "state-requests";
      items: {
        id: string;
        label: string;
        effect: string;
        signer: string;
        field: string;
        before: string;
        after: string;
        check: string;
        note?: string;
      }[];
    }
  | { type: "smart-contract-flow" }
  | { type: "smart-contract-if-then" }
  | { type: "smart-contract-state" }
  | { type: "smart-contract-vault" }
  | { type: "smart-contract-oracle" }
  | { type: "smart-contract-risks" }
  | { type: "smart-contract-builder" }
  | { type: "application-landscape" }
  | { type: "shared-record" }
  | { type: "approach-compare" }
  | { type: "architecture-choice" }
  | { type: "course-synthesis" }
  | {
      type: "section";
      title?: string;
      /** Small label above the title, such as "01 — The problem". */
      eyebrow?: string;
      /** Concise replacement for leading paragraphs on small screens. */
      mobileDescription?: string;
      /** Card shown beside the section title and body. */
      aside?: { title: string; text: string };
      blocks: ContentBlock[];
    }
  | {
      type: "consensus-compare";
      title: string;
      text: string;
      proofOfWork: ConsensusCompareMethod;
      proofOfStake: ConsensusCompareMethod;
    }
  | { type: "shared-history" }
  | { type: "quorum-agree" }
  | { type: "competing-histories" }
  | { type: "governance-split" };
