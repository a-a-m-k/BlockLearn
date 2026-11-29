"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { AmountBroadcast } from "@/components/amount-broadcast";
import { MiniFace } from "@/components/hash-chain/visuals";
import { faceFor } from "@/components/ledger/characters";
import { cn } from "@/lib/utils";

import { CHAIN_BLOCKS, hashesFor, shortHash, type RecordLine } from "./link-model";

const ORIGINAL_AMOUNT = 22;
const PRESET_AMOUNT = 23;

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

  const records = CHAIN_BLOCKS.map((block, index) =>
    index === 0
      ? block.records.map((record, recordIndex) =>
          recordIndex === 0 ? { ...record, amount: applied } : record,
        )
      : block.records,
  );
  const shownHash = (index: number) => current[index] ?? "";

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
      className="@container/chain flex min-w-0 flex-col gap-2.5 sm:gap-4 @[60rem]/chain:gap-5"
      aria-label="Three linked blocks. Change an earlier record and compare hashes."
    >
      <div className="order-1 @[60rem]/chain:order-3">
        <AmountBroadcast
          layout="chain"
          subject="Alice pays Bob"
          leading={<MiniFace variant={faceFor("Alice")} className="size-7 @[60rem]/chain:size-8" />}
          value={applied}
          original={ORIGINAL_AMOUNT}
          preset={PRESET_AMOUNT}
          onChange={setApplied}
          onReset={() => setOpen(null)}
          align="center"
        />
      </div>

      <p className="order-2 text-center text-chrome text-muted-foreground wrap-anywhere @[60rem]/chain:text-body">
        {note}
      </p>

      <div
        role="region"
        aria-label="Blocks in reading order"
        className="order-3 flex w-full min-w-0 flex-col items-stretch gap-0.5 @[60rem]/chain:order-1 @[60rem]/chain:flex-row @[60rem]/chain:justify-center-safe @[60rem]/chain:gap-2 @[60rem]/chain:overflow-x-auto @[60rem]/chain:overscroll-x-contain @[60rem]/chain:pb-1"
      >
        {records.map((blockRecords, index) => (
          <Fragment key={index}>
            {index > 0 ? (
              <HashLink
                tone={TONES[index - 1]!}
                broken={brokenLinks >= index}
                reduced={reduced}
              />
            ) : null}
            <div className="flex w-full min-w-0 flex-col @[60rem]/chain:min-w-72 @[60rem]/chain:max-w-80 @[60rem]/chain:flex-1">
              <BlockPlate
                index={index}
                tone={TONES[index]!}
                records={blockRecords}
                hash={shownHash(index)}
                prevHash={index === 0 ? null : (original[index - 1] ?? "")}
                prevLive={index === 0 ? null : (current[index - 1] ?? "")}
                prevTone={index === 0 ? null : TONES[index - 1]!}
                invalid={index > 0 && brokenLinks >= index}
                open={open === index}
                onToggle={() => setOpen((value) => (value === index ? null : index))}
              />
            </div>
          </Fragment>
        ))}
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
  const amounts = records.map((record) => `$${record.amount}`).join(" · ");

  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`Block ${index + 1}, payments ${amounts}${invalid ? ", link broken" : ""}`}
      onClick={onToggle}
      className={cn(
        "relative flex h-full w-full min-w-0 flex-col gap-2 overflow-hidden rounded-2xl border bg-background p-2.5 text-left shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @[60rem]/chain:gap-3 @[60rem]/chain:rounded-[1.75rem] @[60rem]/chain:px-4 @[60rem]/chain:pt-4 @[60rem]/chain:pb-3",
        tone.border,
        open && "ring-2 ring-foreground/20",
      )}
    >
      <span
        aria-hidden
        className={cn("absolute top-0 left-6 h-2 w-14 rounded-b-lg @[60rem]/chain:left-8 @[60rem]/chain:h-3 @[60rem]/chain:w-20 @[60rem]/chain:rounded-b-xl", tone.tab)}
      />
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 @[60rem]/chain:gap-2">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full text-chrome font-semibold @[60rem]/chain:size-9 @[60rem]/chain:text-body",
              tone.badge,
            )}
          >
            {index + 1}
          </span>
            <span className="flex min-w-0 flex-col">
            <span className="text-chrome font-semibold text-foreground @[60rem]/chain:text-body">Block</span>
            {/* Collapsed mobile summary — faces stay behind expand to cut noise. */}
            <span
              className={cn(
                "caption tabular-nums text-muted-foreground @[60rem]/chain:hidden",
                open && "hidden",
              )}
            >
              {amounts}
            </span>
          </span>
        </span>
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full @[60rem]/chain:size-7",
            invalid ? "bg-destructive text-destructive-foreground" : "bg-success/15 text-success",
          )}
        >
          {invalid ? <XIcon className="size-3.5 @[60rem]/chain:size-4" /> : <CheckIcon className="size-3.5 @[60rem]/chain:size-4" />}
        </span>
      </span>
      <span className="flex min-w-0 w-full flex-col gap-2 @[60rem]/chain:gap-3">
        <span
          className={cn(
            "min-w-0 w-full flex-col items-center gap-2 py-1",
            open ? "flex" : "hidden",
            "@[60rem]/chain:flex",
          )}
        >
          {records.map((record) => (
            <span key={`${record.from}-${record.to}`} className="flex min-w-0 items-center gap-2">
              <MiniFace variant={faceFor(record.from)} className="size-8 shrink-0 @[60rem]/chain:size-9" />
              <span className="flex w-12 min-w-0 flex-col items-center @[60rem]/chain:w-14">
                <span className="caption font-semibold tabular-nums text-foreground @[60rem]/chain:text-body">
                  ${record.amount}
                </span>
                <svg viewBox="0 0 56 8" className={cn("block h-2 w-full", tone.ink)} aria-hidden>
                  <line x1="2" y1="4" x2="44" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M40 1 52 4 40 7" fill="currentColor" />
                </svg>
              </span>
              <MiniFace variant={faceFor(record.to)} className="size-8 shrink-0 @[60rem]/chain:size-9" />
            </span>
          ))}
        </span>
        <span className="grid min-w-0 w-full grid-cols-2 gap-1.5 @[60rem]/chain:flex @[60rem]/chain:flex-col @[60rem]/chain:gap-2">
          <HashField
            label="Previous hash"
            tone={prevTone ?? tone}
            invalid={invalid}
            plain={prevHash === null}
            title={prevMismatch ? `${prevHash} no longer matches ${prevLive}` : (prevHash ?? undefined)}
          >
            {prevHash === null ? (
              "None — starts the chain"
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
        </span>
      </span>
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
    <span className="flex min-w-0 w-full flex-col gap-0.5 @[60rem]/chain:gap-1">
      <span className="caption text-center font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <motion.span
        initial={{ opacity: 0.35 }}
        animate={{ opacity: 1 }}
        title={title}
        className={cn(
          "w-full min-w-0 rounded-lg px-2 py-1 text-center caption leading-snug wrap-anywhere @[60rem]/chain:rounded-xl @[60rem]/chain:px-2.5 @[60rem]/chain:py-1.5",
          plain ? "text-chrome text-muted-foreground @[60rem]/chain:text-body" : "font-mono",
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
    <div
      className="flex h-5 shrink-0 items-center self-center @[60rem]/chain:h-auto @[60rem]/chain:px-0.5"
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        className={cn(
          "block size-5 shrink-0 rotate-90 @[60rem]/chain:size-5 @[60rem]/chain:rotate-0",
          broken ? "text-destructive" : tone.ink,
        )}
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
            transition={{ duration: 1.4, ease: "easeInOut" }}
          />
        )}
      </svg>
    </div>
  );
}
