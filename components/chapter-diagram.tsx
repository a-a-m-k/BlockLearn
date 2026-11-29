"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";

import type { DiagramBlock, DiagramBlockType } from "@/components/diagram-block";
import { cn } from "@/lib/utils";

function DiagramLoading() {
  return (
    <div
      role="status"
      className={cn(
        "diagram-shell min-h-48 animate-pulse border border-muted-foreground/50 bg-muted/20 motion-reduce:animate-none",
      )}
    >
      <span className="sr-only">Loading interactive diagram</span>
    </div>
  );
}

const OweLedgerBlock = dynamic(
  () =>
    import("@/components/ledger/owe-ledger").then(
      (module) => module.OweLedgerBlock,
    ),
  { loading: DiagramLoading, ssr: true },
);

const DistributedLedgerBlock = dynamic(
  () =>
    import("@/components/ledger/distributed-ledger").then(
      (module) => module.DistributedLedgerBlock,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ArchitectureCompare = dynamic(
  () =>
    import("@/components/fundamentals/architecture-compare").then(
      (module) => module.ArchitectureCompare,
    ),
  { loading: DiagramLoading, ssr: true },
);

const NetworkPropagation = dynamic(
  () =>
    import("@/components/fundamentals/network-propagation").then(
      (module) => module.NetworkPropagation,
    ),
  { loading: DiagramLoading, ssr: true },
);

const NetworkTypes = dynamic(
  () =>
    import("@/components/fundamentals/network-types").then(
      (module) => module.NetworkTypes,
    ),
  { loading: DiagramLoading, ssr: true },
);

const HashChainBlock = dynamic(
  () =>
    import("@/components/hash-chain").then((module) => module.HashChainBlock),
  { loading: DiagramLoading, ssr: true },
);

const HashCheckBlock = dynamic(
  () =>
    import("@/components/hash-check").then((module) => module.HashCheckBlock),
  { loading: DiagramLoading, ssr: true },
);

const BlockAnatomy = dynamic(
  () => import("@/components/block-anatomy").then((module) => module.BlockAnatomy),
  { loading: DiagramLoading, ssr: true },
);

const ChainLink = dynamic(
  () => import("@/components/chain-tamper/link-explorer").then((module) => module.ChainLink),
  { loading: DiagramLoading, ssr: true },
);

const MerkleTree = dynamic(
  () => import("@/components/merkle-tree").then((module) => module.MerkleTree),
  { loading: DiagramLoading, ssr: true },
);

const TamperDetect = dynamic(
  () => import("@/components/chain-tamper").then((module) => module.TamperDetect),
  { loading: DiagramLoading, ssr: true },
);

const TransactionPath = dynamic(
  () =>
    import("@/components/transactions/path").then(
      (module) => module.TransactionPath,
    ),
  { loading: DiagramLoading, ssr: true },
);

const TransactionKinds = dynamic(
  () =>
    import("@/components/transactions/kinds").then(
      (module) => module.TransactionKinds,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ConflictTransactions = dynamic(
  () =>
    import("@/components/transactions/conflict").then(
      (module) => module.ConflictTransactions,
    ),
  { loading: DiagramLoading, ssr: true },
);

const StateRequests = dynamic(
  () =>
    import("@/components/transactions/state-requests").then(
      (module) => module.StateRequests,
    ),
  { loading: DiagramLoading, ssr: true },
);

const CreateTransactionBlock = dynamic(
  () =>
    import("@/components/create-transaction").then(
      (module) => module.CreateTransactionBlock,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ConsensusComparePanel = dynamic(
  () =>
    import("@/components/consensus-compare").then(
      (module) => module.ConsensusComparePanel,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SharedHistory = dynamic(
  () =>
    import("@/components/agreement/shared-history").then(
      (module) => module.SharedHistory,
    ),
  { loading: DiagramLoading, ssr: true },
);

const QuorumAgree = dynamic(
  () =>
    import("@/components/agreement/quorum-agree").then(
      (module) => module.QuorumAgree,
    ),
  { loading: DiagramLoading, ssr: true },
);

const CompetingHistories = dynamic(
  () =>
    import("@/components/agreement/competing-histories").then(
      (module) => module.CompetingHistories,
    ),
  { loading: DiagramLoading, ssr: true },
);

const GovernanceSplit = dynamic(
  () =>
    import("@/components/agreement/governance-split").then(
      (module) => module.GovernanceSplit,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractFlow = dynamic(
  () =>
    import("@/components/smart-contracts/flow").then(
      (module) => module.SmartContractFlow,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractIfThen = dynamic(
  () =>
    import("@/components/smart-contracts/if-then").then(
      (module) => module.SmartContractIfThen,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractState = dynamic(
  () =>
    import("@/components/smart-contracts/state").then(
      (module) => module.SmartContractState,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractVault = dynamic(
  () =>
    import("@/components/smart-contracts/vault").then(
      (module) => module.SmartContractVault,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractOracle = dynamic(
  () =>
    import("@/components/smart-contracts/oracle").then(
      (module) => module.SmartContractOracle,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractRisks = dynamic(
  () =>
    import("@/components/smart-contracts/risks").then(
      (module) => module.SmartContractRisks,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SmartContractRuleBuilder = dynamic(
  () =>
    import("@/components/smart-contracts/rule-builder").then(
      (module) => module.SmartContractRuleBuilder,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ApplicationLandscape = dynamic(
  () =>
    import("@/components/applications/landscape").then(
      (module) => module.ApplicationLandscape,
    ),
  { loading: DiagramLoading, ssr: true },
);

const SharedRecord = dynamic(
  () =>
    import("@/components/applications/shared-record").then(
      (module) => module.SharedRecord,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ApproachCompare = dynamic(
  () =>
    import("@/components/applications/approach-compare").then(
      (module) => module.ApproachCompare,
    ),
  { loading: DiagramLoading, ssr: true },
);

const ArchitectureChoice = dynamic(
  () =>
    import("@/components/applications/architecture-choice").then(
      (module) => module.ArchitectureChoice,
    ),
  { loading: DiagramLoading, ssr: true },
);

const CourseSynthesis = dynamic(
  () =>
    import("@/components/applications/synthesis").then(
      (module) => module.CourseSynthesis,
    ),
  { loading: DiagramLoading, ssr: true },
);

const DIAGRAM_RENDERERS: {
  [K in DiagramBlockType]: (
    block: Extract<DiagramBlock, { type: K }>,
  ) => ReactNode;
} = {
  "owe-ledger": (block) => <OweLedgerBlock block={block} />,
  "distributed-ledger": (block) => <DistributedLedgerBlock block={block} />,
  "architecture-compare": () => <ArchitectureCompare />,
  "network-propagation": () => <NetworkPropagation />,
  "network-types": () => <NetworkTypes />,
  "hash-chain": () => <HashChainBlock />,
  "hash-check": () => <HashCheckBlock />,
  "block-anatomy": () => <BlockAnatomy />,
  "chain-link": () => <ChainLink />,
  "merkle-tree": () => <MerkleTree />,
  "tamper-detect": () => <TamperDetect />,
  "transaction-path": () => <TransactionPath />,
  "transaction-kinds": (block) => <TransactionKinds block={block} />,
  "create-transaction": (block) => <CreateTransactionBlock block={block} />,
  "conflict-transactions": (block) => <ConflictTransactions block={block} />,
  "state-requests": (block) => <StateRequests block={block} />,
  "consensus-compare": (block) => <ConsensusComparePanel block={block} />,
  "shared-history": () => <SharedHistory />,
  "quorum-agree": () => <QuorumAgree />,
  "competing-histories": () => <CompetingHistories />,
  "governance-split": () => <GovernanceSplit />,
  "smart-contract-flow": () => <SmartContractFlow />,
  "smart-contract-if-then": () => <SmartContractIfThen />,
  "smart-contract-state": () => <SmartContractState />,
  "smart-contract-vault": () => <SmartContractVault />,
  "smart-contract-oracle": () => <SmartContractOracle />,
  "smart-contract-risks": () => <SmartContractRisks />,
  "smart-contract-builder": () => <SmartContractRuleBuilder />,
  "application-landscape": () => <ApplicationLandscape />,
  "shared-record": () => <SharedRecord />,
  "approach-compare": () => <ApproachCompare />,
  "architecture-choice": () => <ArchitectureChoice />,
  "course-synthesis": () => <CourseSynthesis />,
};

export function ChapterDiagram({ block }: { block: DiagramBlock }) {
  const render = DIAGRAM_RENDERERS[block.type] as (
    block: DiagramBlock,
  ) => ReactNode;
  return render(block);
}
