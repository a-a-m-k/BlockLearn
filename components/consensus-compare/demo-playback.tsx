"use client";

import { useCallback, useId, useState } from "react";
import { CircleCheckIcon, LoaderCircleIcon, PlayIcon, RefreshCwIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { accentBgSoft, accentFill, accentText } from "./compare-layout";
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
      label: "Running",
      hint: "Watch how this method picks the next block.",
      Icon: LoaderCircleIcon,
    };
  }
  if (hasPlayed) {
    return {
      label: "Complete",
      hint: "Play again to watch the selection once more.",
      Icon: CircleCheckIcon,
    };
  }
  return {
    label: "Ready",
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
    <div className="relative flex flex-col gap-2 border-b border-border px-4 py-3 sm:gap-2.5 sm:py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="caption font-medium tracking-[0.16em] text-brand uppercase">
              Live demo
            </p>
            <Badge
              shape="pill"
              variant="ghost"
              icon={status.Icon}
              iconClassName={cn(
                playing && "motion-safe:animate-spin",
                accentText(accent),
              )}
              className={cn(
                "border px-2.5 py-0.5",
                accentBgSoft(accent),
                accentText(accent),
                accent === "pow" ? "border-pow/25" : "border-stake/25",
              )}
            >
              {status.label}
            </Badge>
          </div>
          <p
            id={hintId}
            className="caption text-pretty text-muted-foreground max-sm:sr-only"
            aria-live="polite"
          >
            {status.hint}
          </p>
        </div>

        <Button
          type="button"
          variant={hasPlayed ? "outline" : "default"}
          size="default"
          icon={hasPlayed ? RefreshCwIcon : PlayIcon}
          disabled={playing}
          title={status.hint}
          aria-describedby={hintId}
          onClick={onPlay}
          className="shrink-0"
        >
          {playing ? "Running…" : hasPlayed ? "Replay" : "Play demo"}
        </Button>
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
