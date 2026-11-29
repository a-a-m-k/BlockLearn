"use client";

import { useEffect, useId, useState } from "react";
import { ArrowRightIcon, RefreshCwIcon } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  arc,
  motion,
  useReducedMotion,
} from "motion/react";

import { formatAmount } from "@/components/ledger/amounts";
import { FACE_BY_NAME } from "@/components/ledger/characters";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MiniFace } from "./visuals";

const RECORDS = [
  { from: "Alice", to: "Bob", amount: 22, tilt: -2.4 },
  { from: "Bob", to: "Emma", amount: 2, tilt: 1.8 },
  { from: "Emma", to: "Alice", amount: 5, tilt: -1.2 },
  { from: "Alex", to: "Bob", amount: 8, tilt: 2.2 },
] as const;

const FINAL = RECORDS.length;
const FIRST_MS = 280;
const ARRIVE_MS = 680;
const PACK_MS = 1000;
const SPRING = { type: "spring" as const, bounce: 0.28, visualDuration: 0.45 };
const PACK_SPRING = {
  type: "spring" as const,
  bounce: 0.18,
  visualDuration: 0.55,
};

export function HashChainBlock() {
  const reduced = useReducedMotion() === true;
  const layoutKey = useId();
  const [shown, setShown] = useState(reduced ? FINAL : 0);
  const [sealed, setSealed] = useState(reduced);
  const [playing, setPlaying] = useState(!reduced);
  const count = reduced ? FINAL : shown;
  const packed = reduced || sealed;

  useEffect(() => {
    if (!playing || reduced || packed) return;
    if (shown < FINAL) {
      const delay = shown === 0 ? FIRST_MS : ARRIVE_MS;
      const timer = window.setTimeout(() => setShown((value) => value + 1), delay);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setSealed(true);
      setPlaying(false);
    }, PACK_MS);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, packed, shown]);

  const stepLabel = packed
    ? FINAL
    : Math.min(Math.max(count, 1), FINAL);

  return (
    <figure aria-label="Four records gather into one block.">
      <div className="diagram-stack gap-2.5 sm:gap-5">
        <div>
          <p className="caption font-medium tracking-wide text-brand-text uppercase">
            Step {stepLabel} of {FINAL}
          </p>
        </div>

        <LayoutGroup id={layoutKey}>
          {!packed ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {RECORDS.map((entry, index) => {
                const visible = index < count;
                return (
                  <div key={`${entry.from}-${entry.to}`} className="min-h-11">
                    {visible ? (
                      <PaymentCard
                        entry={entry}
                        layoutId={`${layoutKey}-${index}`}
                        reduced={reduced}
                        mode="loose"
                        delay={0}
                      />
                    ) : (
                      <div
                        aria-hidden
                        className="h-full rounded-xl border border-dashed border-muted-foreground/25"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}

          <motion.div
            layout
            className={cn(
              "relative overflow-hidden rounded-xl border px-4 py-3",
              packed
                ? "border-brand bg-background"
                : "border-dashed border-muted-foreground/40 bg-muted/20",
            )}
            transition={{ layout: PACK_SPRING }}
            animate={
              reduced
                ? undefined
                : packed
                  ? { scale: [1, 1.015, 1] }
                  : { scale: 1 }
            }
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-body font-semibold text-brand-text">Block</p>
              <AnimatePresence mode="popLayout" initial={false}>
                {packed ? (
                  <motion.span
                    key="sealed"
                    className="rounded-md bg-brand px-2 py-0.5 caption font-medium text-brand-foreground"
                    initial={reduced ? false : { opacity: 0, scale: 0.8, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={reduced ? { duration: 0 } : { ...SPRING, delay: 0.25 }}
                  >
                    Sealed
                  </motion.span>
                ) : (
                  <motion.span
                    key="open"
                    className="caption text-muted-foreground"
                    initial={false}
                    exit={{ opacity: 0 }}
                  >
                    Open batch
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <p className="caption text-muted-foreground" role="status">
              {packed
                ? "These four payments are now one block."
                : count === 0
                  ? "Waiting for the first payment."
                  : count < FINAL
                    ? `${count} of ${FINAL} loose notes — still separate scraps.`
                    : "Four notes ready. Closing the batch…"}
            </p>

            <div className="mt-3 flex flex-col gap-1.5">
              {packed ? (
                RECORDS.map((entry, index) => (
                  <PaymentCard
                    key={`${entry.from}-${entry.to}`}
                    entry={entry}
                    layoutId={`${layoutKey}-${index}`}
                    reduced={reduced}
                    mode="packed"
                    delay={index * 0.04}
                  />
                ))
              ) : (
                <div className="flex flex-col gap-1.5" aria-hidden>
                  {RECORDS.map((entry, index) => {
                    const filled = index < count;
                    return (
                      <motion.div
                        key={`${entry.from}-${entry.to}-slot`}
                        className={cn(
                          "h-1.5 origin-left rounded-full",
                          filled ? "bg-brand" : "bg-muted-foreground/20",
                        )}
                        initial={false}
                        animate={
                          reduced
                            ? { scaleX: filled ? 1 : 0.22, opacity: filled ? 1 : 0.5 }
                            : {
                                scaleX: filled ? 1 : 0.22,
                                opacity: filled ? 1 : 0.45,
                              }
                        }
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", bounce: 0.35, visualDuration: 0.35 }
                        }
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </LayoutGroup>

        <Button
          type="button"
          variant="cta"
          size="sm"
          className="h-10 w-full"
          icon={packed ? RefreshCwIcon : undefined}
          onClick={() => {
            if (packed) {
              if (reduced) return;
              setShown(0);
              setSealed(false);
              setPlaying(true);
              return;
            }
            setPlaying(true);
            if (shown < FINAL) {
              setShown((value) => Math.min(FINAL, value + 1));
              return;
            }
            setSealed(true);
            setPlaying(false);
          }}
        >
          {packed ? "Replay" : shown >= FINAL ? "Seal block" : "Next step"}
          {packed ? null : <ArrowRightIcon data-icon="inline-end" />}
        </Button>
      </div>
    </figure>
  );
}

function PaymentCard({
  entry,
  layoutId,
  reduced,
  mode,
  delay,
}: {
  entry: (typeof RECORDS)[number];
  layoutId: string;
  reduced: boolean;
  mode: "loose" | "packed";
  delay: number;
}) {
  const loose = mode === "loose";

  return (
    <motion.div
      layoutId={layoutId}
      className={cn(
        "flex items-center gap-2 rounded-xl border px-3 py-2 text-left caption",
        loose
          ? "border-border bg-background shadow-sm"
          : "border-brand/35 bg-background",
      )}
      style={{ borderRadius: 12 }}
      initial={
        reduced || !loose
          ? false
          : { opacity: 0, scale: 0.82, y: 16, rotate: entry.tilt * 2.4 }
      }
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: loose ? entry.tilt : 0,
      }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              ...SPRING,
              delay,
              layout: {
                ...PACK_SPRING,
                path: arc({ strength: loose ? 0.35 : 0.65, rotate: !loose }),
              },
            }
      }
    >
      <MiniFace variant={FACE_BY_NAME[entry.from]} />
      <span className="min-w-0 flex-1 text-muted-foreground">
        {entry.from} → {entry.to}
      </span>
      <span className="font-medium tabular-nums">{formatAmount(entry.amount)}</span>
    </motion.div>
  );
}
