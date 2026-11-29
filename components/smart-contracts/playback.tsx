"use client";

import { useEffect, useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export type PlaybackPhase = "idle" | "playing" | "paused" | "done";

export function useStepPlayback(count: number, stepMs: number, reduced: boolean) {
  const last = Math.max(0, count - 1);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<PlaybackPhase>("idle");

  useEffect(() => {
    if (reduced || phase !== "playing" || step >= last) return;
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, last));
    }, stepMs);
    return () => window.clearTimeout(timeout);
  }, [phase, step, last, reduced, stepMs]);

  useEffect(() => {
    if (reduced || phase !== "playing" || step < last) return;
    const timeout = window.setTimeout(() => setPhase("done"), stepMs);
    return () => window.clearTimeout(timeout);
  }, [phase, step, last, reduced, stepMs]);

  function toggle() {
    if (reduced) return;
    if (phase === "playing") {
      setPhase("paused");
      return;
    }
    if (phase === "done") {
      setStep(0);
      setPhase("playing");
      return;
    }
    setPhase("playing");
  }

  function replay() {
    setStep(0);
    setPhase(reduced ? "done" : "playing");
  }

  function select(next: number) {
    setStep(Math.max(0, Math.min(last, next)));
    setPhase(reduced ? "done" : "paused");
  }

  function reset() {
    setStep(0);
    setPhase("idle");
  }

  return { step, phase, last, toggle, replay, select, reset };
}

export function PlaybackControls({
  phase,
  reduced,
  onToggle,
  onReplay,
  playLabel = "Play",
}: {
  phase: PlaybackPhase;
  reduced: boolean;
  onToggle: () => void;
  onReplay: () => void;
  playLabel?: string;
}) {
  if (reduced) return null;
  const playing = phase === "playing";

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {phase === "done" ? null : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={playing ? PauseIcon : PlayIcon}
          aria-label={playing ? "Pause" : playLabel}
          onClick={onToggle}
          className="diagram-control"
        >
          <span className="diagram-chip-label">
            {playing ? "Pause" : playLabel}
          </span>
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        icon={RotateCcwIcon}
        aria-label="Replay"
        onClick={onReplay}
        disabled={phase === "idle"}
        className="diagram-control"
      >
        <span className="diagram-chip-label">Replay</span>
      </Button>
    </div>
  );
}
