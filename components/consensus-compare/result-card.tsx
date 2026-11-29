"use client";

import { CoinsIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { faceIfKnown } from "@/components/ledger/characters";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  COMPARE_CARD_SHELL,
  COMPARE_STAGE_ROWS,
  COMPARE_VISUAL_SLOT,
  accentBgSoft,
  accentText,
} from "./compare-layout";
import { MiniChain } from "./mini-chain";
import { popMotion } from "./motion";
import type { CompareAccent, ConsensusResult } from "./types";
import { useRevealCycle } from "./reveal-cycle";
import { WaitingHourglass } from "./waiting-hourglass";
import { WinnerIcon } from "./winner-icon";

function withWinnerName(template: string, name?: string) {
  if (!name) return template;
  return template.replaceAll("{name}", name);
}

type CompareResultCardProps = {
  result: ConsensusResult;
  accent: CompareAccent;
  pending?: boolean;
  /** Pre-play PoS waiting state: ticket draw instead of the finished winner. */
  idle?: boolean;
  cyclePending?: boolean;
  winnerName?: string;
  followName?: string;
};

function isPending(
  cyclePending: boolean,
  cycleIsPending: boolean,
  pendingProp: boolean | undefined,
) {
  if (cyclePending) return cycleIsPending;
  return Boolean(pendingProp);
}

function headlineFor(
  pending: boolean,
  scanningName: string | undefined,
  headline: string,
  winnerName?: string,
) {
  if (pending) return scanningName ?? "Waiting";
  return withWinnerName(headline, winnerName);
}

function bodyTextFor(
  pending: boolean,
  waitingText: string | undefined,
  text: string,
  winnerName?: string,
) {
  if (pending) return waitingText ?? text;
  return withWinnerName(text, winnerName);
}

function scanningNameFor(pending: boolean, followName?: string) {
  if (!pending) return undefined;
  return followName;
}

function cardFlags(
  pending: boolean,
  reward: string | undefined,
  scanningName?: string,
) {
  return {
    showReward: Boolean(reward) && !pending,
    showHourglass: Boolean(pending && !scanningName),
  };
}

function resolveCardView({
  result,
  pending: pendingProp,
  cyclePending = false,
  winnerName,
  followName,
  cycleIsPending,
}: CompareResultCardProps & { cycleIsPending: boolean }) {
  const pending = isPending(cyclePending, cycleIsPending, pendingProp);
  const scanningName = scanningNameFor(pending, followName);
  const displayName = scanningName ?? winnerName;

  return {
    pending,
    displayName,
    displayVariant: faceIfKnown(displayName),
    headline: headlineFor(pending, scanningName, result.headline, winnerName),
    text: bodyTextFor(pending, result.waitingText, result.text, winnerName),
    ...cardFlags(pending, result.reward, scanningName),
  };
}

const MARK_CLASS = "flex aspect-square h-full items-center justify-center";

function SearchDots({ className }: { className?: string }) {
  return (
    <span
      className={cn("compare-search-dots inline-flex items-center gap-1", className)}
      aria-hidden
    >
      <span className="size-1.5 rounded-full bg-current" />
      <span className="size-1.5 rounded-full bg-current" />
      <span className="size-1.5 rounded-full bg-current" />
    </span>
  );
}

function WaitingStatus({
  label,
  accent,
}: {
  label: string;
  accent: CompareAccent;
}) {
  return (
    <Badge
      shape="pill"
      variant="ghost"
      className={cn(
        "border px-2.5 py-0.5",
        accentBgSoft(accent),
        accentText(accent),
        accent === "pow" ? "border-pow/25" : "border-stake/25",
      )}
    >
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          accent === "pow" ? "bg-pow" : "bg-stake",
          "motion-safe:animate-pulse",
        )}
        aria-hidden
      />
      {label}
    </Badge>
  );
}

function WaitingMark({ accent }: { accent: CompareAccent }) {
  return (
    <span className={cn(MARK_CLASS, "relative")}>
      <span
        className={cn(
          "compare-wait-ring absolute inset-[-18%] rounded-full border",
          accent === "pow" ? "border-pow/30" : "border-stake/30",
          accentBgSoft(accent),
        )}
        aria-hidden
      />
      <WaitingHourglass
        animated
        className={cn("relative size-full", accentText(accent))}
      />
    </span>
  );
}

/** Idle PoS mark: a gold lottery ticket with the Ethereum diamond. */
function StakeDrawTicket({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex aspect-square h-full items-center justify-center", className)}>
      <svg viewBox="0 0 72 72" className="size-full" aria-hidden>
        <defs>
          <linearGradient id="stake-ticket-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--stake)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--stake)" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        {/* Soft halo */}
        <circle cx="36" cy="36" r="30" fill="var(--stake)" fillOpacity="0.12" />
        {/* Sparkles */}
        <path d="M36 8v6M33 11h6" stroke="var(--stake)" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M54 16v4M52 18h4" stroke="var(--stake)" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        <path d="M18 18v4M16 20h4" stroke="var(--stake)" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        {/* Ticket body with side notches via path */}
        <path
          d="M16 22h18a4 4 0 0 1 4-4 4 4 0 0 1 4 4h14a4 4 0 0 1 4 4v6a3.5 3.5 0 1 0 0 8v6a4 4 0 0 1-4 4H42a4 4 0 0 1-4 4 4 4 0 0 1-4-4H16a4 4 0 0 1-4-4v-6a3.5 3.5 0 1 0 0-8v-6a4 4 0 0 1 4-4Z"
          fill="url(#stake-ticket-fill)"
        />
        {/* Perforation */}
        <path
          d="M36 24v24"
          stroke="var(--stake-foreground)"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="2.5 2.5"
          fill="none"
        />
        {/* Ethereum diamond */}
        <path d="M36 28 29.5 36.5 36 40.2 42.5 36.5Z" fill="var(--stake-foreground)" />
        <path d="M36 41.2 29.5 37.2 36 48 42.5 37.2Z" fill="var(--stake-foreground)" fillOpacity="0.72" />
      </svg>
    </span>
  );
}

function IdleStakeDraw() {
  return (
    <div
      className={cn(
        COMPARE_CARD_SHELL,
        "items-center justify-center gap-4 border-stake/30 bg-stake/5 @[28rem]/stage:gap-5",
      )}
      aria-label="Drawing a proposer based on stake"
    >
      <div className={cn(COMPARE_VISUAL_SLOT, "h-14 md:h-16 lg:h-20")}>
        <StakeDrawTicket />
      </div>
      <div className="flex w-full flex-col items-center justify-center gap-1 px-1">
        <p className="text-center text-body font-semibold text-foreground">
          Drawing a proposer
        </p>
        <p className="text-center caption text-muted-foreground">
          (based on{" "}
          <span className="rounded-sm bg-stake/20 px-1 py-0.5 font-medium text-stake">
            stake
          </span>
          )…
        </p>
      </div>
    </div>
  );
}

function RewardLine({ result }: { result: ConsensusResult }) {
  return (
    <>
      <div className="w-full border-t border-border" aria-hidden />
      <p className="flex items-center gap-2 text-foreground">
        <CoinsIcon className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
        {result.rewardLabel ? `${result.rewardLabel} ` : null}
        {result.reward}
      </p>
    </>
  );
}

export function CompareResultCard({
  result,
  accent,
  pending,
  idle = false,
  cyclePending = false,
  winnerName,
  followName,
}: CompareResultCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const cycle = useRevealCycle(cyclePending);
  const view = resolveCardView({
    result,
    accent,
    pending,
    cyclePending,
    winnerName,
    followName,
    cycleIsPending: cycle.pending,
  });

  if (idle && accent === "stake") {
    return <IdleStakeDraw />;
  }

  return (
    <div
      className={cn(
        COMPARE_CARD_SHELL,
        "items-center transition-[border-color,background-color] duration-300",
        view.pending
          ? cn(
              accentBgSoft(accent),
              accent === "pow" ? "border-pow/30" : "border-stake/30",
            )
          : "border-border bg-background/80",
      )}
    >
      <div className="flex min-h-6 w-full items-center justify-center">
        {view.pending && view.showHourglass ? (
          <WaitingStatus label={view.headline} accent={accent} />
        ) : (
          <p
            className={cn(
              "text-center caption font-medium",
              view.pending ? "text-muted-foreground" : accentText(accent),
            )}
          >
            {view.headline}
          </p>
        )}
      </div>
      <div
        className={cn(
          "grid w-full flex-1 justify-items-center gap-y-2",
          COMPARE_STAGE_ROWS,
        )}
      >
        <div className="min-h-6" aria-hidden />
        <div className={COMPARE_VISUAL_SLOT}>
          <AnimatePresence mode="popLayout" initial={false}>
            {view.showHourglass ? (
              <motion.span
                key="waiting"
                className={MARK_CLASS}
                {...popMotion(shouldReduceMotion, "scale(0.85)", "scale(1)")}
              >
                <WaitingMark accent={accent} />
              </motion.span>
            ) : (
              <motion.span
                key={view.displayName ?? "winner"}
                className={MARK_CLASS}
                {...popMotion(shouldReduceMotion, "scale(0.85)", "scale(1)")}
              >
                <WinnerIcon
                  variant={view.displayVariant}
                  accent={accent}
                  showTrophy={!view.pending}
                />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="flex min-h-6 w-full flex-col items-center justify-center gap-1.5 px-1">
          <p
            className={cn(
              "text-center",
              view.pending
                ? "text-body font-medium text-foreground"
                : "text-foreground",
            )}
          >
            {view.text}
          </p>
          {view.pending ? (
            <SearchDots className={cn("caption", accentText(accent))} />
          ) : null}
        </div>
        <div className="flex h-full flex-col items-center justify-center gap-1.5">
          <MiniChain accent={accent} pending={view.pending} />
          {view.pending ? (
            <p className="caption text-muted-foreground">Next block</p>
          ) : null}
        </div>
        <div className="flex h-full w-full flex-col items-center justify-center">
          <AnimatePresence initial={false}>
            {view.showReward ? (
              <motion.div
                key="reward"
                className="flex w-full flex-col items-center gap-3"
                {...popMotion(
                  shouldReduceMotion,
                  "translateY(6px)",
                  "translateY(0px)",
                )}
              >
                <RewardLine result={result} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
