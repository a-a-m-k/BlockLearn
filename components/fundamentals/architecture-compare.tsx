"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  CheckIcon,
  PauseIcon,
  PlayIcon,
  RefreshCwIcon,
} from "lucide-react";
import { useReducedMotion } from "motion/react";

import { StaticFlow } from "@/components/diagrams/static-flow";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { DiagramFrame } from "./shell";
import {
  ARCHITECTURES,
  BEATS,
  ICON_STROKE,
  SHORT_SUMMARY,
  STEPS,
  graphFor,
  type ArchitectureId,
} from "./architecture-compare-model";
import { edgeTypes, nodeTypes } from "./architecture-compare-nodes";

export function ArchitectureCompare() {
  const reduced = useReducedMotion() === true;
  const frameRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [active, setActive] = useState<ArchitectureId>("centralized");
  const [cursor, setCursor] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const beats = BEATS[active];
  const beat = beats[Math.min(cursor, beats.length - 1)]!;
  const current = ARCHITECTURES.find((item) => item.id === active)!;
  const steps = STEPS[active];
  const graph = useMemo(() => graphFor(active, beat, paused, narrow), [active, beat, narrow, paused]);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setNarrow(el.clientWidth < 640);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const remaining = useRef<number | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    if (!reduced) return;
    setCursor(BEATS[active].length - 1);
  }, [active, reduced]);

  useEffect(() => {
    if (reduced || paused || finished) return;
    const ms = remaining.current ?? beat.ms;
    const started = performance.now();
    const atEnd = cursor >= beats.length - 1;
    const timer = window.setTimeout(() => {
      remaining.current = null;
      if (atEnd) {
        setFinished(true);
        return;
      }
      setCursor((currentIndex) => currentIndex + 1);
    }, ms);
    return () => {
      window.clearTimeout(timer);
      if (pausedRef.current) {
        remaining.current = Math.max(0, ms - (performance.now() - started));
      } else {
        remaining.current = null;
      }
    };
  }, [active, beat, beats.length, cursor, finished, paused, reduced]);

  function choose(id: ArchitectureId) {
    remaining.current = null;
    setActive(id);
    setFinished(false);
    setPaused(false);
    setCursor(reduced ? BEATS[id].length - 1 : 0);
  }

  function replay() {
    remaining.current = null;
    setFinished(false);
    setPaused(false);
    setCursor(0);
  }

  return (
    <DiagramFrame
      label="Compare centralized, distributed, and decentralized architectures"
      className="@container/arch"
      controls={
        <div
          role="group"
          aria-label="Architecture"
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          {ARCHITECTURES.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={item.id === active ? "default" : "outline"}
              aria-pressed={item.id === active}
              className="shrink-0"
              onClick={() => choose(item.id)}
            >
              {item.label}
            </Button>
          ))}
          {reduced ? null : finished ? (
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Replay"
              onClick={replay}
            >
              <RefreshCwIcon aria-hidden strokeWidth={ICON_STROKE} />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label={paused ? "Play animation" : "Pause animation"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? (
                <PlayIcon aria-hidden strokeWidth={ICON_STROKE} />
              ) : (
                <PauseIcon aria-hidden strokeWidth={ICON_STROKE} />
              )}
            </Button>
          )}
        </div>
      }
    >
      <div ref={frameRef} className="flex min-w-0 flex-col gap-3">
        <StaticFlow
          fitKey={`${active}-${narrow ? "m" : "d"}`}
          nodes={graph.nodes}
          edges={graph.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          label={`${current.label} architecture`}
          fitPadding={narrow ? 12 : 16}
          refit
          hideAttribution
          minZoom={narrow ? 0.45 : 0.2}
          maxZoom={narrow ? 1.35 : undefined}
          className={cn(
            "w-full min-w-0 overflow-hidden bg-transparent @min-[40rem]/arch:bg-background",
            narrow ? "aspect-[1.24/1] h-auto" : "aspect-[1.64/1] h-auto",
          )}
        />
        <ol aria-label="How this update moves" className="flex min-w-0 items-start">
          {steps.map((label, index) => {
            const outcome = index === steps.length - 1 && index === beat.step;
            const state = index < beat.step || outcome ? "done" : index === beat.step ? "current" : "waiting";
            return (
              <li
                key={label}
                aria-current={index === beat.step ? "step" : undefined}
                className="relative flex min-w-0 flex-1 flex-col items-center gap-1 text-center"
              >
                {index > 0 ? (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-3 right-[calc(50%+0.75rem)] left-[calc(-50%+0.75rem)] h-px -translate-y-1/2",
                      index <= beat.step ? "bg-brand/40" : "bg-border",
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    "relative z-10 flex size-6 items-center justify-center rounded-full caption font-medium",
                    state === "waiting" && "border border-border bg-card text-muted-foreground",
                    state === "current" && "bg-brand text-brand-foreground",
                    state === "done" && "bg-brand text-brand-foreground",
                  )}
                >
                  {state === "done" ? (
                    <CheckIcon aria-hidden className="size-3.5" strokeWidth={ICON_STROKE} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "caption text-balance text-[0.6875rem] leading-tight @min-[40rem]/arch:text-xs",
                    state === "waiting" ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <footer className="flex flex-col gap-1 border-t border-border pt-3">
        <p className="caption text-muted-foreground" role={reduced ? "status" : undefined}>
          {reduced ? "Animation is off, so this shows the finished result. " : null}
          {beat.status}
        </p>
        <figcaption className="text-chrome text-muted-foreground">
          <span className="font-medium text-foreground">{current.label}. </span>
          <span className="@min-[40rem]/arch:hidden">{SHORT_SUMMARY[active]}</span>
          <span className="hidden @min-[40rem]/arch:inline">{current.summary}</span>
        </figcaption>
      </footer>
    </DiagramFrame>
  );
}
