"use client";

import { useEffect, useRef, useState } from "react";
import { CoinsIcon, HourglassIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { CompareResultCard } from "./result-card";
import { COMPARE_CARD_SHELL, CompareSplit } from "./compare-layout";
import { springHighlight } from "./motion";
import { REVEAL_WAIT_MS } from "./reveal-cycle";
import {
  advanceStakeHighlight,
  selectedIndex,
  stakeAmountLabel,
  stakeSnapshot,
  stakeStatusLabel,
  validatorMood,
} from "./stake-model";
import type { CompareAccent, ConsensusMethod, ConsensusResult } from "./types";

type Validators = NonNullable<ConsensusMethod["validators"]>;

function useStakeHighlight(
  validators: Validators,
  playing: boolean,
  done: boolean,
  onComplete?: () => void,
) {
  const shouldReduceMotion = useReducedMotion();
  const winnerIndex = selectedIndex(validators);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [locked, setLocked] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const snapshot = stakeSnapshot({
      playing,
      done,
      reduceMotion: Boolean(shouldReduceMotion),
      validators,
      revealWaitMs: REVEAL_WAIT_MS,
    });

    if (snapshot.mode !== "walking") {
      setHighlightedIndex(snapshot.highlightedIndex);
      setLocked(snapshot.locked);
      return;
    }

    let stepId = 0;
    let index: number = snapshot.highlightedIndex;

    setLocked(snapshot.locked);
    setHighlightedIndex(snapshot.highlightedIndex);

    const tick = () => {
      const next = advanceStakeHighlight(index, validators.length, winnerIndex);
      index = next.highlightedIndex;
      setHighlightedIndex(next.highlightedIndex);
      setLocked(next.locked);
      if (next.finished) {
        onCompleteRef.current?.();
        return;
      }
      stepId = window.setTimeout(tick, snapshot.stepMs);
    };

    stepId = window.setTimeout(tick, snapshot.stepMs);

    return () => {
      window.clearTimeout(stepId);
    };
  }, [done, playing, shouldReduceMotion, validators, winnerIndex]);

  return {
    highlightedIndex,
    locked,
    pending: playing && !locked && !shouldReduceMotion && !done,
    winnerName: validators[winnerIndex]?.name,
  };
}

export function StakeVisual({
  title,
  validators,
  result,
  accent,
  playing = false,
  done = false,
  idle = false,
  onComplete,
}: {
  title?: string;
  validators: Validators;
  result: ConsensusResult;
  accent: CompareAccent;
  playing?: boolean;
  done?: boolean;
  idle?: boolean;
  onComplete?: () => void;
}) {
  const selection = useStakeHighlight(
    validators,
    playing,
    done,
    onComplete,
  );

  return (
    <CompareSplit
      start={
        <ValidatorsPanel
          title={title}
          validators={validators}
          highlightedIndex={selection.highlightedIndex}
          locked={selection.locked}
          idle={idle}
        />
      }
      end={
        <CompareResultCard
          result={result}
          accent={accent}
          pending={selection.pending}
          idle={idle}
          winnerName={selection.winnerName}
          followName={validators[selection.highlightedIndex]?.name}
        />
      }
    />
  );
}

function ValidatorsPanel({
  title,
  validators,
  highlightedIndex,
  locked = false,
  idle = false,
}: {
  title?: string;
  validators: Validators;
  highlightedIndex?: number;
  locked?: boolean;
  idle?: boolean;
}) {
  const winnerIndex = selectedIndex(validators);

  return (
    <div
      className={cn(
        COMPARE_CARD_SHELL,
        "gap-2 @max-[20rem]/stage:gap-1.5 @[28rem]/stage:gap-3",
      )}
    >
      {title ? (
        <p className="min-h-6 text-center caption font-medium text-muted-foreground @max-[20rem]/stage:min-h-0 @max-[20rem]/stage:text-sm @max-[20rem]/stage:leading-tight">
          {title}
        </p>
      ) : null}
      <div className="grid flex-1 grid-cols-3 items-start gap-x-1.5 gap-y-1.5 @max-[20rem]/stage:gap-1 @[28rem]/stage:gap-x-3 @[28rem]/stage:gap-y-2">
        {validators.map((validator, index) => (
          <ValidatorCard
            key={validator.name}
            validator={validator}
            active={highlightedIndex === index}
            selected={locked && index === winnerIndex}
            locked={locked}
            idle={idle}
          />
        ))}
      </div>
    </div>
  );
}

function ValidatorCard({
  validator,
  active,
  selected,
  locked,
  idle,
}: {
  validator: Validators[number];
  active: boolean;
  selected: boolean;
  locked: boolean;
  idle: boolean;
}) {
  const emphasized = active || selected;
  const nameClass = emphasized ? "text-stake" : "text-foreground";
  const stakeClass = emphasized || idle ? "text-stake" : "text-foreground";

  return (
    <motion.div
      className={cn(
        "flex flex-col items-center gap-1 rounded-lg px-0.5 py-1 @max-[20rem]/stage:gap-0.5 sm:gap-1.5 sm:px-1",
        selected && "bg-brand/8",
      )}
      initial={false}
      animate={{
        transform: emphasized ? "scale(1.06)" : "scale(1)",
        opacity: locked && !selected ? 0.55 : 1,
      }}
      transition={springHighlight}
    >
      <p
        className={cn(
          "text-sm font-medium leading-tight sm:text-body sm:leading-[inherit]",
          nameClass,
        )}
      >
        {validator.name}
      </p>
      <div
        className={cn(
          FACE_CHROME_CLASS,
          "size-9 @max-[20rem]/stage:size-8 sm:size-12",
          emphasized && "border-stake",
        )}
      >
        <LedgerPersonFace
          variant={faceFor(validator.name)}
          mood={validatorMood({ selected, locked, active })}
          className={FACE_INSET_CLASS}
        />
      </div>
      <CoinsIcon
        className={cn(
          "size-4 @max-[20rem]/stage:size-3.5 sm:size-5",
          idle || emphasized ? "text-stake" : "text-muted-foreground",
        )}
        strokeWidth={1.25}
        aria-hidden
      />
      <p
        className={cn(
          "text-sm font-semibold tabular-nums leading-none sm:text-body",
          stakeClass,
        )}
      >
        {stakeAmountLabel(validator.stake)}
      </p>
      <ValidatorStatus idle={idle} emphasized={emphasized} />
    </motion.div>
  );
}

function ValidatorStatus({
  idle,
  emphasized,
}: {
  idle: boolean;
  emphasized: boolean;
}) {
  const label = stakeStatusLabel(idle);

  if (idle) {
    return (
      <Badge
        shape="pill"
        variant="ghost"
        title={label}
        className="mt-0.5 h-auto max-w-full border border-stake/25 bg-stake/10 px-1.5 py-1 text-center text-[0.625rem] leading-[1.15] font-medium whitespace-normal text-stake @max-[20rem]/stage:px-1 sm:px-2 sm:text-chrome-meta"
      >
        <HourglassIcon className="size-2.5 shrink-0 sm:size-3" aria-hidden />
        <span className="min-w-0 text-balance">{label}</span>
      </Badge>
    );
  }

  return (
    <p
      className={cn(
        "caption @max-[20rem]/stage:text-[0.6875rem] @max-[20rem]/stage:leading-tight",
        emphasized ? "text-stake" : "text-muted-foreground",
      )}
    >
      {label}
    </p>
  );
}
