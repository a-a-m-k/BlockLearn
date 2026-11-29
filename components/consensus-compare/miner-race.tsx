"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon, FingerprintIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
  type FaceMood,
  type FaceVariant,
} from "@/components/ledger/person-face";
import { cn } from "@/lib/utils";

import {
  COMPARE_STAGE_LABEL,
  CompareSplit,
  accentBgSoft,
  accentBorder,
  accentFill,
  accentText,
} from "./compare-layout";
import { CompareResultCard } from "./result-card";
import { popMotion } from "./motion";
import type { CompareAccent, ConsensusMiners, ConsensusResult } from "./types";
import {
  hashWindow,
  MINER_HASH_WAITING,
  MINER_NONCE_PLACEHOLDER,
  minerAttemptLabel,
  minerMood,
  minerWon,
  participantNonce,
  raceSnapshot,
  settleRaceHashes,
  tickRaceHashes,
} from "./miner-race-model";
import { HASH_TICK_MS, REVEAL_WAIT_MS } from "./reveal-cycle";

function HashWithMiddleDots({
  head,
  tail,
  className,
}: {
  head: string;
  tail: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 max-w-full items-center justify-center",
        className,
      )}
    >
      <span className="min-w-0 overflow-hidden whitespace-nowrap">{head}</span>
      <span className="shrink-0">...</span>
      <span className="shrink-0">{tail}</span>
    </span>
  );
}

export function PowRaceVisual({
  title,
  miners,
  result,
  accent,
  playing = false,
  done = false,
  onComplete,
}: {
  title?: string;
  miners: ConsensusMiners;
  result: ConsensusResult;
  accent: CompareAccent;
  playing?: boolean;
  done?: boolean;
  onComplete?: () => void;
}) {
  const [solved, setSolved] = useState(false);
  const winnerName = miners.find((miner) => miner.solved)?.name;

  return (
    <CompareSplit
      start={
        <MinerRace
          title={title}
          miners={miners}
          accent={accent}
          playing={playing}
          done={done}
          onSolvedChange={setSolved}
          onComplete={onComplete}
        />
      }
      end={
        <CompareResultCard
          result={result}
          accent={accent}
          pending={playing && !done && !solved}
          winnerName={winnerName}
        />
      }
    />
  );
}

function MinerRace({
  title,
  miners,
  accent,
  playing = false,
  done = false,
  onSolvedChange,
  onComplete,
}: {
  title?: string;
  miners: ConsensusMiners;
  accent: CompareAccent;
  playing?: boolean;
  done?: boolean;
  onSolvedChange?: (solved: boolean) => void;
  onComplete?: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const onSolvedRef = useRef(onSolvedChange);
  onSolvedRef.current = onSolvedChange;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [phase, setPhase] = useState<"mining" | "solved">("mining");
  const [hashes, setHashes] = useState(() => tickRaceHashes(miners, 0));
  const [tick, setTick] = useState<number | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    const snapshot = raceSnapshot(
      { playing, done, reduceMotion: Boolean(shouldReduceMotion) },
      miners,
    );

    if (snapshot.mode !== "racing") {
      if (snapshot.mode === "idle") tickRef.current = null;
      setPhase(snapshot.phase);
      setHashes(snapshot.hashes);
      setTick(snapshot.mode === "instant" ? tickRef.current : null);
      onSolvedRef.current?.(snapshot.announcedSolved);
      return;
    }

    let nonce = 0;
    let intervalId = 0;

    const tickAttempt = () => {
      nonce += 1;
      tickRef.current = nonce;
      setTick(nonce);
      setHashes(tickRaceHashes(miners, nonce));
    };

    setPhase(snapshot.phase);
    onSolvedRef.current?.(snapshot.announcedSolved);
    tickAttempt();
    intervalId = window.setInterval(tickAttempt, HASH_TICK_MS);

    const raceId = window.setTimeout(() => {
      window.clearInterval(intervalId);
      setHashes((current) => settleRaceHashes(miners, current));
      setPhase("solved");
      onSolvedRef.current?.(true);
      onCompleteRef.current?.();
    }, REVEAL_WAIT_MS);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(raceId);
    };
  }, [done, miners, playing, shouldReduceMotion]);

  const solved = phase === "solved";
  const idle = !playing && !done && !shouldReduceMotion;
  const winClass = cn(accentBorder(accent), accentText(accent));

  return (
    <div
      className={cn(
        "@container/stage flex size-full min-w-0 flex-col rounded-lg border border-border bg-background/80",
        "min-h-0 gap-2 overflow-x-clip px-3 py-3 max-md:min-h-[15.5rem]",
        "md:gap-2.5 md:px-3.5 md:py-3",
        "lg:@[28rem]/stage:gap-3 lg:@[28rem]/stage:px-4 lg:@[28rem]/stage:py-4",
      )}
    >
      {title ? (
        <p className="min-h-6 text-center caption font-medium text-muted-foreground @max-[20rem]/stage:min-h-0 @max-[20rem]/stage:text-sm @max-[20rem]/stage:leading-tight">
          {title}
        </p>
      ) : null}
      <div
        className={cn(
          "grid min-w-0 flex-1 grid-cols-3 items-start gap-x-2 gap-y-1.5 @max-[20rem]/stage:items-stretch",
          "md:gap-x-2.5",
          "@[20rem]/stage:gap-x-3 @[20rem]/stage:gap-y-1.5",
          "@[20rem]/stage:grid-rows-[minmax(1.5rem,auto)_auto_minmax(1.5rem,auto)_minmax(2rem,auto)_minmax(1.5rem,auto)]",
        )}
      >
        {miners.map((miner, index) => (
          <MinerColumn
            key={miner.name}
            miner={miner}
            hash={hashes[index] ?? miner.hash}
            nonce={tick == null ? null : participantNonce(tick, index)}
            accent={accent}
            solved={solved}
            idle={idle}
            winClass={winClass}
            reduced={shouldReduceMotion}
          />
        ))}
      </div>
    </div>
  );
}

function MinerResultMark({
  solved,
  won,
  reduced,
}: {
  solved: boolean;
  won: boolean;
  reduced: boolean | null;
}) {
  if (!solved) return null;

  return (
    <motion.span
      key={won ? "check" : "x"}
      className="flex"
      {...popMotion(reduced, "scale(0.5)", "scale(1)")}
    >
      {won ? (
        <CheckIcon className="size-3" aria-hidden />
      ) : (
        <XIcon className="size-3" aria-hidden />
      )}
    </motion.span>
  );
}

const SWAP_CLASS =
  "col-start-1 row-start-1 flex min-w-0 max-w-full items-center justify-center transition-opacity duration-200 ease-out";

/** Trims the line box so an icon centers on the letters, not the font leading. */
const ICON_LABEL =
  "min-w-0 [text-box:trim-both_cap_alphabetic]";

/** Two copies stay mounted so the slot keeps one size. Only opacity changes. */
function FadeSwap({
  showFirst,
  first,
  second,
  className,
}: {
  showFirst: boolean;
  first: ReactNode;
  second: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("grid w-full min-w-0 justify-items-center", className)}>
      <span
        className={cn(
          SWAP_CLASS,
          showFirst ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!showFirst}
      >
        {first}
      </span>
      <span
        className={cn(
          SWAP_CLASS,
          showFirst ? "pointer-events-none opacity-0" : "opacity-100",
        )}
        aria-hidden={showFirst}
      >
        {second}
      </span>
    </span>
  );
}

/** Static stand-in for the outcome line. Same footprint as the status text. */
function IdleOutcomeMark() {
  return (
    <span
      aria-hidden
      className="inline-flex max-w-full min-w-0 items-center justify-center gap-1.5 text-muted-foreground @max-[20rem]/stage:gap-1"
    >
      <FingerprintIcon className="size-3.5 shrink-0 @max-[20rem]/stage:size-3" strokeWidth={1.5} aria-hidden />
      <span className={cn(ICON_LABEL, "font-mono tracking-[0.3em]")} aria-hidden>
        ····
      </span>
    </span>
  );
}

function MinerStatusLine({
  status,
  solved,
  won,
  accent,
}: {
  status: string;
  solved: boolean;
  won: boolean;
  accent: CompareAccent;
}) {
  return (
    <p
      className={cn(
        "flex h-full w-full min-w-0 items-center justify-center px-0.5 caption transition-colors duration-200",
        "@max-[20rem]/stage:order-3 @max-[20rem]/stage:h-auto @max-[20rem]/stage:text-[0.6875rem] @max-[20rem]/stage:leading-tight",
        won ? accentText(accent) : "text-muted-foreground",
      )}
      aria-live="polite"
    >
      <FadeSwap
        showFirst={!solved}
        first={<IdleOutcomeMark />}
        second={
          <span className={cn(ICON_LABEL, "truncate text-center")}>{status}</span>
        }
      />
    </p>
  );
}

function MinerColumn({
  miner,
  hash,
  nonce,
  accent,
  solved,
  idle,
  winClass,
  reduced,
}: {
  miner: ConsensusMiners[number];
  hash: string;
  nonce: number | null;
  accent: CompareAccent;
  solved: boolean;
  idle: boolean;
  winClass: string;
  reduced: boolean | null;
}) {
  const won = minerWon(solved, miner.solved);
  const searching = !idle && !solved;
  const nameClass = won ? accentText(accent) : "text-foreground";
  const tryingClass = idle ? accentText(accent) : "text-muted-foreground";
  const hashClass = won
    ? cn(winClass, accentBgSoft(accent))
    : "border-border text-muted-foreground";

  return (
    <div
      className={cn(
        "grid min-w-0 justify-items-center gap-y-1",
        "@max-[20rem]/stage:flex @max-[20rem]/stage:h-full @max-[20rem]/stage:flex-col @max-[20rem]/stage:items-center @max-[20rem]/stage:justify-between @max-[20rem]/stage:gap-1",
        "md:gap-y-0.5",
        "@[20rem]/stage:row-span-5 @[20rem]/stage:grid-rows-subgrid",
      )}
    >
      <p
        className={cn(
          COMPARE_STAGE_LABEL,
          "h-full w-full justify-center text-center font-medium",
          "@max-[20rem]/stage:order-2 @max-[20rem]/stage:h-auto @max-[20rem]/stage:px-0",
          nameClass,
        )}
      >
        {miner.name}
      </p>
      <div
        className="flex w-full items-center justify-center @max-[20rem]/stage:order-1 @max-[20rem]/stage:h-9 md:h-12 @[20rem]/stage:h-14 @[32rem]/stage:h-20"
      >
        <MinerFace
          variant={faceFor(miner.name)}
          mood={minerMood(solved, miner.solved)}
          searching={searching}
          won={won}
          accent={accent}
        />
      </div>
      <div
        className={cn(
          "flex h-full w-full min-w-0 flex-col items-center justify-center px-0.5 caption transition-colors duration-200",
          "@max-[20rem]/stage:order-4 @max-[20rem]/stage:h-auto",
          tryingClass,
        )}
      >
        <div className="flex h-6 w-full min-w-0 items-center justify-center @max-[20rem]/stage:hidden">
          <FadeSwap
            showFirst={idle}
            first={
              <span className="min-w-0 truncate text-center">
                {minerAttemptLabel(true, miner.trying)}
              </span>
            }
            second={
              <span className="min-w-0 truncate text-center">
                {minerAttemptLabel(false, miner.trying)}
              </span>
            }
          />
        </div>
        <FadeSwap
          className="h-6 font-mono tabular-nums @max-[20rem]/stage:h-4 @max-[20rem]/stage:text-[0.6875rem]"
          showFirst={!solved && nonce == null}
          first={
            <span className="tracking-[0.2em] whitespace-nowrap text-muted-foreground @max-[20rem]/stage:tracking-normal">
              {MINER_NONCE_PLACEHOLDER}
            </span>
          }
          second={
            <span className={cn("min-w-0 truncate whitespace-nowrap", nonce == null && "invisible")}>
              nonce {nonce ?? 0}
            </span>
          }
        />
      </div>
      <div className="flex h-full w-full min-w-0 items-center justify-center @max-[20rem]/stage:order-5 @max-[20rem]/stage:h-auto">
        <MinerHashBadge hash={hash} idle={idle} className={hashClass}>
          {solved ? (
            <AnimatePresence>
              <MinerResultMark
                solved={solved}
                won={miner.solved}
                reduced={reduced}
              />
            </AnimatePresence>
          ) : null}
        </MinerHashBadge>
      </div>
      <MinerStatusLine
        status={miner.status}
        solved={solved}
        won={won}
        accent={accent}
      />
    </div>
  );
}

function MinerHashBadge({
  hash,
  idle,
  className,
  children,
}: {
  hash: string;
  idle: boolean;
  className?: string;
  children: ReactNode;
}) {
  // Column width is ~1/3 of the stage — size the preview from the stage
  // container, not the viewport, or the long hash overlaps the waiting label.
  const compact = hashWindow(hash, 3, 3);
  const roomy = hashWindow(hash, 5, 5);

  return (
    <p
      className={cn(
        "flex h-full w-full min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-md border px-1 py-0.5 font-mono caption transition-colors duration-200 sm:px-1.5",
        "@max-[20rem]/stage:gap-1 @max-[20rem]/stage:px-1 @max-[20rem]/stage:text-[0.6875rem]",
        idle && "bg-pow/[0.04]",
        className,
      )}
    >
      <span className="inline-flex max-w-full min-w-0 items-center justify-center gap-1.5">
        <FingerprintIcon
          className={cn(
            "size-3 shrink-0 transition-colors duration-200 @max-[20rem]/stage:size-2.5",
            idle ? "text-muted-foreground" : "text-current",
          )}
          strokeWidth={1.75}
          aria-hidden
        />
        <FadeSwap
          className="min-w-0"
          showFirst={idle}
          first={
            <span
              className={cn(
                ICON_LABEL,
                "min-w-0 truncate font-sans leading-none text-muted-foreground",
              )}
            >
              <span className="@max-[22rem]/stage:hidden">{MINER_HASH_WAITING}</span>
              <span className="hidden @max-[22rem]/stage:inline" aria-hidden>
                ···
              </span>
            </span>
          }
          second={
            <span className="inline-flex min-w-0 max-w-full">
              <HashWithMiddleDots
                head={compact.head}
                tail={compact.tail}
                className="inline-flex @[28rem]/stage:hidden"
              />
              <HashWithMiddleDots
                head={roomy.head}
                tail={roomy.tail}
                className="hidden @[28rem]/stage:inline-flex"
              />
            </span>
          }
        />
        {children ? (
          <span className="hidden shrink-0 items-center justify-center sm:flex">
            {children}
          </span>
        ) : null}
      </span>
    </p>
  );
}

function MinerFace({
  variant,
  mood,
  searching,
  won,
  accent,
}: {
  variant: FaceVariant;
  mood: FaceMood;
  searching: boolean;
  won: boolean;
  accent: CompareAccent;
}) {
  return (
    <div
      className="relative size-9 md:size-10 @[20rem]/stage:size-12 @[28rem]/stage:size-14"
      aria-hidden
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-0 rounded-full border-2",
          searching &&
            "border-pow/25 border-t-pow motion-safe:animate-spin",
          won && cn("border-current bg-pow/10", accentText(accent)),
          !searching && !won && "border-transparent",
        )}
      />
      <div className={cn(FACE_CHROME_CLASS, "absolute inset-[3px]")}>
        <LedgerPersonFace
          variant={variant}
          mood={mood}
          className={FACE_INSET_CLASS}
        />
      </div>
      {won ? (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full md:size-4 @[20rem]/stage:size-4 @[28rem]/stage:size-5",
            accentFill(accent),
          )}
        >
          <CheckIcon className="size-2.5" strokeWidth={2.75} aria-hidden />
        </span>
      ) : null}
    </div>
  );
}
