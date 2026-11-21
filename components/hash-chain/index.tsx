"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon, RefreshCwIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { formatAmount } from "@/components/ledger/amounts";
import { FACE_BY_NAME } from "@/components/ledger/characters";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MiniFace } from "./visuals";

const RECORDS = [
  { from: "Alice", to: "Bob", amount: 22 },
  { from: "Bob", to: "Emma", amount: 2 },
  { from: "Emma", to: "Alice", amount: 5 },
  { from: "Alex", to: "Bob", amount: 8 },
] as const;

const FINAL = RECORDS.length;

export function HashChainBlock() {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? FINAL : 0);
  const [playing, setPlaying] = useState(!reduced);
  const count = reduced ? FINAL : shown;
  const grouped = count >= FINAL;

  useEffect(() => {
    if (!playing || reduced || shown >= FINAL) return;
    const timer = window.setTimeout(() => setShown((value) => value + 1), 800);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, shown]);

  return (
    <figure aria-label="Four records gather into one block.">
      <div className="diagram-panel diagram-pad flex min-w-0 flex-col gap-3 sm:gap-5">
      <div>
        <p className="caption font-medium tracking-wide text-brand-text uppercase">
          Step {Math.min(count + 1, FINAL)} of {FINAL}
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {RECORDS.map((entry, index) => {
          const visible = index < count;
          return (
            <div
              key={`${entry.from}-${entry.to}`}
              aria-hidden={visible ? undefined : true}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-2 text-left caption transition-opacity",
                visible ? "border-border bg-background opacity-100" : "opacity-0",
                grouped && "border-brand/40",
              )}
            >
              <MiniFace variant={FACE_BY_NAME[entry.from]} />
              <span className="min-w-0 flex-1 text-muted-foreground">
                {entry.from} → {entry.to}
              </span>
              <span className="font-medium tabular-nums">{formatAmount(entry.amount)}</span>
            </div>
          );
        })}
      </div>
      <div
        className={cn(
          "rounded-xl border border-dashed px-4 py-3",
          grouped ? "border-brand bg-background" : "border-muted-foreground/40",
        )}
      >
        <p className="text-body font-semibold text-brand-text">Block</p>
        <p className="caption text-muted-foreground" role="status">
          {grouped
            ? "These four payments are now one block."
            : `${count} of ${FINAL} records have arrived.`}
        </p>
      </div>
      <Button
        type="button"
        variant="cta"
        size="sm"
        className="h-10 w-full"
        icon={grouped ? RefreshCwIcon : undefined}
        onClick={() => {
          if (!grouped) {
            setPlaying(true);
            setShown((value) => Math.min(FINAL, value + 1));
            return;
          }
          setShown(0);
          setPlaying(true);
        }}
      >
        {grouped ? "Replay" : "Next step"}
        {grouped ? null : <ArrowRightIcon data-icon="inline-end" />}
      </Button>
      </div>
    </figure>
  );
}
