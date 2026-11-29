"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  Building2Icon,
  CheckIcon,
  FactoryIcon,
  FileCodeIcon,
  FileTextIcon,
  LandmarkIcon,
  PackageIcon,
  PenLineIcon,
  ShieldCheckIcon,
  VoteIcon,
  WarehouseIcon,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { faceIfKnown } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import type { ContentBlock } from "@/lib/chapter-content";
import { cn } from "@/lib/utils";

type RequestsBlock = Extract<ContentBlock, { type: "state-requests" }>;
type Item = RequestsBlock["items"][number];

const EASE = [0.22, 1, 0.36, 1] as const;

const KIND_ICONS: Record<string, LucideIcon> = {
  asset: PackageIcon,
  record: FileTextIcon,
  credential: BadgeCheckIcon,
  vote: VoteIcon,
  contract: FileCodeIcon,
  cashier: FileCodeIcon,
};

const CONTRACT_IDS = new Set(["contract", "cashier"]);

export function StateRequests({ block }: { block: RequestsBlock }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion() === true;
  const item = block.items[index] ?? block.items[0];

  if (!item) return null;

  return (
    <figure aria-label="Transactions that change state in different ways">
      <div
        role="group"
        aria-label="Kind of state change"
        className="mb-3 flex flex-wrap gap-2"
      >
        {block.items.map((entry, entryIndex) => {
          const selected = entryIndex === index;
          const Icon = KIND_ICONS[entry.id] ?? FileTextIcon;
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={selected}
              aria-label={entry.label}
              className={cn(
                "diagram-chip w-full",
                selected
                  ? "border-brand bg-brand/15 font-medium text-foreground"
                  : "border-muted-foreground/50 bg-card text-muted-foreground hover:border-brand/40",
              )}
              onClick={() => setIndex(entryIndex)}
            >
              <Icon
                aria-hidden
                className={cn("diagram-chip-icon", selected && "text-brand-text")}
              />
              <span className="diagram-chip-label">{entry.label}</span>
            </button>
          );
        })}
      </div>

      <div className="diagram-stack">
        <div className="grid">
          {block.items.map((entry, entryIndex) => (
            <div
              key={`measure-${entry.id}`}
              className="invisible col-start-1 row-start-1 min-w-0"
              aria-hidden="true"
              inert
            >
              <PanelBody
                item={entry}
                index={entryIndex}
                total={block.items.length}
                reduced
                animate={false}
              />
            </div>
          ))}
          <div className="col-start-1 row-start-1 min-w-0 self-start">
            <PanelBody
              key={item.id}
              item={item}
              index={index}
              total={block.items.length}
              reduced={reduced}
              animate
            />
          </div>
        </div>
      </div>
    </figure>
  );
}

function PanelBody({
  item,
  index,
  total,
  reduced,
  animate,
}: {
  item: Item;
  index: number;
  total: number;
  reduced: boolean;
  animate: boolean;
}) {
  const KindIcon = KIND_ICONS[item.id] ?? FileTextIcon;
  const voteCopy = VOTE_COPY[item.id];
  const [ballot, setBallot] = useState<"yes" | "no" | null>(null);

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-brand-text">
          <KindIcon aria-hidden className="size-icon" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono caption text-brand-text">
            {CONTRACT_IDS.has(item.id)
              ? "smart contract"
              : voteCopy
                ? "group vote"
                : "transaction"}
          </p>
          <motion.p
            className="font-semibold text-foreground"
            initial={animate && !reduced ? { opacity: 0, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animate && !reduced ? 0.2 : 0, ease: EASE }}
          >
            {item.label}
          </motion.p>
        </div>
        <span className="shrink-0 caption text-muted-foreground tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      {voteCopy ? (
        <VoteButtons
          copy={voteCopy}
          ballot={ballot}
          onVote={setBallot}
          reduced={reduced}
          animate={animate}
        />
      ) : null}

      {voteCopy && ballot ? (
        <motion.p
          className="mt-3 caption text-muted-foreground"
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.2, ease: EASE }}
          role="status"
        >
          {voteCopy.result(ballot)}
        </motion.p>
      ) : null}

      <Flow item={item} reduced={reduced} animate={animate} />

      <motion.p
        className="mt-4 text-body text-muted-foreground"
        initial={animate && !reduced ? { opacity: 0, y: 6 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: animate && !reduced ? 0.25 : 0, ease: EASE }}
      >
        {item.effect}
      </motion.p>
    </>
  );
}

type VoteCopy = {
  group: string;
  yes: string;
  no: string;
  result: (ballot: "yes" | "no") => string;
};

const VOTE_COPY: Record<string, VoteCopy> = {
  vote: {
    group: "Cast your vote",
    yes: "YES — retire them",
    no: "NO — keep the jeans",
    result: (ballot) =>
      `You voted ${ballot === "yes" ? "YES" : "NO"}. Group tally: Alice YES, Emma YES, Bob NO — majority sends the jeans to the donation bin.`,
  },
  cashier: {
    group: "Cast your pineapple vote",
    yes: "YES — pineapple",
    no: "NO — no pineapple",
    result: (ballot) =>
      ballot === "no"
        ? "You voted NO. Alice, Bob, and Emma already did too. The contract author loves pineapple pizza, so the code files the ballots and ignores them."
        : "You voted YES. Alice, Bob, and Emma all voted NO. It still doesn’t matter — the contract author loves pineapple pizza, so the tally is never read.",
  },
};

function VoteButtons({
  copy,
  ballot,
  onVote,
  reduced,
  animate,
}: {
  copy: VoteCopy;
  ballot: "yes" | "no" | null;
  onVote: (value: "yes" | "no") => void;
  reduced: boolean;
  animate: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={copy.group}
      className="mt-4 flex flex-wrap items-center gap-2"
    >
      <span className="caption font-medium text-brand-text">Your vote</span>
      {(
        [
          ["yes", copy.yes],
          ["no", copy.no],
        ] as const
      ).map(([value, label]) => {
        const selected = ballot === value;
        return (
          <motion.button
            key={value}
            type="button"
            aria-pressed={selected}
            onClick={() => onVote(value)}
            className={cn(
              "diagram-chip",
              selected
                ? "border-brand bg-brand/15 font-medium text-foreground"
                : "border-muted-foreground/50 bg-card text-muted-foreground hover:border-brand/40",
            )}
            initial={animate && !reduced ? { opacity: 0, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animate && !reduced ? 0.2 : 0, ease: EASE }}
          >
            <VoteIcon
              aria-hidden
              className={cn("diagram-chip-icon", selected && "text-brand-text")}
            />
            <span className="diagram-chip-label">{label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

function Flow({
  item,
  reduced,
  animate,
}: {
  item: Item;
  reduced: boolean;
  animate: boolean;
}) {
  const at = (delay: number) => ({
    duration: animate && !reduced ? 0.3 : 0,
    delay: animate && !reduced ? delay : 0,
    ease: EASE,
  });

  return (
    <div className="mt-4 grid min-w-0 items-stretch gap-2 @[60rem]/chapter:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.2fr)] @[60rem]/chapter:gap-3">
      <Step title="Signed by">
        <div className="flex items-center gap-3">
          <SignerMark name={item.signer} />
          <p className="min-w-0 font-medium text-foreground">{item.signer}</p>
        </div>
        <motion.span
          className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-brand px-2 py-0.5 caption font-medium whitespace-nowrap text-brand-foreground"
          initial={animate && !reduced ? { opacity: 0, scale: 0.7, rotate: -8 } : false}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={at(0.1)}
        >
          <PenLineIcon aria-hidden className="size-3" />
          Signed
        </motion.span>
      </Step>

      <Arrow delay={0.3} reduced={reduced || !animate} />

      <Step title="Rule checked">
        <div className="flex items-start gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-brand-text">
            <ShieldCheckIcon aria-hidden className="size-icon" />
            <motion.span
              className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-success text-white ring-2 ring-card"
              initial={animate && !reduced ? { opacity: 0, scale: 0.5 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={at(0.5)}
            >
              <CheckIcon aria-hidden className="size-3" />
            </motion.span>
          </span>
          <p className="min-w-0 font-medium text-foreground">{item.check}</p>
        </div>
      </Step>

      <Arrow delay={0.7} reduced={reduced || !animate} />

      <Step title="Ledger line" highlight>
        <p className="caption text-muted-foreground">{item.field}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="relative rounded-md border border-border px-2 py-1 font-medium text-muted-foreground">
            {item.before}
            <motion.span
              aria-hidden
              className="absolute inset-x-1.5 top-1/2 h-0.5 origin-left rounded-full bg-destructive"
              initial={animate && !reduced ? { scaleX: 0 } : false}
              animate={{ scaleX: 1 }}
              transition={at(0.85)}
            />
          </span>
          <ArrowRightIcon aria-hidden className="size-icon-sm shrink-0 text-muted-foreground" />
          <motion.span
            className="rounded-md bg-brand px-2 py-1 font-medium text-brand-foreground"
            initial={animate && !reduced ? { opacity: 0, x: -6, scale: 0.9 } : false}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={at(1.05)}
          >
            {item.after}
          </motion.span>
        </div>
        {item.note ? (
          <p className="mt-2 caption text-muted-foreground">{item.note}</p>
        ) : null}
      </Step>
    </div>
  );
}

function Step({
  title,
  highlight = false,
  children,
}: {
  title: string;
  highlight?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card px-3 py-3 sm:px-4",
        highlight ? "border-brand/50" : "border-border",
      )}
    >
      <p className="mb-2 caption font-medium tracking-[0.14em] text-brand-text uppercase">
        {title}
      </p>
      {children}
    </div>
  );
}

function Arrow({ delay, reduced }: { delay: number; reduced: boolean }) {
  return (
    <div className="flex items-center justify-center text-brand-text" aria-hidden>
      <motion.span
        className="flex"
        initial={reduced ? false : { opacity: 0.3, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : delay, ease: EASE }}
      >
        <ArrowRightIcon className="size-icon rotate-90 @[60rem]/chapter:rotate-0" />
      </motion.span>
    </div>
  );
}

function SignerMark({ name }: { name: string }) {
  const face = faceIfKnown(name);
  if (face) {
    return (
      <span className={cn(FACE_CHROME_CLASS, "size-10")} aria-hidden>
        <LedgerPersonFace variant={face} mood="happy" className={FACE_INSET_CLASS} />
      </span>
    );
  }

  const Icon = /store|manufactur/i.test(name)
    ? FactoryIcon
    : /warehouse/i.test(name)
      ? WarehouseIcon
      : /organization|club|lounge/i.test(name)
        ? Building2Icon
        : LandmarkIcon;
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-brand-text">
      <Icon aria-hidden className="size-icon" />
    </span>
  );
}
