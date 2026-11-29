"use client";

import { useEffect, useState } from "react";
import {
  CircleCheckIcon,
  PickaxeIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

import type { CompareAccent, ConsensusFooter } from "./types";
import { accentBgSoft, accentText } from "./compare-layout";
import { HASH_TICK_MS, REVEAL_WAIT_MS } from "./reveal-cycle";

const pulseTransition = {
  duration: 1.1,
  repeat: 1,
  ease: "easeInOut" as const,
};

/** Miners hashing in the PoW race demo. */
const POW_WORKERS = 3;

export function MethodFooter({
  footer,
  accent,
  playing = false,
  done = false,
}: {
  footer: ConsensusFooter;
  accent: CompareAccent;
  playing?: boolean;
  done?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const accentClass = accentText(accent);
  const accentBg = accentBgSoft(accent);
  const highlightVerifying = playing && !done;
  const highlightStatus = done;
  const pulse = highlightVerifying && !shouldReduceMotion;
  const isPow = accent === "pow";

  const cellClass = "flex min-w-0 items-center gap-2 px-4 py-3";
  const splitClass =
    "border-border @max-[40rem]/compare:border-t @[40rem]/compare:border-l";

  return (
    <div className="caption grid border-t border-border bg-muted/25 @[40rem]/compare:grid-cols-[repeat(3,minmax(0,1fr))]">
      <p className={cn(cellClass, "text-muted-foreground")}>
        {isPow ? (
          <PickaxeIcon
            className="size-5 shrink-0"
            strokeWidth={1.5}
            aria-hidden
          />
        ) : (
          <UsersIcon
            className="size-5 shrink-0"
            strokeWidth={1.5}
            aria-hidden
          />
        )}
        <span className="min-w-0 text-pretty">
          {footer.attemptsLabel}:{" "}
          <AttemptCount
            target={footer.attempts}
            workers={isPow ? POW_WORKERS : 1}
            playing={playing}
            done={done}
          />
        </span>
      </p>
      <motion.p
        className={cn(
          cellClass,
          splitClass,
          highlightVerifying
            ? cn(accentClass, accentBg)
            : "text-muted-foreground",
        )}
        initial={false}
        animate={pulse ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
        transition={pulse ? pulseTransition : { duration: 0.2 }}
      >
        <ShieldIcon
          className="size-5 shrink-0"
          strokeWidth={1.5}
          aria-hidden
        />
        <span className="min-w-0 text-pretty">{footer.verifying}</span>
      </motion.p>
      <p
        className={cn(
          cellClass,
          splitClass,
          highlightStatus
            ? cn(accentClass, accentBg)
            : "text-muted-foreground",
        )}
      >
        <CircleCheckIcon
          className="size-5 shrink-0"
          strokeWidth={1.5}
          aria-hidden
        />
        <span className="min-w-0 text-pretty">{footer.status}</span>
      </p>
    </div>
  );
}

/**
 * Ticks up with the hash race: each interval, every worker adds another batch
 * of tries. Lands exactly on `target` when mining finishes.
 */
function AttemptCount({
  target,
  workers,
  playing,
  done,
}: {
  target: number;
  workers: number;
  playing: boolean;
  done: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const showFinal = Boolean(shouldReduceMotion) || done;
  const [display, setDisplay] = useState(showFinal ? target : 0);

  useEffect(() => {
    if (shouldReduceMotion || done) {
      setDisplay(target);
      return;
    }

    const countingOneByOne = target <= 20;

    if (!playing) {
      // Stake demos show the roster size at rest; PoW attempts stay at 0 until play.
      setDisplay(countingOneByOne ? target : 0);
      return;
    }
    const tickMs = countingOneByOne
      ? Math.max(280, Math.floor(REVEAL_WAIT_MS / (target + 1)))
      : HASH_TICK_MS;
    const tickCount = Math.max(1, Math.floor(REVEAL_WAIT_MS / tickMs));
    const perWorker = Math.max(1, Math.ceil(target / (tickCount * workers)));
    const perTick = countingOneByOne ? 1 : perWorker * workers;

    let attempts = 0;
    setDisplay(0);

    const intervalId = window.setInterval(() => {
      attempts = Math.min(target, attempts + perTick);
      setDisplay(attempts);
      if (attempts >= target) {
        window.clearInterval(intervalId);
      }
    }, tickMs);

    const settleId = window.setTimeout(() => {
      window.clearInterval(intervalId);
      setDisplay(target);
    }, REVEAL_WAIT_MS);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(settleId);
    };
  }, [done, playing, shouldReduceMotion, target, workers]);

  return (
    <span className="tabular-nums">{display.toLocaleString("en-US")}</span>
  );
}
