"use client";

import { memo, useLayoutEffect, useRef } from "react";
import { type MotionValue } from "motion/react";

import { cn } from "@/lib/utils";

import {
  CONFIRM_BLOCKS,
  PARTICIPANTS,
  STORY,
  type HistoryId,
} from "./competing-histories-model";

export function visibleEnough(entry: IntersectionObserverEntry) {
  if (!entry.isIntersecting) return false;
  if (entry.intersectionRatio >= 0.15) return true;
  const rootHeight = entry.rootBounds?.height ?? 0;
  if (rootHeight <= 0) return true;
  const tallerThanView = entry.boundingClientRect.height > rootHeight * 0.85;
  return tallerThanView && entry.intersectionRect.height > rootHeight * 0.4;
}

export function ReducedStory() {
  return (
    <div className="flex flex-col gap-2">
      <p className="caption text-muted-foreground">
        Animation is off, so this shows the finished result.
      </p>
      <ol className="flex flex-col gap-1.5">
        {STORY.map((item, index) => (
          <li key={item.id} className="caption text-muted-foreground">
            <span className="font-medium text-foreground">
              {index + 1}. {item.title}.{" "}
            </span>
            {item.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LegendLine({
  tone,
  label,
  proposal,
  status,
  resolved,
}: {
  tone: "brand" | "amber";
  label: string;
  proposal: string;
  status: string;
  resolved: boolean;
}) {
  const toneClass =
    tone === "brand"
      ? "text-brand-text"
      : "text-amber-700 dark:text-amber-300";
  return (
    <div className="grid min-w-0">
      <p
        className={cn(
          "col-start-1 row-start-1 text-foreground",
          resolved && "invisible",
        )}
        aria-hidden={resolved || undefined}
      >
        <span className={toneClass}>{label} </span>
        {proposal}
      </p>
      <p
        className={cn(
          "col-start-1 row-start-1 text-foreground",
          !resolved && "invisible",
        )}
        aria-hidden={resolved ? undefined : true}
      >
        <span className={toneClass}>{label} </span>
        {proposal}
        <span className="text-muted-foreground"> · {status}</span>
      </p>
    </div>
  );
}

export function ConfirmationMeter({ count }: { count: number }) {
  const label =
    count === 1 ? "1 confirmation" : `${count} confirmations`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ol className="flex gap-1" aria-label="Blocks built on the selected branch">
        {CONFIRM_BLOCKS.map((block, index) => {
          const reached = index < count;
          return (
            <li
              key={block}
              className={cn(
                "caption rounded-md border px-2 py-0.5 tabular-nums",
                reached
                  ? "border-brand bg-brand/10 text-foreground"
                  : "border-border text-muted-foreground",
              )}
            >
              {block}
            </li>
          );
        })}
      </ol>
      <p className="caption text-muted-foreground" role="status">
        {label}
      </p>
    </div>
  );
}

export const StoryProgress = memo(function StoryProgress({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  const ref = useRef<HTMLProgressElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const apply = (value: number) => {
      node.value = value * 100;
    };
    apply(progress.get());
    return progress.on("change", apply);
  }, [progress]);

  return (
    <progress
      ref={ref}
      max={100}
      value={0}
      aria-label="Story progress"
      className="h-1 min-w-full flex-1 appearance-none overflow-clip rounded-full border-0 border-solid bg-border accent-brand sm:min-w-28 [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-brand"
    />
  );
});

export function viewers(history: HistoryId) {
  return PARTICIPANTS.filter((person) => person.history === history);
}

export function seenLabel(history: HistoryId) {
  const names = viewers(history).map((person) => person.name);
  if (names.length === 2) return `${names[0]} and ${names[1]} see this history.`;
  return `${names.join(", ")} see this history.`;
}
