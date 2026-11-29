"use client";

import { useEffect, useState } from "react";
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PlaybackPhase = "idle" | "playing" | "paused" | "done";

export function useStepPlayback(
  count: number,
  stepMs: number,
  reduced: boolean,
) {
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
  mobileLabels = false,
}: {
  phase: PlaybackPhase;
  reduced: boolean;
  onToggle: () => void;
  onReplay: () => void;
  playLabel?: string;
  mobileLabels?: boolean;
}) {
  if (reduced) return null;
  const playing = phase === "playing";
  const controlClass = cn(
    "diagram-control",
    "min-w-0",
    mobileLabels && "h-(--size-control-sm) w-auto px-(--spacing-control-px)",
  );

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
      {phase === "done" ? null : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={playing ? PauseIcon : PlayIcon}
          aria-label={playing ? "Pause" : playLabel}
          onClick={onToggle}
          className={controlClass}
        >
          <span className={mobileLabels ? "" : "diagram-chip-label"}>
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
        className={controlClass}
      >
        <span className={mobileLabels ? "" : "diagram-chip-label"}>Replay</span>
      </Button>
    </div>
  );
}

export function ActionControl({
  label,
  icon,
  onClick,
  variant = "default",
  disabled = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: "default" | "outline" | "ghost";
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      icon={icon}
      className="diagram-control shrink-0"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="diagram-chip-label">{label}</span>
    </Button>
  );
}
