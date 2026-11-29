"use client";

import { CheckIcon, PenLineIcon, RotateCcwIcon, WalletIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { StableHeight } from "@/components/fundamentals/shell";
import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
  type FaceMood,
} from "@/components/ledger/person-face";
import { Button } from "@/components/ui/button";
import type { ContentBlock } from "@/lib/chapter-content";
import { cn } from "@/lib/utils";

import { spendConflict } from "./conflict-model";

type ConflictBlock = Extract<ContentBlock, { type: "conflict-transactions" }>;
type Attempt = ConflictBlock["attempts"][number];
type Phase = "ready" | "proposed" | "checked";

const EASE = [0.22, 1, 0.36, 1] as const;

const PHASES = [
  { id: "ready", label: "Start" },
  { id: "proposed", label: "Sign both" },
  { id: "checked", label: "Check balance" },
] as const satisfies readonly { id: Phase; label: string }[];

export function ConflictTransactions({ block }: { block: ConflictBlock }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const reduced = useReducedMotion() === true;
  const result = spendConflict(
    block.balanceValue,
    block.attempts.map((attempt) => attempt.amountValue),
  );
  const proposed = phase !== "ready";
  const checked = phase === "checked";
  const phaseIndex = PHASES.findIndex((item) => item.id === phase);
  const action =
    phase === "ready"
      ? {
          label: "Propose both payments",
          icon: PenLineIcon,
          variant: "default" as const,
          onClick: () => setPhase("proposed" as const),
        }
      : phase === "proposed"
        ? {
            label: "Check against this balance",
            icon: WalletIcon,
            variant: "default" as const,
            onClick: () => setPhase("checked" as const),
          }
        : {
            label: "Reset",
            icon: RotateCcwIcon,
            variant: "outline" as const,
            onClick: () => setPhase("ready" as const),
          };

  return (
    <figure
      className="diagram-stack gap-2.5 sm:gap-5"
      aria-label="Two signed payments that cannot both spend the same balance"
    >
      <Sender
        name={block.attempts[0]?.from ?? "Alice"}
        balanceLabel={block.balanceLabel}
        balance={block.balance}
        mood={checked ? "disappointed" : proposed ? "happy" : "neutral"}
      />

      <div>
        <Fork count={block.attempts.length} phase={phase} reduced={reduced} />
        <ul
          className="grid gap-2 sm:gap-4"
          style={{
            gridTemplateColumns: `repeat(${block.attempts.length}, minmax(0, 1fr))`,
          }}
        >
          {block.attempts.map((attempt, index) => (
            <PaymentSlip
              key={attempt.id}
              attempt={attempt}
              phase={phase}
              reduced={reduced}
              delay={index * 0.12}
            />
          ))}
        </ul>
      </div>

      <BalanceMeter
        attempts={block.attempts}
        balance={block.balance}
        balanceValue={block.balanceValue}
        total={result.total}
        shortfall={result.shortfall}
        phase={phase}
        reduced={reduced}
      />

      <ConflictStatus
        phase={phase}
        checked={checked}
        readyText={`One ${block.attempts[0]?.amount ?? "payment"} fits in ${block.balance}. Propose both and the requests overlap.`}
        checkedText={`The pair needs $${result.total}. The account has ${block.balance}. Each signature can be valid, and the rules can still accept only one of these payments. Both together do not fit.`}
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-3 py-3 sm:px-4 sm:py-3.5">
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border/70 pb-2.5">
          <p className="caption font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Run this flow
          </p>
          <Button
            type="button"
            variant={action.variant}
            size="sm"
            icon={action.icon}
            className="shrink-0"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        </div>
        <ol aria-label="Steps" className="relative mx-auto grid w-full max-w-sm grid-cols-3">
          <span
            aria-hidden
            className="absolute top-[0.3125rem] right-[16.6%] left-[16.6%] h-0.5 bg-border"
          />
          {PHASES.map((item, index) => {
            const current = index === phaseIndex;
            const reached = index < phaseIndex;
            return (
              <li key={item.id} className="relative min-w-0">
                <button
                  type="button"
                  className="flex min-h-10 w-full flex-col items-center gap-1.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-current={current ? "step" : undefined}
                  onClick={() => setPhase(item.id)}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "z-10 size-2.5 rounded-full bg-muted-foreground transition-colors",
                      reached && "bg-brand",
                      current && "size-3 bg-brand ring-3 ring-brand/35",
                    )}
                  />
                  <span
                    className={cn(
                      "caption text-center text-muted-foreground",
                      current && "font-medium text-foreground",
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="caption text-muted-foreground">{block.note}</p>
    </figure>
  );
}

const CONFLICT_STATUS_CLASS =
  "flex items-start gap-2 rounded-md border px-2.5 py-2 text-sm leading-snug sm:px-3 sm:py-3 sm:text-body sm:leading-[inherit]";

function ConflictStatus({
  phase,
  checked,
  readyText,
  checkedText,
}: {
  phase: Phase;
  checked: boolean;
  readyText: string;
  checkedText: string;
}) {
  const proposedText =
    "Both requests are signed. Each signature checks. The balance has not been checked yet.";
  const samples = [
    <div key="ready" className={cn(CONFLICT_STATUS_CLASS, "border-muted-foreground/40")}>
      <p>{readyText}</p>
    </div>,
    <div key="proposed" className={cn(CONFLICT_STATUS_CLASS, "border-muted-foreground/40")}>
      <p>{proposedText}</p>
    </div>,
    <div
      key="checked"
      className={cn(CONFLICT_STATUS_CLASS, "border-destructive/50 text-foreground")}
    >
      <XIcon aria-hidden className="mt-0.5 size-icon shrink-0" />
      <p>{checkedText}</p>
    </div>,
  ];

  return (
    <StableHeight samples={samples}>
      <div
        role="status"
        className={cn(
          CONFLICT_STATUS_CLASS,
          "transition-colors",
          checked
            ? "border-destructive/50 bg-destructive/5 text-foreground"
            : "border-muted-foreground/40 text-muted-foreground",
        )}
      >
        {checked ? (
          <XIcon aria-hidden className="mt-0.5 size-icon shrink-0 text-destructive" />
        ) : null}
        <p>
          {phase === "ready" ? readyText : null}
          {phase === "proposed" ? proposedText : null}
          {checked ? checkedText : null}
        </p>
      </div>
    </StableHeight>
  );
}

function Face({
  name,
  mood,
  className,
}: {
  name: string;
  mood: FaceMood;
  className?: string;
}) {
  return (
    <span className={cn(FACE_CHROME_CLASS, className)} aria-hidden>
      <LedgerPersonFace variant={faceFor(name)} mood={mood} className={FACE_INSET_CLASS} />
    </span>
  );
}

function Sender({
  name,
  balanceLabel,
  balance,
  mood,
}: {
  name: string;
  balanceLabel: string;
  balance: string;
  mood: FaceMood;
}) {
  return (
    <div className="mx-auto flex w-fit max-w-full items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 sm:gap-4 sm:px-4">
      <Face name={name} mood={mood} className="size-12 sm:size-14" />
      <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0">
          <p className="caption tracking-[0.08em] text-brand-text uppercase sm:tracking-[0.14em]">
            Shared initial state
          </p>
          <p className="font-medium text-foreground">{balanceLabel}</p>
        </div>
        <div className="flex w-fit items-center gap-1.5 rounded-xl bg-accent px-2.5 py-1 text-brand-text sm:py-1.5">
          <WalletIcon aria-hidden className="size-icon" />
          <span className="text-lg font-semibold tabular-nums sm:text-xl">{balance}</span>
        </div>
      </div>
    </div>
  );
}

function Fork({
  count,
  phase,
  reduced,
}: {
  count: number;
  phase: Phase;
  reduced: boolean;
}) {
  const active = phase !== "ready";
  const ends = Array.from({ length: count }, (_, index) => ((index + 0.5) / count) * 100);
  const paths = ends.map((x) => `M 50 0 C 50 26, ${x} 14, ${x} 40`);

  return (
    <div className="relative z-10 h-10 sm:h-16" aria-hidden>
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="absolute inset-0 block h-full w-full"
      >
        {paths.map((d, index) => (
          <g key={d}>
            <path
              d={d}
              fill="none"
              stroke="currentColor"
              strokeDasharray="3 4"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              className="text-muted-foreground/40"
            />
            <motion.path
              d={d}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className={cn(
                "transition-colors",
                phase === "checked" ? "text-destructive" : "text-brand",
              )}
              initial={false}
              animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
              transition={{
                duration: reduced ? 0 : 0.6,
                delay: reduced || !active ? 0 : index * 0.12,
                ease: EASE,
              }}
            />
          </g>
        ))}
      </svg>
      {ends.map((x, index) => (
        <motion.span
          key={x}
          className={cn(
            "absolute bottom-0 hidden size-2.5 -translate-x-1/2 sm:block translate-y-1/2 rounded-full ring-2 ring-panel transition-colors",
            phase === "checked" ? "bg-destructive" : active ? "bg-brand" : "bg-muted-foreground/40",
          )}
          style={{ left: `${x}%` }}
          initial={false}
          animate={{ scale: active ? [1, 1.5, 1] : 1 }}
          transition={{
            duration: reduced ? 0 : 0.4,
            delay: reduced || !active ? 0 : 0.5 + index * 0.12,
          }}
        />
      ))}
    </div>
  );
}

function PaymentSlip({
  attempt,
  phase,
  reduced,
  delay,
}: {
  attempt: Attempt;
  phase: Phase;
  reduced: boolean;
  delay: number;
}) {
  const proposed = phase !== "ready";
  const checked = phase === "checked";

  return (
    <motion.li
      className={cn(
        "relative flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-2.5 py-3 transition-colors sm:flex-row sm:items-center sm:gap-3 sm:px-4",
        !proposed && "border-dashed border-muted-foreground/40",
        proposed && !checked && "border-brand/60",
        checked && "border-destructive/60",
      )}
      initial={false}
      animate={{ y: proposed && !checked ? -2 : 0 }}
      transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : delay, ease: EASE }}
    >
      <div className="flex items-center gap-2 sm:contents">
        <Face
          name={attempt.to}
          mood={checked ? "disappointed" : proposed ? "happy" : "neutral"}
          className="size-9 sm:size-12"
        />
        <p className="text-lg font-semibold text-foreground tabular-nums sm:hidden">
          {attempt.amount}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="hidden caption text-muted-foreground sm:block">Proposed transaction</p>
        <p className="font-medium break-words text-foreground">
          {attempt.from} → {attempt.to}
        </p>
        <p className="hidden text-xl font-semibold text-foreground tabular-nums sm:block">
          {attempt.amount}
        </p>
        <div className="mt-1 grid caption">
          <span className="invisible col-start-1 row-start-1 flex items-center gap-1" aria-hidden>
            <CheckIcon className="size-icon-sm" />
            Signature verifies
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            {proposed ? (
              <motion.span
                key="signed"
                className="col-start-1 row-start-1 flex items-center gap-1 text-foreground"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.25, delay: reduced ? 0 : delay + 0.3 }}
              >
                <CheckIcon aria-hidden className="size-icon-sm shrink-0 text-brand-text" />
                Signature verifies
              </motion.span>
            ) : (
              <motion.span
                key="draft"
                className="col-start-1 row-start-1 text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.2 }}
              >
                Not proposed yet
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {proposed ? (
          <motion.span
            key={checked ? "conflict" : "signed"}
            aria-hidden
            className={cn(
              "absolute -top-2.5 right-2 flex items-center gap-1 rounded-full px-2 py-0.5 caption font-medium",
              checked
                ? "bg-destructive text-destructive-foreground"
                : "bg-brand text-brand-foreground",
            )}
            initial={reduced ? false : { opacity: 0, scale: 0.7, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : delay + 0.2, ease: EASE }}
          >
            {checked ? (
              <>
                <XIcon className="size-3" />
                Conflict
              </>
            ) : (
              <>
                <PenLineIcon className="size-3" />
                Signed
              </>
            )}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

function BalanceMeter({
  attempts,
  balance,
  balanceValue,
  total,
  shortfall,
  phase,
  reduced,
}: {
  attempts: Attempt[];
  balance: string;
  balanceValue: number;
  total: number;
  shortfall: number;
  phase: Phase;
  reduced: boolean;
}) {
  const scale = Math.max(total, balanceValue) || 1;
  const pct = (value: number) => `${(value / scale) * 100}%`;
  const balanceRatio = balanceValue / scale;
  const proposed = phase !== "ready";
  const checked = phase === "checked";
  let offset = 0;
  const segments = attempts.map((attempt) => {
    const start = offset;
    offset += attempt.amountValue;
    return { attempt, start };
  });

  return (
    <div aria-hidden className="rounded-xl border border-border bg-card px-3 pt-3 pb-2.5 sm:px-4">
      <div className="flex flex-col gap-0.5 caption sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <span className="font-medium tracking-[0.14em] text-brand-text uppercase">
          Balance meter
        </span>
        <span className="text-muted-foreground tabular-nums">
          {proposed ? `$${total} requested` : "Nothing requested"} · {balance} available
        </span>
      </div>

      <div className="relative mt-6 h-10">
        <div className="absolute inset-0 overflow-hidden rounded-md border border-border bg-muted/60">
          <div
            className="absolute inset-y-0 left-0 rounded-l-md bg-accent/70 ring-1 ring-brand/25 ring-inset"
            style={{ width: pct(balanceValue) }}
          />

          {segments.map(({ attempt, start }, index) => (
            <motion.div
              key={attempt.id}
              className={cn(
                "absolute inset-y-1 flex origin-left items-center justify-center gap-1.5 overflow-hidden rounded-sm border px-1 caption font-medium transition-colors",
                checked
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-dashed border-brand/60 bg-brand/10 text-brand-text",
              )}
              style={{ left: `calc(${pct(start)} + 2px)`, width: `calc(${pct(attempt.amountValue)} - 4px)` }}
              initial={false}
              animate={{ scaleX: proposed ? 1 : 0, opacity: proposed ? 1 : 0 }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced || !proposed ? 0 : 0.35 + index * 0.25,
                ease: EASE,
              }}
            >
              <Face name={attempt.to} mood="neutral" className="hidden size-5 sm:block" />
              <span className="truncate">
                {attempt.to} {attempt.amount}
              </span>
            </motion.div>
          ))}

          {shortfall > 0 ? (
            <motion.div
              className="absolute inset-y-0 border-l border-destructive/70 bg-destructive/12"
              style={{ left: pct(balanceValue), width: pct(shortfall) }}
              initial={false}
              animate={{ opacity: checked ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.3, delay: reduced || !checked ? 0 : 0.4 }}
            >
              <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,var(--color-destructive)_0_3px,transparent_3px_7px)] opacity-55" />
            </motion.div>
          ) : null}
        </div>

        <div
          className="pointer-events-none absolute -top-5 bottom-0 w-px -translate-x-1/2 bg-foreground/90"
          style={{ left: pct(balanceValue) }}
        >
          <span
            className={cn(
              "absolute -top-0.5 left-0 caption whitespace-nowrap text-foreground tabular-nums",
              balanceRatio > 0.84
                ? "-translate-x-full pr-1 text-right"
                : balanceRatio < 0.16
                  ? "pl-1"
                  : "-translate-x-1/2",
            )}
          >
            {balance} limit
          </span>
        </div>
      </div>

      <div className="mt-1.5 grid caption">
        <span className="invisible col-start-1 row-start-1">placeholder</span>
        <AnimatePresence initial={false}>
          {checked && shortfall > 0 ? (
            <motion.span
              key="over"
              className="col-start-1 row-start-1 text-end font-medium text-destructive tabular-nums"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.25, delay: reduced ? 0 : 0.5 }}
            >
              ${shortfall} over the balance
            </motion.span>
          ) : (
            <motion.span
              key="hint"
              className="col-start-1 row-start-1 text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            >
              {proposed ? "Each request claims part of the same balance." : "Each request will claim part of this balance."}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
