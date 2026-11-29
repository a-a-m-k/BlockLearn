"use client";

import { useId, useRef, useState } from "react";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  CheckIcon,
  CloudDrizzleIcon,
  CloudRainIcon,
  CloudRainWindIcon,
  HandCoinsIcon,
  SatelliteIcon,
  ScaleIcon,
  SendIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

import {
  ORACLE_STEPS,
  READINGS,
  insuranceResult,
  oracleStatus,
  readingById,
  type ReadingId,
} from "./oracle-model";
import { PlaybackControls, useStepPlayback } from "./playback";
import { ScPanel } from "./shell";

const STEP_MS = 900;

const CONTRACT_STEPS = ORACLE_STEPS.filter((step) => step.id !== "data");

const STEP_ICONS: Record<(typeof ORACLE_STEPS)[number]["id"], LucideIcon> = {
  data: CloudRainIcon,
  oracle: SatelliteIcon,
  tx: SendIcon,
  check: ScaleIcon,
  state: HandCoinsIcon,
};

const READING_ICONS: Record<ReadingId, LucideIcon> = {
  dry: CloudDrizzleIcon,
  wet: CloudRainWindIcon,
};

export function SmartContractOracle() {
  const reduced = useReducedMotion() === true;
  const [readingId, setReadingId] = useState<ReadingId>("dry");
  const playback = useStepPlayback(ORACLE_STEPS.length, STEP_MS, reduced);
  const reading = readingById(readingId);
  const result = insuranceResult(reading.mm);
  const started = reduced || playback.phase !== "idle";
  const step = reduced ? ORACLE_STEPS.length - 1 : playback.step;
  const transmitting = !reduced && playback.phase === "playing" && step <= 1;
  const weatherRef = useRef<HTMLDivElement>(null);
  const weatherVisible = useInView(weatherRef);

  return (
    <figure
      aria-label="A weather oracle submits rainfall to an insurance contract"
      className="@container/oracle"
    >
      <ScPanel>
        <ReadingPicker
          value={readingId}
          onChange={(id) => {
            setReadingId(id);
            playback.reset();
          }}
        />

        <div className="flex flex-col items-stretch gap-2 sm:gap-3 @[40rem]/oracle:flex-row @[40rem]/oracle:items-center">
          <div
            ref={weatherRef}
            className={cn(
              "relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-3 py-3 transition-colors duration-300 sm:gap-3 sm:px-4 sm:py-4 @[40rem]/oracle:w-44 @[40rem]/oracle:flex-col @[40rem]/oracle:text-center",
              started && step === 0 ? "border-brand" : "border-muted-foreground/50",
            )}
          >
            {reduced || !weatherVisible ? null : <Rain key={reading.id} drops={reading.mm} />}
            <CloudRainIcon className="relative size-icon-lg shrink-0 text-brand-text" aria-hidden />
            <div className="relative">
              <p className="caption text-muted-foreground">Weather</p>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={reading.mm}
                  className="text-title font-semibold text-foreground tabular-nums"
                  initial={reduced ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.25 }}
                >
                  {reading.mm} mm
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <motion.span
            className="flex justify-center text-brand-text"
            aria-hidden
            animate={
              transmitting
                ? { opacity: [0.35, 1, 0.35], scale: [1, 1.3, 1] }
                : { opacity: 1, scale: 1 }
            }
            transition={
              transmitting ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }
            }
          >
            <ArrowDownIcon className="size-icon @[40rem]/oracle:hidden" />
            <ArrowRightIcon className="hidden size-icon @[40rem]/oracle:block" />
          </motion.span>

          <ol className="flex min-w-0 flex-1 flex-col gap-2">
            {CONTRACT_STEPS.map((item) => {
              const index = ORACLE_STEPS.findIndex((stepItem) => stepItem.id === item.id);
              const current = started && step === index;
              const reached = started && step >= index;
              const value =
                item.id === "check" && reached
                  ? result.condition
                  : item.id === "state" && reached
                    ? result.state
                    : item.detail;
              const Icon = STEP_ICONS[item.id];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => playback.select(index)}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      current
                        ? "border-brand"
                        : reached
                          ? "border-brand/40"
                          : "border-muted-foreground/40",
                    )}
                  >
                    <motion.span
                      key={reached ? "reached" : "waiting"}
                      initial={reached && !reduced ? { scale: 0.4 } : false}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.55, visualDuration: 0.35 }}
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full border caption font-semibold tabular-nums",
                        reached
                          ? "border-brand bg-accent text-brand-text"
                          : "border-muted-foreground/40 text-muted-foreground",
                      )}
                    >
                      <Icon className="size-icon" strokeWidth={1.75} aria-hidden />
                    </motion.span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body font-medium text-foreground">
                        {item.label}
                      </span>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={value}
                          className="block caption text-pretty text-muted-foreground"
                          initial={reduced ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.22 }}
                        >
                          {value}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <AnimatePresence>
                      {item.id === "state" && reached ? (
                        <motion.span
                          key={result.pays ? "pays" : "none"}
                          className={cn(
                            "flex size-7 shrink-0 items-center justify-center rounded-full",
                            result.pays
                              ? "bg-success text-white"
                              : "bg-muted text-muted-foreground",
                          )}
                          initial={reduced ? false : { scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4 }}
                          aria-hidden
                        >
                          {result.pays ? (
                            <CheckIcon className="size-icon-sm" strokeWidth={2.5} />
                          ) : (
                            <XIcon className="size-icon-sm" strokeWidth={2.5} />
                          )}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <PlaybackControls
          phase={playback.phase}
          reduced={reduced}
          onToggle={playback.toggle}
          onReplay={playback.replay}
        />
      </ScPanel>
      <p role="status" aria-live="polite" className="sr-only">
        {oracleStatus(playback.phase, playback.step, reading.mm, reduced)}
      </p>
    </figure>
  );
}

function Rain({ drops }: { drops: number }) {
  const count = Math.min(14, Math.max(3, Math.round(drops * 0.7)));
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: count }, (_, index) => (
        <motion.span
          key={index}
          className="absolute top-0 h-4 w-0.5 rounded-full bg-brand/45"
          style={{ left: `${((index * 37) % 100) + 2}%` }}
          initial={{ transform: "translateY(-12px)", opacity: 0 }}
          animate={{ transform: "translateY(110px)", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 0.9 + ((index * 13) % 5) * 0.08,
            delay: ((index * 29) % 10) * 0.09,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </span>
  );
}

function ReadingPicker({
  value,
  onChange,
}: {
  value: ReadingId;
  onChange: (id: ReadingId) => void;
}) {
  const labelId = useId();
  return (
    <div>
      <p id={labelId} className="caption font-medium text-foreground">
        This week’s rain
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2 sm:gap-2"
      >
        {READINGS.map((item) => {
          const selected = value === item.id;
          const ReadingIcon = READING_ICONS[item.id];
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.label}
              title={item.label}
              onClick={() => onChange(item.id)}
              className={cn(
                "diagram-chip",
                selected
                  ? "border-transparent bg-accent text-brand-text"
                  : "border-border bg-card text-foreground hover:border-brand/40",
              )}
            >
              <ReadingIcon className="diagram-chip-icon" aria-hidden />
              <span className="diagram-chip-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
