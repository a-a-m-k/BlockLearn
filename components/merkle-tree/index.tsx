"use client";

import { useEffect, useId, useState } from "react";
import { FingerprintIcon, FlaskConicalIcon, GitForkIcon, RotateCcwIcon, ZapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LedgerPersonFace, FACE_CHROME_CLASS, FACE_INSET_CLASS } from "@/components/ledger/person-face";
import type { FaceVariant } from "@/components/ledger/face-types";
import { cn } from "@/lib/utils";

import { merkleLevels } from "./model";

type Tx = {
  from: string;
  to: string;
  amount: number;
  variant: FaceVariant;
};

const INITIAL: Tx[] = [
  { from: "Alice", to: "Bob", amount: 22, variant: "short" },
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
  const [draft, setDraft] = useState(String(INITIAL[0].amount));
  const [tree, setTree] = useState<Awaited<ReturnType<typeof merkleLevels>> | null>(null);
  const dirty = txs[0]?.amount !== INITIAL[0].amount;

  useEffect(() => {
    let cancelled = false;
    void merkleLevels(txs.map(record)).then((next) => {
      if (!cancelled) setTree(next);
    });
    return () => {
      cancelled = true;
    };
  }, [txs]);

  function apply() {
    const amount = Number(draft);
    if (!Number.isFinite(amount) || amount < 0) return;
    setTxs((current) => current.map((tx, index) => (index === 0 ? { ...tx, amount } : tx)));
  }

  function reset() {
    setTxs(INITIAL);
    setDraft(String(INITIAL[0].amount));
  }

  const leaves = tree?.level0 ?? ["", "", "", ""];
  const parents = tree?.level1 ?? ["", ""];
  const root = tree?.root ?? "";

  return (
    <figure className="flex flex-col gap-4" aria-label="Merkle tree of four transactions.">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="mb-6 flex items-start gap-3">
          <GitForkIcon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <div>
            <h3 className="text-body font-semibold">Merkle tree explorer</h3>
            <p className="caption text-muted-foreground">See how four transactions are combined into a single root hash.</p>
          </div>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0">
            <Tree
              root={short(root)}
              parents={[short(parents[0] ?? ""), short(parents[1] ?? "")]}
              leaves={leaves.map(short)}
              txs={txs}
              highlightLeft={dirty}
            />
          </div>
          <aside className="rounded-xl bg-muted/60 p-4">
            <p className="mb-3 flex items-center gap-2 text-body font-semibold">
              <ZapIcon className="size-4 text-brand" aria-hidden />
              How it works
            </p>
            <ol className="flex flex-col gap-3 caption text-muted-foreground">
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
          </aside>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form
          className="rounded-2xl border border-border bg-card p-4 sm:p-5"
          aria-labelledby={`${amountId}-title`}
          onSubmit={(event) => {
            event.preventDefault();
            apply();
          }}
        >
          <div className="mb-4 flex items-start gap-3">
            <FlaskConicalIcon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
            <div>
              <h3 id={`${amountId}-title`} className="text-body font-semibold">
                Try it: change a transaction
              </h3>
              <p className="caption text-muted-foreground">Edit a transaction and see how the hashes change.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 caption">
              <Face name="Alice" variant="short" />
              Alice → Bob
            </span>
            <label htmlFor={amountId} className="sr-only">
              Amount Alice pays Bob, in dollars
            </label>
            <span className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center caption text-muted-foreground" aria-hidden>
                $
              </span>
              <input
                id={amountId}
                inputMode="decimal"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="w-28 rounded-xl border border-border bg-background py-2 pr-3 pl-7 text-body"
              />
            </span>
            <Button type="submit">
              <span aria-hidden className="mr-1">
                ▷
              </span>
              Apply change
            </Button>
            <Button type="button" variant="outline" icon={RotateCcwIcon} onClick={reset}>
              Reset
            </Button>
          </div>
        </form>
        <aside className="rounded-2xl bg-muted/60 p-4 sm:p-5">
          <p className="mb-2 flex items-center gap-2 text-body font-semibold">
            <FingerprintIcon className="size-4 text-brand" aria-hidden />
            What happens?
          </p>
          <p className="caption text-muted-foreground">
            {dirty
              ? "The transaction hash changes, which updates its parent hash and the Merkle root. The other branch stays the same."
              : "Apply a new amount. The leaf, its parent, and the Merkle root will change. The other branch stays the same."}
          </p>
        </aside>
      </div>
    </figure>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand caption font-semibold text-brand-foreground">
      {n}
    </span>
  );
}

function Face({ name, variant }: { name: string; variant: FaceVariant }) {
  return (
    <span className={cn(FACE_CHROME_CLASS, "size-8")} aria-hidden>
      <LedgerPersonFace variant={variant} mood="neutral" className={FACE_INSET_CLASS} />
      <span className="sr-only">{name}</span>
    </span>
  );
}

function HashNode({ label, title, alert }: { label: string; title: string; alert?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 caption shadow-sm",
        alert ? "border-destructive text-destructive" : "border-border text-foreground",
      )}
    >
      <FingerprintIcon className={cn("size-4", alert ? "text-destructive" : "text-muted-foreground")} aria-hidden />
      <span>
        <span className="font-semibold">{title}</span>{" "}
        <span className="font-mono">{label}</span>
      </span>
    </div>
  );
}

function Fork({ leftAlert, rightAlert }: { leftAlert?: boolean; rightAlert?: boolean }) {
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-full" aria-hidden>
      <path
        d="M50 0 C 50 16, 25 16, 25 32"
        fill="none"
        stroke={leftAlert ? "var(--destructive)" : "var(--border)"}
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M50 0 C 50 16, 75 16, 75 32"
        fill="none"
        stroke={rightAlert ? "var(--destructive)" : "var(--border)"}
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Tree({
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
  return (
    <div className="flex flex-col">
      <div className="flex justify-center">
        <HashNode label={root} title="Merkle root" alert={highlightLeft} />
      </div>
      <Fork leftAlert={highlightLeft} />
      <div className="grid grid-cols-2">
        <div className="flex justify-center">
          <HashNode label={parents[0]} title="" alert={highlightLeft} />
        </div>
        <div className="flex justify-center">
          <HashNode label={parents[1]} title="" />
        </div>
      </div>
      <div className="grid grid-cols-2">
        <Fork leftAlert={highlightLeft} />
        <Fork />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {leaves.map((label, index) => (
          <div key={index} className="flex justify-center">
            <HashNode label={label} title="" alert={highlightLeft && index === 0} />
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {txs.map((tx, index) => (
          <div
            key={`${tx.from}-${tx.to}`}
            className={cn(
              "flex items-center gap-2 rounded-xl border bg-background px-2 py-2 caption",
              highlightLeft && index === 0 ? "border-destructive" : "border-border",
            )}
          >
            <Face name={tx.from} variant={tx.variant} />
            <span className="min-w-0">
              <span className="block truncate font-medium">
                {tx.from} → {tx.to}
              </span>
              <span className={highlightLeft && index === 0 ? "text-destructive" : "text-muted-foreground"}>
                ${tx.amount}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
