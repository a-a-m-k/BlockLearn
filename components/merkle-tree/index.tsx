"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  ChevronDownIcon,
  FingerprintIcon,
  FlaskConicalIcon,
  GitForkIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";

import { AmountBroadcast } from "@/components/amount-broadcast";
import { StableHeight } from "@/components/fundamentals/shell";
import { LedgerPersonFace, FACE_CHROME_CLASS, FACE_INSET_CLASS } from "@/components/ledger/person-face";
import type { FaceVariant } from "@/components/ledger/face-types";
import { cn } from "@/lib/utils";

import { merkleLevels } from "./model";

const WHAT_HAPPENS_SAMPLES = [
  "Change the amount. The leaf, its parent, and the Merkle root will change. The other branch stays the same.",
  "The transaction hash changes, which updates its parent hash and the Merkle root. The other branch stays the same.",
].map((text) => (
  <p key={text} className="caption text-pretty">
    {text}
  </p>
));

type Tx = {
  from: string;
  to: string;
  amount: number;
  variant: FaceVariant;
};

const ORIGINAL_AMOUNT = 22;
const PRESET_AMOUNT = 23;

const INITIAL: Tx[] = [
  { from: "Alice", to: "Bob", amount: ORIGINAL_AMOUNT, variant: "short" },
  { from: "Emma", to: "Alex", amount: 5, variant: "mustache" },
  { from: "Bob", to: "Emma", amount: 8, variant: "beard" },
  { from: "Alex", to: "Alice", amount: 10, variant: "spiky" },
];

function record(tx: Tx) {
  return `${tx.from} pays ${tx.to} $${tx.amount}`;
}

function short(hash: string) {
  return hash ? `${hash.slice(0, 6)}…` : "…";
}

export function MerkleTree() {
  const amountId = useId();
  const [txs, setTxs] = useState(INITIAL);
  const [tree, setTree] = useState<Awaited<ReturnType<typeof merkleLevels>> | null>(null);
  const dirty = txs[0]?.amount !== ORIGINAL_AMOUNT;

  useEffect(() => {
    let cancelled = false;
    void merkleLevels(txs.map(record)).then((next) => {
      if (!cancelled) setTree(next);
    });
    return () => {
      cancelled = true;
    };
  }, [txs]);

  function setAmount(amount: number) {
    setTxs((current) => current.map((tx, index) => (index === 0 ? { ...tx, amount } : tx)));
  }

  const leaves = tree?.level0 ?? ["", "", "", ""];
  const parents = tree?.level1 ?? ["", ""];
  const root = tree?.root ?? "";

  return (
    <figure
      className="merkle-explorer @container/explorer flex flex-col gap-3"
      aria-label="Merkle tree of four transactions."
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 text-foreground sm:gap-4 sm:p-5">
        <div className="flex items-center gap-2 sm:gap-3">
          <GitForkIcon className="size-icon shrink-0 text-brand" aria-hidden />
          <div className="min-w-0">
            <h3 className="text-body font-semibold text-balance">Merkle tree explorer</h3>
            <p className="caption text-pretty text-muted-foreground">
              See how four transactions are combined into a single root hash.
            </p>
          </div>
        </div>
        <div className="grid items-start gap-3 @min-[48rem]/explorer:grid-cols-[minmax(0,1fr)_15rem] @min-[48rem]/explorer:gap-5">
          <Diagram
            root={short(root)}
            parents={[short(parents[0] ?? ""), short(parents[1] ?? "")]}
            leaves={leaves.map(short)}
            txs={txs}
            highlightLeft={dirty}
          />
          <Explainer icon={ZapIcon} title="How it works" render={() => <HowItWorks />} />
        </div>
      </div>

      <div className="grid items-start gap-3 @min-[48rem]/explorer:grid-cols-[minmax(0,1fr)_18rem]">
        <div
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 text-foreground sm:p-4"
          aria-labelledby={`${amountId}-title`}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <FlaskConicalIcon className="size-icon shrink-0 text-brand" aria-hidden />
            <div className="min-w-0">
              <h3 id={`${amountId}-title`} className="text-body font-semibold text-balance">
                Try it: change a transaction
              </h3>
              <p className="caption text-pretty text-muted-foreground">
                Change one amount and see how the hashes change.
              </p>
            </div>
          </div>
          <AmountBroadcast
            layout="panel"
            subject="Alice pays Bob"
            leading={<Face name="Alice" variant="short" />}
            value={txs[0]?.amount ?? ORIGINAL_AMOUNT}
            original={ORIGINAL_AMOUNT}
            preset={PRESET_AMOUNT}
            onChange={setAmount}
          />
        </div>
        <Explainer icon={FingerprintIcon} title="What happens?" render={() => <WhatHappens dirty={dirty} />} />
      </div>
    </figure>
  );
}

function Explainer({
  icon: Icon,
  title,
  render,
}: {
  icon: LucideIcon;
  title: string;
  render: () => ReactNode;
}) {
  return (
    <div className="min-w-0">
      <details className="group/explain rounded-xl bg-muted/60 @min-[48rem]/explorer:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-2 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset [&::-webkit-details-marker]:hidden [&::marker]:content-none">
          <Icon className="size-icon-sm shrink-0 text-brand" aria-hidden />
          <span className="text-chrome font-semibold">{title}</span>
          <ChevronDownIcon
            aria-hidden
            className="ms-auto size-icon-sm shrink-0 text-muted-foreground transition-transform duration-200 -rotate-90 group-open/explain:rotate-0 motion-reduce:transition-none"
          />
        </summary>
        <div className="px-3 pb-3">{render()}</div>
      </details>
      <aside className="hidden rounded-xl bg-muted/60 p-3 @min-[48rem]/explorer:block sm:p-4">
        <p className="mb-2 flex items-center gap-2 text-chrome font-semibold text-foreground">
          <Icon className="size-icon-sm text-brand" aria-hidden />
          {title}
        </p>
        {render()}
      </aside>
    </div>
  );
}

function HowItWorks() {
  return (
    <ol className="flex flex-col gap-2 caption text-pretty text-muted-foreground">
      <li className="flex gap-2">
        <Step n={1} /> Hash each transaction.
      </li>
      <li className="flex gap-2">
        <Step n={2} /> Combine pairs of hashes and hash them again.
      </li>
      <li className="flex gap-2">
        <Step n={3} /> Repeat until you get one hash — the Merkle root.
      </li>
    </ol>
  );
}

function WhatHappens({ dirty }: { dirty: boolean }) {
  return (
    <StableHeight samples={WHAT_HAPPENS_SAMPLES}>
      <p role="status" className="caption text-pretty text-muted-foreground">
        {dirty
          ? "The transaction hash changes, which updates its parent hash and the Merkle root. The other branch stays the same."
          : "Change the amount. The leaf, its parent, and the Merkle root will change. The other branch stays the same."}
      </p>
    </StableHeight>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand caption font-semibold text-brand-foreground">
      {n}
    </span>
  );
}

function Face({ name, variant, className }: { name: string; variant: FaceVariant; className?: string }) {
  return (
    <span className={cn(FACE_CHROME_CLASS, "size-8", className)} aria-hidden>
      <LedgerPersonFace variant={variant} mood="neutral" className={FACE_INSET_CLASS} />
      <span className="sr-only">{name}</span>
    </span>
  );
}

function HashNode({ label, title, alert }: { label: string; title?: string; alert?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-max max-w-full items-center gap-1 rounded-full border bg-background px-1.5 py-0.5 text-[0.6875rem] leading-tight whitespace-nowrap shadow-sm",
        "@[40rem]/tree:gap-2 @[40rem]/tree:px-3 @[40rem]/tree:py-1.5 @[40rem]/tree:text-[0.875em]",
        alert ? "border-destructive text-destructive" : "border-border text-foreground",
      )}
    >
      <FingerprintIcon className={cn("size-3 shrink-0 @[40rem]/tree:size-4", alert ? "text-destructive" : "text-muted-foreground")} aria-hidden />
      <span>
        {title ? <span className="font-semibold">{title} </span> : null}
        <span className="font-mono">{label}</span>
      </span>
    </div>
  );
}

function Fork({ leftAlert, rightAlert }: { leftAlert?: boolean; rightAlert?: boolean }) {
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-4 w-full @[40rem]/tree:h-6" aria-hidden>
      <path
        d="M50 0 C 50 14, 25 14, 25 28"
        fill="none"
        stroke={leftAlert ? "var(--destructive)" : "var(--border)"}
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M50 0 C 50 14, 75 14, 75 28"
        fill="none"
        stroke={rightAlert ? "var(--destructive)" : "var(--border)"}
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function TxTile({ tx, alert }: { tx: Tx; alert: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col items-center gap-0.5 rounded-xl border bg-background px-1 py-1 text-center caption",
        "@[40rem]/tree:flex-row @[40rem]/tree:items-center @[40rem]/tree:gap-2 @[40rem]/tree:px-2 @[40rem]/tree:py-1.5 @[40rem]/tree:text-start",
        alert ? "border-destructive" : "border-border",
      )}
    >
      <Face name={tx.from} variant={tx.variant} className="size-6 @[40rem]/tree:size-7" />
      <span className="min-w-0">
        <span className="block font-medium leading-tight text-pretty text-foreground">
          {tx.from} → {tx.to}
        </span>
        <span className={alert ? "font-semibold text-destructive" : "text-muted-foreground"}>${tx.amount}</span>
      </span>
    </div>
  );
}

function useScrollableRegion(ref: RefObject<HTMLDivElement | null>) {
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      setOverflows(element.scrollWidth - element.clientWidth > 1);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    const inner = element.firstElementChild;
    if (inner) observer.observe(inner);
    return () => observer.disconnect();
  }, [ref]);

  return overflows;
}

function Diagram({
  root,
  parents,
  leaves,
  txs,
  highlightLeft,
}: {
  root: string;
  parents: [string, string];
  leaves: string[];
  txs: Tx[];
  highlightLeft: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const overflows = useScrollableRegion(scrollerRef);

  return (
    <div
      ref={scrollerRef}
      className="@container/tree min-w-0 overflow-x-auto overscroll-x-contain rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      tabIndex={overflows ? 0 : undefined}
      role={overflows ? "region" : undefined}
      aria-label={overflows ? "Merkle tree diagram. Scroll sideways to see all four transactions." : undefined}
    >
      <div className="flex w-full min-w-0 flex-col px-px @[40rem]/tree:min-w-[40rem]">
        <div className="flex justify-center">
          <HashNode label={root} title="Merkle root" alert={highlightLeft} />
        </div>
        <Fork leftAlert={highlightLeft} />
        <div className="grid grid-cols-2 gap-1.5 @[40rem]/tree:gap-3">
          {([0, 1] as const).map((branch) => (
            <div key={branch} className="flex min-w-0 flex-col items-center">
              <HashNode label={parents[branch] ?? ""} alert={highlightLeft && branch === 0} />
              <Fork leftAlert={highlightLeft && branch === 0} />
              <div className="grid w-full grid-cols-2 gap-1.5 @[40rem]/tree:gap-2">
                {[0, 1].map((offset) => {
                  const index = branch * 2 + offset;
                  const tx = txs[index];
                  if (!tx) return null;
                  return (
                    <div key={`${tx.from}-${tx.to}`} className="flex min-w-0 flex-col items-center gap-1.5">
                      <HashNode label={leaves[index] ?? ""} alert={highlightLeft && index === 0} />
                      <TxTile tx={tx} alert={highlightLeft && index === 0} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
