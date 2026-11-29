"use client";

import { useEffect, useId, useState } from "react";
import {
  ArrowLeftRightIcon,
  CheckIcon,
  CoinsIcon,
  MinusIcon,
  ScaleIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  AMOUNTS,
  LINE_STEP_MS,
  SWAP_LINES,
  advanceSwapLine,
  amountById,
  beginSwapLines,
  evaluation,
  reducedSwap,
  requestSwap,
  swapLineAppearance,
  type AmountId,
  type IfThenPhase,
} from "./if-then-model";
import { SC_MONO, ScPanel } from "./shell";

const ROWS = [
  { id: "condition", label: "Condition check", icon: ScaleIcon },
  { id: "action", label: "Contract action", icon: ArrowLeftRightIcon },
  { id: "state", label: "Ledger balances", icon: CoinsIcon },
] as const;

export function SmartContractIfThen() {
  const reduced = useReducedMotion() === true;
  const [amount, setAmount] = useState<AmountId>("full");
  const [phase, setPhase] = useState<IfThenPhase>("idle");
  const [line, setLine] = useState(-1);
  const result = evaluation(amount);
  const incoming = amountById(amount);
  const barId = useId();

  useEffect(() => {
    if (phase !== "running") return;

    if (reduced) {
      const done = reducedSwap(SWAP_LINES.length);
      setLine(done.line);
      setPhase(done.phase);
      return;
    }

    const started = beginSwapLines();
    let step = started.step;
    setLine(started.line);
    const id = window.setInterval(() => {
      const next = advanceSwapLine(step, SWAP_LINES.length);
      step = next.step;
      if (next.phase === "done") {
        window.clearInterval(id);
        setPhase("done");
        return;
      }
      if (next.line !== undefined) setLine(next.line);
    }, LINE_STEP_MS);

    return () => window.clearInterval(id);
  }, [phase, reduced]);

  function handleSend() {
    const next = requestSwap(phase === "done" ? "idle" : phase);
    if (!next) return;
    setLine(next.line);
    setPhase(next.phase);
  }

  function choose(id: AmountId) {
    setAmount(id);
    setPhase("idle");
    setLine(-1);
  }

  return (
    <figure aria-label="If-this-then-that pretzel machine demo">
      <ScPanel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2 sm:pb-2.5">
          <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
            Pretzel machine check
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="caption text-muted-foreground">
              {incoming.actor} inserts {incoming.paid}
            </p>
            <Button
              type="button"
              variant="cta"
              size="sm"
              disabled={phase === "running"}
              onClick={handleSend}
            >
              {phase === "done" ? "Replay" : "Buy pretzel"}
            </Button>
          </div>
        </div>

        <div className="grid gap-2.5 sm:gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start">
          <div>
            <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
              Rule
            </p>
            <div className={cn(SC_MONO, "mt-1.5 sm:mt-2")}>
              {SWAP_LINES.map((row, index) => {
                const { active, current } = swapLineAppearance(phase, index, line);
                return (
                  <p
                    key={row.code}
                    className={cn(
                      "relative whitespace-pre transition-colors duration-200",
                      active ? "text-foreground" : "text-muted-foreground",
                      current && "text-brand-text",
                    )}
                  >
                    {current && !reduced ? (
                      <motion.span
                        layoutId={`${barId}-bar`}
                        aria-hidden
                        className="absolute -inset-x-2 inset-y-0 rounded-md border-l-2 border-brand bg-brand/10"
                        transition={{ type: "spring", bounce: 0.2, visualDuration: 0.3 }}
                      />
                    ) : null}
                    <span className="relative">{row.code}</span>
                  </p>
                );
              })}
            </div>
            <AmountPicker value={amount} disabled={phase === "running"} onChange={choose} />
          </div>

          <ol aria-label="Execution result" className="flex flex-col gap-2">
            {ROWS.map((row, index) => (
              <EvalRow
                key={row.id}
                label={row.label}
                labelIcon={row.icon}
                value={rowValue(row.id, result, phase, line)}
                tone={rowTone(index, result.passes, phase, line)}
                reduced={reduced}
              />
            ))}
          </ol>
        </div>

        <AnimatePresence>
          {phase === "done" ? (
            <motion.div
              key={amount}
              className="flex items-center gap-3 border-t border-muted-foreground/40 pt-4"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <PersonAvatar
                name={incoming.actor}
                variant={faceFor(incoming.actor)}
                mood={result.passes ? "happy" : "disappointed"}
                showName={false}
                className="size-9 shrink-0"
              />
              <motion.span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  result.passes
                    ? "bg-brand text-brand-foreground"
                    : "bg-destructive text-destructive-foreground",
                )}
                initial={reduced ? false : { scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4, delay: 0.1 }}
              >
                {result.passes ? (
                  <CheckIcon className="size-icon" strokeWidth={2.5} aria-hidden />
                ) : (
                  <XIcon className="size-icon" strokeWidth={2.5} aria-hidden />
                )}
              </motion.span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-body font-medium text-foreground">{result.headline}</p>
                <p className="caption text-muted-foreground">
                  {result.detail}
                  {result.passes ? "" : ` ${result.fee}`}
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </ScPanel>
    </figure>
  );
}

function rowValue(
  id: (typeof ROWS)[number]["id"],
  result: ReturnType<typeof evaluation>,
  phase: IfThenPhase,
  line: number,
) {
  const index = id === "condition" ? 0 : id === "action" ? 1 : 2;
  if (phase === "idle" || line < index) return "Waiting";
  if (id === "condition") return result.condition;
  if (id === "action") return result.action;
  return result.state;
}

function rowTone(
  index: number,
  passes: boolean,
  phase: IfThenPhase,
  line: number,
): "idle" | "current" | "pass" | "fail" | "skip" {
  if (phase === "idle" || line < index) return "idle";
  if (phase === "running" && line === index) return "current";
  if (index === 0) return passes ? "pass" : "fail";
  return passes ? "pass" : "skip";
}

function EvalRow({
  label,
  labelIcon: LabelIcon,
  value,
  tone,
  reduced,
}: {
  label: string;
  labelIcon: LucideIcon;
  value: string;
  tone: "idle" | "current" | "pass" | "fail" | "skip";
  reduced: boolean;
}) {
  const Icon =
    tone === "fail" ? XIcon : tone === "pass" ? CheckIcon : MinusIcon;
  const animated = !reduced && tone !== "idle";
  return (
    <motion.li
      animate={
        !reduced && tone === "fail"
          ? { x: [0, -6, 6, -4, 4, 0] }
          : !reduced && tone === "current"
            ? { scale: 1.02 }
            : { x: 0, scale: 1 }
      }
      transition={
        tone === "fail" ? { duration: 0.45, ease: "easeInOut" } : { duration: 0.2 }
      }
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-200",
        tone === "idle" && "border-muted-foreground/40",
        tone === "current" && "border-brand",
        tone === "pass" && "border-brand/60",
        (tone === "fail" || tone === "skip") && "border-muted-foreground/50",
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-md border",
          tone === "pass" && "border-brand text-brand-text",
          tone === "fail" && "border-destructive text-destructive",
          tone === "current" && "border-brand text-brand-text",
          (tone === "idle" || tone === "skip") &&
            "border-muted-foreground/50 text-muted-foreground",
        )}
      >
        <motion.span
          key={tone}
          className="flex"
          initial={animated ? { scale: 0.3, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.55, visualDuration: 0.35 }}
        >
          <Icon className="size-icon" strokeWidth={2.25} aria-hidden />
        </motion.span>
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 caption text-muted-foreground">
          <LabelIcon className="size-3.5" aria-hidden />
          {label}
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            className="block text-body text-foreground"
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.li>
  );
}

function AmountPicker({
  value,
  disabled,
  onChange,
}: {
  value: AmountId;
  disabled: boolean;
  onChange: (id: AmountId) => void;
}) {
  const labelId = useId();
  return (
    <div className="mt-2 sm:mt-3">
      <p id={labelId} className="caption font-medium text-foreground">
        Who steps up to the machine?
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2 sm:gap-2"
      >
        {AMOUNTS.map((item) => {
          const selected = value === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(item.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-2.5 py-1 caption font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-45 sm:px-3",
                selected
                  ? "border-transparent bg-accent text-brand-text"
                  : "border-border bg-card text-foreground hover:border-brand/40",
              )}
            >
              <span className={cn(FACE_CHROME_CLASS, "size-6")} aria-hidden>
                <LedgerPersonFace
                  variant={faceFor(item.actor)}
                  mood={item.passes ? "neutral" : "happy"}
                  className={FACE_INSET_CLASS}
                />
              </span>
              <span>
                {item.actor} · {item.paid}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
