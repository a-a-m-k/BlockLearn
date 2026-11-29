"use client";

import { useEffect, useId, useState } from "react";
import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { DiagramFrame, StableHeight } from "@/components/fundamentals/shell";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import {
  PlaybackControls,
  useStepPlayback,
} from "@/components/lab-controls";
import { cn } from "@/lib/utils";

import { RadioOption } from "./radio-option";
import {
  ORGS,
  RECORD_STEPS,
  copyLines,
  copyMood,
  copyNote,
  orgBeat,
  stepAnnouncement,
  type RecordStep,
} from "./record-model";

const STEP_MS = 1100;

const ANNOUNCEMENT_SAMPLES = RECORD_STEPS.map((item) => (
  <p key={item.id} className="text-pretty text-chrome sm:text-[length:inherit]">
    {stepAnnouncement(item.id)}
  </p>
));

const TONE_CLASS = {
  history: "border-border bg-card text-foreground",
  proposal: "border-dashed border-brand bg-card text-foreground",
  accepted: "border-brand bg-accent text-foreground",
} as const;

const TONE_LABEL = {
  history: "Already agreed",
  proposal: "Proposed handoff",
  accepted: "Official on every copy",
} as const;

export function SharedRecord() {
  const name = useId();
  const reduced = useReducedMotion() === true;
  const playback = useStepPlayback(RECORD_STEPS.length, STEP_MS, reduced);
  const step = RECORD_STEPS[playback.step]?.id ?? "shared";
  const stepIndex = playback.step;
  const [announcement, setAnnouncement] = useState("");
  const lines = copyLines(step);
  const mood = copyMood(step);
  const broadcasting = step === "propose" || step === "verify";
  const accepted = step === "accept";

  useEffect(() => {
    setAnnouncement(stepAnnouncement(step));
  }, [step]);

  function select(next: RecordStep) {
    const index = RECORD_STEPS.findIndex((item) => item.id === next);
    playback.select(index);
  }

  return (
    <DiagramFrame
      label="How Häagen-Dazs, FedEx, and Marriott pass one gelato crate"
      className="@container/record"
    >
      <div role="group" aria-label="Follow the handoff" className="min-w-0">
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/70 pb-2 sm:mb-3 sm:pb-2.5">
          <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
            Gelato custody handoff — step by step
          </p>
          <PlaybackControls
            phase={playback.phase}
            reduced={reduced}
            onToggle={playback.toggle}
            onReplay={playback.replay}
            playLabel="Play"
            mobileLabels
          />
        </div>

        {/* Narrow: numbered progress strip — avoids cramped wrapping radios */}
        <div
          className="relative grid grid-cols-4 gap-1 @[42rem]/record:hidden"
          role="presentation"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute top-4 right-[12.5%] left-[12.5%] h-px bg-border"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute top-4 left-[12.5%] h-px bg-brand transition-[width] duration-300 ease-out"
            style={{
              width: `${(stepIndex / Math.max(RECORD_STEPS.length - 1, 1)) * 75}%`,
            }}
          />
          {RECORD_STEPS.map((item, index) => {
            const checked = item.id === step;
            const reached = index <= stepIndex;
            return (
              <label
                key={item.id}
                className={cn(
                  "relative z-10 flex min-h-11 min-w-0 cursor-pointer flex-col items-center gap-1 rounded-lg px-0.5 py-1 text-center has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                  checked && "bg-accent/60",
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={item.id}
                  checked={checked}
                  onChange={() => select(item.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 place-items-center rounded-full border text-chrome font-semibold transition-colors",
                    checked
                      ? "border-brand bg-brand text-brand-foreground"
                      : reached
                        ? "border-brand/50 bg-card text-brand-text"
                        : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "caption leading-tight text-pretty",
                    checked
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {item.short}
                  <span className="sr-only">. {item.detail}</span>
                </span>
              </label>
            );
          })}
        </div>

        {/* Wide: full radio options with detail */}
        <div className="hidden gap-2 @[42rem]/record:grid @[42rem]/record:grid-cols-4">
          {RECORD_STEPS.map((item) => (
            <RadioOption
              key={item.id}
              name={`${name}-wide`}
              value={item.id}
              checked={item.id === step}
              onSelect={() => select(item.id)}
              title={item.label}
              detail={item.detail}
            />
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <StableHeight samples={ANNOUNCEMENT_SAMPLES}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={step}
            className="text-pretty text-chrome text-foreground sm:text-[length:inherit]"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: reduced ? 0.12 : 0.28 }}
          >
            {stepAnnouncement(step)}
          </motion.p>
        </AnimatePresence>
      </StableHeight>

      {/* Narrow: one shared ledger board with three syncing orgs */}
      <div className="overflow-hidden rounded-xl border border-border @[42rem]/record:hidden">
        <div className="border-b border-border bg-surface px-3 py-2">
          <p className="caption font-medium text-brand-text">Gelato custody log</p>
          <RecordLines lines={lines} reduced={reduced} />
        </div>
        <ul className="grid grid-cols-3 divide-x divide-border">
          {ORGS.map((org, index) => (
            <OrgSyncCell
              key={org.id}
              org={org}
              index={index}
              step={step}
              mood={mood}
              reduced={reduced}
              accepted={accepted}
              broadcasting={broadcasting}
            />
          ))}
        </ul>
      </div>

      {/* Wide: three full copy cards */}
      <div className="relative hidden gap-3 @[42rem]/record:grid @[42rem]/record:grid-cols-3">
        {!reduced && broadcasting ? (
          <BroadcastBeams active={step === "propose"} verifying={step === "verify"} />
        ) : null}
        {ORGS.map((org, index) => (
          <OrgCopy
            key={org.id}
            org={org}
            index={index}
            step={step}
            lines={lines}
            mood={mood}
            reduced={reduced}
            accepted={accepted}
            broadcasting={broadcasting}
          />
        ))}
      </div>
    </DiagramFrame>
  );
}

function RecordLines({
  lines,
  reduced,
}: {
  lines: ReturnType<typeof copyLines>;
  reduced: boolean;
}) {
  return (
    <ol className="mt-1.5 flex flex-col gap-1.5">
      <AnimatePresence mode="popLayout" initial={false}>
        {lines.map((line) => (
          <motion.li
            key={line.tone}
            initial={reduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{
              type: "spring",
              bounce: 0.25,
              visualDuration: 0.35,
            }}
            className={cn(
              "rounded-md border px-2.5 py-1.5 text-pretty text-sm will-change-transform",
              TONE_CLASS[line.tone],
            )}
          >
            <span className="caption block font-medium text-brand-text">
              {TONE_LABEL[line.tone]}
            </span>
            {line.text}
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

function OrgSyncCell({
  org,
  index,
  step,
  mood,
  reduced,
  accepted,
  broadcasting,
}: {
  org: (typeof ORGS)[number];
  index: number;
  step: RecordStep;
  mood: ReturnType<typeof copyMood>;
  reduced: boolean;
  accepted: boolean;
  broadcasting: boolean;
}) {
  const proposing = step === "propose" && org.id === "northline";
  const verifying =
    step === "verify" && (org.id === "harbor" || org.id === "portside");
  const highlighted = proposing || verifying || accepted;
  const beat = orgBeat(step, org.id);

  return (
    <motion.li
      className={cn(
        "relative flex min-w-0 flex-col items-center gap-1.5 px-1.5 py-3 text-center will-change-transform",
        highlighted ? "bg-accent/35" : "bg-card",
      )}
      animate={
        reduced
          ? { scale: 1 }
          : accepted
            ? { scale: [1, 1.02, 1] }
            : proposing
              ? { scale: [1, 1.03, 1] }
              : { scale: 1 }
      }
      transition={
        accepted
          ? { duration: 0.55, delay: index * 0.08 }
          : proposing
            ? { duration: 0.7, repeat: Infinity }
            : { duration: 0.2 }
      }
    >
      {!reduced && (proposing || (broadcasting && org.id !== "northline")) ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-1 rounded-lg border border-brand/45"
          initial={{ opacity: 0.7, scale: 1 }}
          animate={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
        />
      ) : null}

      <div className="relative">
        <PersonAvatar
          name={org.person}
          variant={org.variant}
          mood={mood}
          showName={false}
          faceClassName="size-10"
          className="size-10 shrink-0"
        />
        <AnimatePresence>
          {accepted ? (
            <motion.span
              key="check"
              className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-brand text-brand-foreground"
              initial={reduced ? false : { scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4 }}
              aria-hidden
            >
              <CheckIcon className="size-3" strokeWidth={2.5} />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>

      <p className="truncate text-chrome font-semibold text-foreground">
        {org.org}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={`${step}-${org.id}`}
          className="caption text-pretty text-muted-foreground"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <span aria-hidden>{beat}</span>
          <span className="sr-only">{copyNote(step, org.id)}</span>
        </motion.p>
      </AnimatePresence>
    </motion.li>
  );
}

function OrgCopy({
  org,
  index,
  step,
  lines,
  mood,
  reduced,
  accepted,
  broadcasting,
}: {
  org: (typeof ORGS)[number];
  index: number;
  step: RecordStep;
  lines: ReturnType<typeof copyLines>;
  mood: ReturnType<typeof copyMood>;
  reduced: boolean;
  accepted: boolean;
  broadcasting: boolean;
}) {
  const proposing = step === "propose" && org.id === "northline";
  const verifying =
    step === "verify" && (org.id === "harbor" || org.id === "portside");

  return (
    <motion.article
      className={cn(
        "relative flex min-w-0 flex-col gap-3 rounded-lg border bg-surface p-3 will-change-transform",
        proposing || verifying || accepted
          ? "border-brand"
          : "border-border",
      )}
      animate={
        reduced
          ? { scale: 1 }
          : accepted
            ? { scale: [1, 1.02, 1] }
            : proposing
              ? { scale: [1, 1.015, 1] }
              : { scale: 1 }
      }
      transition={
        accepted
          ? { duration: 0.55, delay: index * 0.08 }
          : proposing
            ? { duration: 0.7, repeat: Infinity }
            : { duration: 0.2 }
      }
    >
      {!reduced && (proposing || (broadcasting && org.id !== "northline")) ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-lg border border-brand/50"
          initial={{ opacity: 0.7, scale: 1 }}
          animate={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
        />
      ) : null}

      <div className="flex items-center gap-3">
        <PersonAvatar
          name={org.person}
          variant={org.variant}
          mood={mood}
          showName={false}
          faceClassName="size-12"
          className="size-12 shrink-0"
        />
        <h3 className="min-w-0 font-semibold text-foreground">
          {org.org}
          <span className="mt-0.5 block caption font-normal text-muted-foreground">
            {org.person}
          </span>
        </h3>
        <AnimatePresence>
          {accepted ? (
            <motion.span
              key="check"
              className="ml-auto grid size-7 place-items-center rounded-full bg-brand text-brand-foreground"
              initial={reduced ? false : { scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4 }}
              aria-hidden
            >
              <CheckIcon className="size-4" strokeWidth={2.5} />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>

      <RecordLines lines={lines} reduced={reduced} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={`${step}-${org.id}`}
          className="caption text-pretty text-muted-foreground"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {copyNote(step, org.id)}
        </motion.p>
      </AnimatePresence>
    </motion.article>
  );
}

function BroadcastBeams({
  active,
  verifying,
}: {
  active: boolean;
  verifying: boolean;
}) {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-16 -translate-y-1/2"
      viewBox="0 0 100 20"
      preserveAspectRatio="none"
    >
      <motion.path
        d="M18 10 H50"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeDasharray="2 2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: 1,
          opacity: active || verifying ? [0.25, 0.85, 0.25] : 0.2,
        }}
        transition={{
          pathLength: { duration: 0.6 },
          opacity: { duration: 1.2, repeat: Infinity },
        }}
      />
      <motion.path
        d="M50 10 H82"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeDasharray="2 2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: 1,
          opacity: active || verifying ? [0.25, 0.85, 0.25] : 0.2,
        }}
        transition={{
          pathLength: { duration: 0.6, delay: 0.15 },
          opacity: { duration: 1.2, repeat: Infinity, delay: 0.2 },
        }}
      />
    </svg>
  );
}
