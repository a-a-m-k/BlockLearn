"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon, RefreshCwIcon, XIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { MiniFace } from "@/components/hash-chain/visuals";
import { faceFor } from "@/components/ledger/characters";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CHAIN_BLOCKS, hashesFor, shortHash, type RecordLine } from "./link-model";

const ORIGINAL_AMOUNT = 22;

const TONES = [
  {
    border: "border-brand/45",
    tab: "bg-brand/20",
    badge: "bg-brand text-brand-foreground",
    chip: "bg-brand/10 text-brand-text",
    ink: "text-brand",
  },
  {
    border: "border-[#146b45]/45 dark:border-success/50",
    tab: "bg-[#146b45]/15 dark:bg-success/20",
    badge: "bg-[#146b45] text-white dark:bg-success dark:text-[#062116]",
    chip: "bg-[#146b45]/10 text-[#146b45] dark:bg-success/15 dark:text-success",
    ink: "text-[#146b45] dark:text-success",
  },
  {
    border: "border-stake/55",
    tab: "bg-stake/20",
    badge: "bg-stake text-white dark:text-stake-foreground",
    chip: "bg-stake/15 text-stake",
    ink: "text-stake",
  },
] as const;

export function ChainLink() {
  const reduced = useReducedMotion() === true;
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState(String(ORIGINAL_AMOUNT));
  const [applied, setApplied] = useState(ORIGINAL_AMOUNT);
  const [original, setOriginal] = useState<readonly string[]>([]);
  const [current, setCurrent] = useState<readonly string[]>([]);
  const [brokenLinks, setBrokenLinks] = useState(0);
  const broken = applied !== ORIGINAL_AMOUNT;

  useEffect(() => {
    let cancelled = false;
    void hashesFor(ORIGINAL_AMOUNT).then((hashes) => {
      if (!cancelled) setOriginal(hashes);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void hashesFor(applied).then((hashes) => {
      if (!cancelled) setCurrent(hashes);
    });
    return () => {
      cancelled = true;
    };
  }, [applied]);

  useEffect(() => {
    if (!broken) {
      setBrokenLinks(0);
      return;
    }
    if (reduced) {
      setBrokenLinks(2);
      return;
    }
    setBrokenLinks(1);
    const timer = window.setTimeout(() => setBrokenLinks(2), 520);
    return () => window.clearTimeout(timer);
  }, [broken, reduced, applied]);

  const amount = Number(draft);
  const canApply = Number.isFinite(amount) && amount >= 0 && amount !== applied;
  const records = CHAIN_BLOCKS.map((block, index) =>
    index === 0
      ? block.records.map((record, recordIndex) =>
          recordIndex === 0 ? { ...record, amount: applied } : record,
        )
      : block.records,
  );
  const shownHash = (index: number) => (index === 0 ? current[index] : original[index]) ?? "";

  const note =
    open === null
      ? broken
        ? `Block 1 now hashes to ${shortHash(shownHash(0))}. Block 2 still stores ${shortHash(original[0] ?? "")}.`
        : "Each later block stores the previous block’s hash."
      : open === 0
        ? broken
          ? `Block 1’s hash changed to ${shortHash(shownHash(0))} because Alice’s amount changed.`
          : "Block 1 starts the chain. The next block stores this hash."
        : brokenLinks >= open
          ? `Block ${open + 1} still stores ${shortHash(original[open - 1] ?? "")}, which no longer matches.`
          : `Block ${open + 1} stores ${shortHash(original[open - 1] ?? "")}, the hash of the block before it.`;

  return (
    <figure
      className="flex flex-col gap-5"
      aria-label="Three linked blocks. Change an earlier record and compare hashes."
    >
      <div className="mx-auto flex w-full max-w-80 flex-col items-center gap-2">
        {records.map((blockRecords, index) => (
          <div key={index} className="flex w-full min-w-0 flex-col items-center">
            {index > 0 ? (
              <HashLink
                tone={TONES[index - 1]!}
                broken={brokenLinks >= index}
                reduced={reduced}
              />
            ) : null}
            <BlockPlate
              index={index}
              tone={TONES[index]!}
              records={blockRecords}
              hash={shownHash(index)}
              prevHash={index === 0 ? null : (original[index - 1] ?? "")}
              prevLive={index === 0 ? null : index === 1 ? (current[0] ?? "") : (original[index - 1] ?? "")}
              prevTone={index === 0 ? null : TONES[index - 1]!}
              invalid={index > 0 && brokenLinks >= index}
              open={open === index}
              onToggle={() => setOpen((value) => (value === index ? null : index))}
            />
          </div>
        ))}
      </div>

      <p className="text-center text-body text-muted-foreground wrap-anywhere">{note}</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <label className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 shadow-sm">
          <MiniFace variant={faceFor("Alice")} className="size-8" />
          <span className="text-body text-foreground">Alice pays Bob</span>
          <span className="flex items-center gap-0.5 rounded-lg border-2 border-brand bg-brand/10 px-2 py-1 text-brand-text">
            <span className="text-body font-semibold">$</span>
            <input
              aria-label="Earlier block amount"
              inputMode="numeric"
              className="w-12 bg-transparent text-center text-body font-semibold text-foreground outline-none"
              value={draft}
              onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, "").slice(0, 4))}
            />
          </span>
        </label>
        <Button type="button" size="sm" disabled={!canApply} onClick={() => setApplied(amount)}>
          Apply change
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          icon={RefreshCwIcon}
          onClick={() => {
            setDraft(String(ORIGINAL_AMOUNT));
            setApplied(ORIGINAL_AMOUNT);
            setOpen(null);
          }}
        >
          Reset
        </Button>
      </div>
      <p role="status" className="sr-only">
        {broken
          ? "The chain no longer matches."
          : "Each block stores a reference to the previous block’s hash. On this copy, the links match."}
      </p>
    </figure>
  );
}

function BlockPlate({
  index,
  tone,
  records,
  hash,
  prevHash,
  prevLive,
  prevTone,
  invalid,
  open,
  onToggle,
}: {
  index: number;
  tone: (typeof TONES)[number];
  records: RecordLine[];
  hash: string;
  prevHash: string | null;
  prevLive: string | null;
  prevTone: (typeof TONES)[number] | null;
  invalid: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const prevMismatch = invalid && prevHash !== null && prevLive !== null && prevHash !== prevLive;

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={cn(
        "relative flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-[1.75rem] border bg-background px-4 pt-4 pb-3 text-left shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        tone.border,
        open && "ring-2 ring-foreground/20",
      )}
    >
      <span aria-hidden className={cn("absolute top-0 left-8 h-3 w-20 rounded-b-xl", tone.tab)} />
      <span className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-full text-body font-semibold",
              tone.badge,
            )}
          >
            {index + 1}
          </span>
          <span className="text-body font-semibold text-foreground">Block</span>
        </span>
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full",
            invalid ? "bg-destructive text-destructive-foreground" : "bg-success/15 text-success",
          )}
        >
          {invalid ? <XIcon className="size-4" /> : <CheckIcon className="size-4" />}
        </span>
      </span>
      <span className="flex flex-col items-center gap-2 py-1">
        {records.map((record) => (
          <span key={`${record.from}-${record.to}`} className="flex items-center gap-2">
            <MiniFace variant={faceFor(record.from)} className="size-9" />
            <span className="flex w-14 flex-col items-center">
              <span className="text-body font-semibold tabular-nums text-foreground">${record.amount}</span>
              <svg viewBox="0 0 56 8" className={cn("block h-2 w-14", tone.ink)} aria-hidden>
                <line x1="2" y1="4" x2="44" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M40 1 52 4 40 7" fill="currentColor" />
              </svg>
            </span>
            <MiniFace variant={faceFor(record.to)} className="size-9" />
          </span>
        ))}
      </span>
      <HashField
        label="Previous hash"
        tone={prevTone ?? tone}
        invalid={invalid}
        plain={prevHash === null}
        title={prevMismatch ? `${prevHash} no longer matches ${prevLive}` : (prevHash ?? undefined)}
      >
        {prevHash === null ? (
          "None — this block starts the chain"
        ) : prevMismatch ? (
          <>
            <span className="line-through opacity-70">{shortHash(prevHash)}</span>{" "}
            <span>{shortHash(prevLive ?? "")}</span>
          </>
        ) : (
          shortHash(prevHash)
        )}
      </HashField>
      <HashField label="This hash" tone={tone} title={hash || undefined}>
        {shortHash(hash)}
      </HashField>
    </button>
  );
}

function HashField({
  label,
  tone,
  invalid = false,
  plain = false,
  title,
  children,
}: {
  label: string;
  tone: (typeof TONES)[number];
  invalid?: boolean;
  plain?: boolean;
  title?: string;
  children: ReactNode;
}) {
  return (
    <span className="flex w-full min-w-0 flex-col gap-1">
      <span className="text-center caption font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <motion.span
        initial={{ opacity: 0.35 }}
        animate={{ opacity: 1 }}
        title={title}
        className={cn(
          "w-full min-w-0 rounded-xl px-2.5 py-1.5 text-center caption leading-snug",
          plain ? "text-body text-muted-foreground" : "font-mono",
          invalid ? "bg-destructive/10 text-destructive" : plain ? "border border-dashed border-muted-foreground/40" : tone.chip,
        )}
      >
        {children}
      </motion.span>
    </span>
  );
}

function HashLink({
  tone,
  broken,
  reduced,
}: {
  tone: (typeof TONES)[number];
  broken: boolean;
  reduced: boolean;
}) {
  return (
    <div className="flex w-full flex-col items-center py-1" aria-hidden>
      <svg
        viewBox="0 0 24 24"
        className={cn("block size-5 shrink-0 rotate-90", broken ? "text-destructive" : tone.ink)}
      >
        <line x1="3" y1="12" x2="15" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13 7.5 20 12l-7 4.5" fill="currentColor" />
        {reduced || broken ? null : (
          <motion.circle
            cy="12"
            r="1.6"
            fill="currentColor"
            initial={{ cx: 4, opacity: 0 }}
            animate={{ cx: [4, 14], opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </svg>
    </div>
  );
}
