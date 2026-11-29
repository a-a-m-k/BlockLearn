"use client";

import { useEffect, useId, useState } from "react";
import { InfoIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";
import { Button } from "@/components/ui/button";

import { SharedHistoryFlow, SharedHistoryTimeline } from "./shared-history-flow";
import {
  ILLUSTRATION_NOTE,
  createSharedHistoryState,
  phaseAnnouncement,
  simulationBeats,
  stepSharedHistory,
  type SharedHistoryState,
} from "./shared-history-model";

export function SharedHistory() {
  const reduce = useReducedMotion();
  const statusId = useId();
  const [runId, setRunId] = useState(0);
  const [state, setState] = useState<SharedHistoryState>(createSharedHistoryState);
  const finished = state.proposal === "accepted";
  const running = runId > 0 && !finished;

  useEffect(() => {
    if (runId === 0 || reduce === null) return;

    setState(createSharedHistoryState());
    const beats = simulationBeats();
    const timers = beats.map((beat, index) =>
      window.setTimeout(
        () => {
          setState((current) => stepSharedHistory(current, beat.action));
        },
        reduce ? index * 140 : beat.at,
      ),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduce, runId]);

  function play() {
    setState(createSharedHistoryState());
    setRunId((id) => id + 1);
  }

  const label = finished ? "Replay" : "Play";

  return (
    <DiagramFrame
      label="Four copies check one proposed update"
      className="gap-0 p-3 sm:p-4"
    >
      <div className="@container flex min-w-0 flex-col gap-3" aria-busy={running}>
        <div className="flex flex-col gap-2.5 border-b border-border pb-3">
          <div className="flex items-center justify-between gap-2">
            <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
              Shared history check
            </p>
            <Button
              type="button"
              size="sm"
              icon={finished ? RotateCcwIcon : PlayIcon}
              onClick={play}
              disabled={running || reduce === null}
              aria-describedby={statusId}
              className="min-h-10 px-3.5"
            >
              {label}
            </Button>
          </div>
          <p id={statusId} className="caption max-w-[36ch] text-pretty text-muted-foreground @[23rem]:max-w-none">
            Alice proposes one update. Each copy checks it on its own.
          </p>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {phaseAnnouncement(state)}
        </p>
        <div className="@[42rem]:hidden">
          <SharedHistoryTimeline state={state} />
        </div>
        <SharedHistoryFlow state={state} className="hidden @[42rem]:grid" />
        <p className="flex items-start gap-2 rounded-xl bg-accent px-3 py-2.5 caption text-pretty text-muted-foreground">
          <InfoIcon className="mt-0.5 size-icon shrink-0 text-brand-text" aria-hidden />
          <span>{ILLUSTRATION_NOTE}</span>
        </p>
      </div>
    </DiagramFrame>
  );
}
