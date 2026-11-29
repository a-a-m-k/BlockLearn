"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  CheckIcon,
  CloudRainWindIcon,
  CloudSunIcon,
  HandCoinsIcon,
  SatelliteIcon,
  ScaleIcon,
  SendIcon,
  SproutIcon,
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
import { PlaybackControls, useStepPlayback } from "@/components/lab-controls";
import { SC_STEP_ACTIVE, ScPanel } from "./shell";

const STEP_MS = 900;

const CONTRACT_STEPS = ORACLE_STEPS.filter((step) => step.id !== "data");

const STEP_ICONS: Record<(typeof ORACLE_STEPS)[number]["id"], LucideIcon> = {
  data: SproutIcon,
  oracle: SatelliteIcon,
  tx: SendIcon,
  check: ScaleIcon,
  state: HandCoinsIcon,
};

const READING_ICONS: Record<ReadingId, LucideIcon> = {
  dry: CloudSunIcon,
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
  const WeatherIcon = READING_ICONS[reading.id];

  return (
    <figure
      aria-label="A weather oracle submits rainfall to an insurance contract"
      className="@container/oracle"
    >
      <ScPanel>
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border/70 pb-2 sm:pb-2.5">
          <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
            {`Crop-insurance oracle · ${reading.label}`}
          </p>
          <PlaybackControls
            phase={playback.phase}
            reduced={reduced}
            onToggle={playback.toggle}
            onReplay={playback.replay}
            mobileLabels
          />
        </div>

        <ReadingPicker
          value={readingId}
          onChange={(id) => {
            setReadingId(id);
            playback.reset();
          }}
        />

        <div className="mt-1 grid gap-2.5 sm:gap-2">
          <div>
            <div className="flex flex-col items-stretch gap-2 sm:gap-3 @[40rem]/oracle:flex-row @[40rem]/oracle:items-center">
              <div
                ref={weatherRef}
                className={cn(
                  "relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-3 py-3 transition-colors duration-300 sm:gap-3 sm:px-4 sm:py-4 @[40rem]/oracle:w-44 @[40rem]/oracle:flex-col @[40rem]/oracle:text-center",
                  started && step === 0
                    ? cn("bg-accent/60", SC_STEP_ACTIVE)
                    : started
                      ? "border-brand/70 bg-brand/10"
                      : result.pays
                        ? "border-muted-foreground/45 bg-card"
                        : "border-muted-foreground/55 bg-muted/40",
                )}
              >
                {reduced || !weatherVisible ? null : (
                  <Rain key={reading.id} drops={reading.mm} heavy={!result.pays} />
                )}
                <WeatherIcon
                  className={cn(
                    "relative size-icon-lg shrink-0",
                    started ? "text-brand-text" : "text-muted-foreground",
                  )}
                  aria-hidden
                />
                <div className="relative">
                  <p className="caption text-muted-foreground">
                    {result.pays ? "Drought week" : "Storm week"}
                  </p>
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
                className={cn(
                  "flex justify-center",
                  transmitting || started ? "text-brand-text" : "text-muted-foreground",
                )}
                aria-hidden
                animate={
                  transmitting
                    ? { opacity: [0.35, 1, 0.35], scale: [1, 1.35, 1] }
                    : { opacity: started ? 1 : 0.45, scale: 1 }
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
                  const waiting = !reached;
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
                          "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/50",
                          current
                            ? cn("bg-accent/50", SC_STEP_ACTIVE)
                            : reached
                              ? "border-brand/70 bg-brand/10"
                              : "border-dashed border-muted-foreground/35 bg-transparent",
                        )}
                      >
                        <motion.span
                          key={current ? "current" : reached ? "reached" : "waiting"}
                          initial={(current || reached) && !reduced ? { scale: 0.4 } : false}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", bounce: 0.55, visualDuration: 0.35 }}
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full border caption font-semibold tabular-nums",
                            current
                              ? "border-brand bg-brand text-brand-foreground"
                              : reached
                                ? "border-brand bg-accent text-brand-text"
                                : "border-muted-foreground/35 text-muted-foreground",
                          )}
                        >
                          <Icon className="size-icon" strokeWidth={1.75} aria-hidden />
                        </motion.span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block text-body font-medium",
                              waiting ? "text-muted-foreground" : "text-foreground",
                            )}
                          >
                            {item.label}
                          </span>
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={value}
                              className={cn(
                                "block caption text-pretty",
                                current
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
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
                                "flex size-7 shrink-0 items-center justify-center rounded-full border",
                                result.pays
                                  ? "border-success bg-success text-white"
                                  : "border-destructive/60 bg-destructive/15 text-destructive",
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
          </div>
        </div>
      </ScPanel>
      <p role="status" aria-live="polite" className="sr-only">
        {oracleStatus(playback.phase, playback.step, reading.mm, reduced)}
      </p>
    </figure>
  );
}

function Rain({ drops, heavy }: { drops: number; heavy: boolean }) {
  const count = heavy
    ? Math.min(22, Math.max(12, Math.round(drops * 1.1)))
    : Math.min(6, Math.max(2, Math.round(drops * 0.5)));
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: count }, (_, index) => (
        <motion.span
          key={index}
          className={cn(
            "absolute top-0 rounded-full",
            heavy ? "h-5 w-1 bg-brand/75" : "h-3.5 w-0.5 bg-brand/35",
          )}
          style={{ left: `${((index * 37) % 100) + 2}%` }}
          initial={{ transform: "translateY(-12px)", opacity: 0 }}
          animate={{ transform: "translateY(110px)", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: (heavy ? 0.55 : 1.05) + ((index * 13) % 5) * 0.06,
            delay: ((index * 29) % 10) * (heavy ? 0.05 : 0.1),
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
  controls,
}: {
  value: ReadingId;
  onChange: (id: ReadingId) => void;
  controls?: ReactNode;
}) {
  const labelId = useId();
  return (
    <div className="border-b border-border/70 pb-2.5">
      <div className="flex items-center justify-between gap-2">
        <p id={labelId} className="caption font-medium text-foreground">
          Emma’s farm rainfall this week
        </p>
        <div className="shrink-0">{controls}</div>
      </div>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2 sm:gap-2"
      >
        {READINGS.map((item) => {
          const selected = value === item.id;
          const ReadingIcon = READING_ICONS[item.id];
          const pays = insuranceResult(item.mm).pays;
          const outcome = pays ? "Pays 500 USDC" : "No payout";
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${item.label}, ${outcome}`}
              title={`${item.label} — ${outcome}`}
              onClick={() => onChange(item.id)}
              className={cn(
                "diagram-chip min-w-[5.5rem] flex-col gap-0.5 sm:min-w-0 sm:flex-row sm:gap-2",
                selected
                  ? pays
                    ? "border-brand bg-brand/15 font-semibold text-foreground"
                    : "border-destructive/50 bg-destructive/10 font-semibold text-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <ReadingIcon
                  className={cn(
                    "diagram-chip-icon",
                    selected && (pays ? "text-brand-text" : "text-destructive"),
                  )}
                  aria-hidden
                />
                <span className="diagram-chip-label">{item.label}</span>
              </span>
              <span
                className={cn(
                  "caption leading-none",
                  selected
                    ? pays
                      ? "text-brand-text"
                      : "text-destructive"
                    : "text-muted-foreground",
                )}
              >
                {outcome}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
