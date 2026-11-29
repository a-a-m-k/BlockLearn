"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { animate, useMotionValue } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  CONFIRM_BLOCKS,
  PROTOCOL_NOTE,
  STORY,
  TIMELINE,
  frameAt,
  type StoryFrame,
} from "./competing-histories-model";
import { TOTAL_SEC, type Status } from "./competing-histories-layout";
import {
  ConfirmationMeter,
  ReducedStory,
  StoryProgress,
  visibleEnough,
} from "./competing-histories-chrome";
import { MobileFork, StoryScene } from "./competing-histories-scene";

export function CompetingHistories() {
  const rootRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const runRef = useRef(0);
  const reducedRef = useRef(false);
  const progress = useMotionValue(0);
  const [reduced, setReduced] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [inView, setInView] = useState(false);
  const [frame, setFrame] = useState<StoryFrame>({
    phase: "shared",
    confirmations: 0,
  });

  const playFrom = useCallback(
    (from: number) => {
      if (reducedRef.current) return;
      const start = Math.min(1, Math.max(0, from));
      runRef.current += 1;
      const run = runRef.current;
      controlsRef.current?.stop();
      progress.set(start);
      if (start >= 1) {
        setStatus("done");
        return;
      }
      setStatus("playing");
      controlsRef.current = animate(progress, 1, {
        duration: Math.max(0.05, (1 - start) * TOTAL_SEC),
        ease: "linear",
        onComplete: () => {
          if (runRef.current !== run) return;
          setStatus("done");
        },
      });
    },
    [progress],
  );

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const on = media.matches;
      reducedRef.current = on;
      setReduced((current) => (current === on ? current : on));
      if (!on) return;
      runRef.current += 1;
      controlsRef.current?.stop();
      progress.set(1);
      setStatus("done");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [progress]);

  useLayoutEffect(() => {
    const apply = (value: number) => {
      const next = frameAt(value * TIMELINE.total);
      setFrame((current) =>
        current.phase === next.phase && current.confirmations === next.confirmations
          ? current
          : next,
      );
    };
    apply(progress.get());
    return progress.on("change", apply);
  }, [progress]);

  useEffect(() => {
    return () => {
      runRef.current += 1;
      controlsRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(visibleEnough(entry));
      },
      { threshold: [0, 0.15, 0.35] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (reduced) {
      controlsRef.current?.stop();
      progress.set(1);
      return;
    }
    if (!inView) {
      if (status === "playing") controlsRef.current?.pause();
      return;
    }
    if (status === "idle") {
      playFrom(progress.get());
      return;
    }
    if (status === "playing") {
      const controls = controlsRef.current;
      if (controls && controls.state !== "finished") controls.play();
      else if (progress.get() < 1) playFrom(progress.get());
    }
  }, [inView, playFrom, progress, reduced, status]);

  function pause() {
    if (status !== "playing") return;
    controlsRef.current?.pause();
    setStatus("paused");
  }

  function play() {
    if (reduced || status === "done" || status === "playing") return;
    if (status === "idle") {
      playFrom(0);
      return;
    }
    const controls = controlsRef.current;
    if (controls && controls.state === "paused") {
      setStatus("playing");
      controls.play();
      return;
    }
    playFrom(progress.get());
  }

  function replay() {
    if (reduced) return;
    playFrom(0);
  }

  function skip() {
    if (reduced || status === "done") return;
    runRef.current += 1;
    controlsRef.current?.stop();
    progress.set(1);
    setStatus("done");
  }

  const showConfirm = reduced || frame.phase === "confirm";
  const playing = status === "playing";

  return (
    <DiagramFrame label="Two versions of history">
      <div ref={rootRef} className="flex flex-col gap-3">
        <MobileFork />
        <StoryScene
          progress={progress}
          split={reduced || frame.phase !== "shared"}
          resolved={reduced || frame.phase === "resolve" || frame.phase === "confirm"}
        />
        <div
          className={cn(!showConfirm && "invisible")}
          aria-hidden={showConfirm ? undefined : true}
        >
          <ConfirmationMeter
            count={reduced ? CONFIRM_BLOCKS.length : frame.confirmations}
          />
        </div>
        {reduced ? (
          <ReducedStory />
        ) : (
          <div className="grid">
            {STORY.map((item) => {
              const active = item.id === frame.phase;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "col-start-1 row-start-1 flex flex-col gap-1",
                    !active && "invisible",
                  )}
                  aria-hidden={active ? undefined : true}
                >
                  <p className="caption font-medium text-foreground">{item.title}</p>
                  <p
                    className="caption text-muted-foreground"
                    role={active ? "status" : undefined}
                  >
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        <p
          className={cn(
            "caption text-muted-foreground",
            !showConfirm && "invisible",
          )}
          aria-hidden={showConfirm ? undefined : true}
        >
          {PROTOCOL_NOTE}
        </p>
        {reduced ? null : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={playing ? PauseIcon : PlayIcon}
              onClick={playing ? pause : play}
              disabled={status === "done"}
            >
              {playing ? "Pause" : "Play"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              icon={RotateCcwIcon}
              onClick={replay}
            >
              Replay
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={skip}
              disabled={status === "done"}
            >
              Skip animation
            </Button>
            <StoryProgress progress={progress} />
          </div>
        )}
      </div>
    </DiagramFrame>
  );
}
