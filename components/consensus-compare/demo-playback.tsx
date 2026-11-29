"use client";

import { useCallback, useId, useState } from "react";
import { CircleCheckIcon, LoaderCircleIcon, PlayIcon, RefreshCwIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { accentFill } from "./compare-layout";
import { REVEAL_WAIT_MS } from "./reveal-cycle";
import type { CompareAccent } from "./types";

export function useDemoPlayback() {
  const shouldReduceMotion = useReducedMotion();
  const reducedMotion = Boolean(shouldReduceMotion);
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");

  const play = useCallback(() => {
    if (reducedMotion || phase === "playing") return;
    setPhase("playing");
  }, [phase, reducedMotion]);

  const complete = useCallback(() => {
    setPhase("done");
  }, []);

  const reset = useCallback(() => {
    setPhase("idle");
  }, []);

  return {
    reducedMotion,
    playing: !reducedMotion && phase === "playing",
    idle: !reducedMotion && phase === "idle",
    done: reducedMotion || phase === "done",
    hasPlayed: phase === "done",
    play,
    complete,
    reset,
  };
}

function statusCopy(playing: boolean, hasPlayed: boolean) {
  if (playing) {
    return {
      hint: "Watch how this method picks the next block.",
      Icon: LoaderCircleIcon,
    };
  }
  if (hasPlayed) {
    return {
      hint: "Play again to watch the selection once more.",
      Icon: CircleCheckIcon,
    };
  }
  return {
    hint: "Press Play demo to see how this method picks the next block.",
    Icon: PlayIcon,
  };
}

export function DemoPlaybackBar({
  playing,
  hasPlayed,
  reducedMotion,
  onPlay,
  accent,
}: {
  playing: boolean;
  hasPlayed: boolean;
  reducedMotion: boolean;
  onPlay: () => void;
  accent: CompareAccent;
}) {
  const hintId = useId();
  const status = statusCopy(playing, hasPlayed);

  if (reducedMotion) {
    return (
      <div className="border-b border-border px-4 py-3">
        <p className="caption text-muted-foreground">
          Animation is off, so this shows the finished result.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-2 border-b border-border px-3 py-2.5 sm:px-4 sm:py-3">
      <p className="min-h-6 caption font-medium text-muted-foreground">Live demo</p>
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <p
          id={hintId}
          className="min-w-0 flex-1 caption text-pretty text-muted-foreground"
          aria-live="polite"
        >
          {status.hint}
        </p>
        <div className="flex shrink-0 items-center">
          <Button
            type="button"
            variant={hasPlayed ? "outline" : "default"}
            size="sm"
            icon={hasPlayed ? RefreshCwIcon : PlayIcon}
            iconClassName={cn(playing && "motion-safe:animate-spin")}
            disabled={playing}
            title={status.hint}
            aria-describedby={hintId}
            onClick={onPlay}
            className="h-9 rounded-lg px-3 sm:h-10 sm:rounded-xl sm:px-4"
          >
            {playing ? "Running..." : hasPlayed ? "Replay" : "Play demo"}
          </Button>
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-muted"
        aria-hidden
      >
        {playing ? (
          <motion.div
            key="demo-progress"
            className={cn("h-full origin-left", accentFill(accent))}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: REVEAL_WAIT_MS / 1000,
              ease: "linear",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
