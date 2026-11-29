"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { DiagramFrame, StableHeight } from "@/components/fundamentals/shell";
import { cn } from "@/lib/utils";

import { QuorumFlow, VOTE_TRAVEL_MS } from "./quorum-flow";
import {
  INITIAL_AGREEMENT,
  agreementView,
  quorumExplanation,
  quorumStatusSamples,
  quorumStatusWord,
  withAbstain,
  withVote,
  type AgreementState,
  type AgreementView,
  type ParticipantName,
  type Vote,
} from "./quorum-model";

const STATUS_CLASS = {
  pending: "border-border bg-surface text-foreground",
  accepted: "border-success/30 bg-success/10 text-foreground",
  rejected: "border-destructive/30 bg-destructive/10 text-foreground",
} as const;

const NOTE_CLASS =
  "rounded-lg border px-2.5 py-1.5 caption leading-snug text-pretty sm:px-3 sm:py-2 sm:text-sm";

const STATUS_SAMPLES = quorumStatusSamples().map((text) => (
  <p key={text} className={cn(NOTE_CLASS, STATUS_CLASS.pending)}>
    {text}
  </p>
));

export function QuorumAgree() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<AgreementState>(INITIAL_AGREEMENT);
  const [shown, setShown] = useState<AgreementState>(INITIAL_AGREEMENT);
  const view = agreementView(shown);
  const explanation = quorumExplanation(shown, view);
  const statusWord = quorumStatusWord(view);

  useEffect(() => {
    if (reduce) {
      setShown(state);
      return;
    }
    const timer = window.setTimeout(() => setShown(state), VOTE_TRAVEL_MS);
    return () => window.clearTimeout(timer);
  }, [reduce, state]);

  const vote = useCallback((name: ParticipantName, choice: Vote) => {
    setState((current) => withVote(current, name, choice));
  }, []);
  const abstain = useCallback((name: ParticipantName) => {
    setState((current) => withAbstain(current, name));
  }, []);
  const reset = useCallback(() => {
    setState(INITIAL_AGREEMENT);
    setShown(INITIAL_AGREEMENT);
  }, []);

  return (
    <DiagramFrame label="Can the group agree?" className="gap-2 sm:gap-3">
      <div className="@container flex min-w-0 flex-col gap-1.5 sm:gap-2">
        <QuorumFlow
          state={state}
          shown={shown}
          reduce={reduce === true}
          onVote={vote}
          onAbstain={abstain}
          onReset={reset}
        />
        <StatusNote
          reduce={reduce === true}
          statusWord={statusWord}
          explanation={explanation}
          status={view.status}
        />
      </div>
    </DiagramFrame>
  );
}

function StatusNote({
  reduce,
  statusWord,
  explanation,
  status,
}: {
  reduce: boolean;
  statusWord: string;
  explanation: string;
  status: AgreementView["status"];
}) {
  return (
    <StableHeight samples={STATUS_SAMPLES}>
      <motion.p
        key={explanation}
        role="status"
        className={cn(NOTE_CLASS, STATUS_CLASS[status])}
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.25 }}
      >
        <span className="font-medium">{statusWord}. </span>
        {explanation}
      </motion.p>
    </StableHeight>
  );
}
