"use client";

import { useEffect } from "react";
import { BotIcon, FileCodeIcon, VaultIcon, WalletIcon } from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

import { PersonAvatar } from "@/components/ledger/person-avatar";
import { cn } from "@/lib/utils";

import { PlaybackControls, useStepPlayback } from "@/components/lab-controls";
import { SC_MONO, ScPanel } from "./shell";
import {
  STATE_CODE,
  STATE_ROWS,
  STATE_STEPS,
  stateRevealed,
  stateStatus,
} from "./state-model";

const STEP_MS = 900;
const EASE = [0.22, 1, 0.36, 1] as const;

export function SmartContractState() {
  const reduced = useReducedMotion() === true;
  const playback = useStepPlayback(STATE_STEPS.length, STEP_MS, reduced);
  const revealed = stateRevealed(playback.phase, playback.step, reduced);
  const step = STATE_STEPS[playback.step] ?? STATE_STEPS[0];
  const exchanging = !reduced && playback.phase !== "idle" && step.id === "execute";

  return (
    <figure
      aria-label="Stall and Alice balances before and after a honey trade"
      className="@container/state"
    >
      <ScPanel>
        <div className="mt-1 grid gap-2.5 sm:gap-2">
          <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border/70 pb-2 sm:pb-2.5">
            <div className="min-w-0">
              <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
                Fixed code · Live state
              </p>
              <p className="caption text-muted-foreground">
                The deployed wiring stays identical while stall and Alice balances update.
              </p>
            </div>
            <PlaybackControls
              phase={playback.phase}
              reduced={reduced}
              onToggle={playback.toggle}
              onReplay={playback.replay}
              mobileLabels
            />
          </div>

          <p className="text-body text-muted-foreground">
            {reduced
              ? "The rule is the same. The stored balances moved."
              : playback.phase === "idle"
                ? "Stall and Alice balances before the trade. Press Play to run Alice’s honey trade."
                : step.detail}
          </p>
        </div>

        <div className="grid gap-2.5 sm:gap-4 @[48rem]/state:grid-cols-[auto_minmax(0,1fr)]">
          <div>
            <p className="flex items-center gap-1.5 caption font-medium tracking-wide text-muted-foreground uppercase">
              <FileCodeIcon className="size-3.5" aria-hidden />
              Deployed code (wiring)
            </p>
            <pre className={cn(SC_MONO, "mt-1.5 sm:mt-2")}>
              <code>{STATE_CODE.join("\n")}</code>
            </pre>
            <p className="mt-1.5 caption text-muted-foreground sm:mt-2">
              Never rewritten by a trade
            </p>
          </div>

          <div className="grid gap-2 sm:gap-3 @[28rem]/state:grid-cols-2">
            <BalanceSheet title="State before" live reduced={reduced} />
            <BalanceSheet title="State after" revealed={revealed} live={revealed} reduced={reduced} />
          </div>
        </div>

        <Exchange active={exchanging} done={revealed} />
      </ScPanel>
      <p role="status" aria-live="polite" className="sr-only">
        {stateStatus(playback.phase, playback.step, reduced)}
      </p>
    </figure>
  );
}

function Exchange({ active, done }: { active: boolean; done: boolean }) {
  return (
    <div
      aria-hidden
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-muted-foreground/40 px-3 py-2.5"
    >
      <div className="flex items-center gap-2">
        <PersonAvatar
          name="Alice"
          variant="short"
          mood={done ? "happy" : "neutral"}
          showName={false}
          className="size-9"
        />
        <span className="hidden caption font-medium text-foreground @[28rem]/state:inline">
          Alice
        </span>
      </div>

      <div className="relative h-14 overflow-hidden">
        <span className="absolute top-1/3 right-0 left-0 border-t border-dashed border-muted-foreground/40" />
        <span className="absolute top-2/3 right-0 left-0 border-t border-dashed border-muted-foreground/40" />
        <AnimatePresence>
          {active ? (
            <>
              <Chip key="jars" label="2 jars" row="top" from="left" />
              <Chip key="cash" label="$12" row="bottom" from="right" />
            </>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden caption font-medium text-foreground @[28rem]/state:inline">
          Honey stall
        </span>
        <span className="flex size-9 items-center justify-center rounded-full bg-accent text-brand-text">
          <BotIcon className="size-icon" aria-hidden />
        </span>
      </div>
    </div>
  );
}

function Chip({
  label,
  row,
  from,
}: {
  label: string;
  row: "top" | "bottom";
  from: "left" | "right";
}) {
  const path =
    from === "left"
      ? ["translateX(15%)", "translateX(85%)"]
      : ["translateX(85%)", "translateX(15%)"];
  return (
    <motion.span
      className={cn("absolute inset-x-0", row === "top" ? "top-1/3" : "top-2/3")}
      initial={{ opacity: 0, transform: path[0] }}
      animate={{ opacity: [0, 1, 1, 0], transform: path }}
      exit={{ opacity: 0 }}
      transition={{ duration: STEP_MS / 1000, ease: "easeInOut" }}
    >
      <span
        className={cn(
          "absolute left-0 -translate-1/2 rounded-full px-2 py-0.5 caption font-medium whitespace-nowrap",
          row === "top" ? "bg-brand text-brand-foreground" : "bg-success text-white",
        )}
      >
        {label}
      </span>
    </motion.span>
  );
}

function BalanceSheet({
  title,
  revealed = true,
  live,
  reduced,
}: {
  title: string;
  revealed?: boolean;
  live: boolean;
  reduced: boolean;
}) {
  const after = title.toLowerCase().includes("after");
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-3 transition-colors duration-300",
        live ? "border-brand/50" : "border-muted-foreground/40",
      )}
    >
      <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
      <dl className="mt-2 flex flex-col gap-2">
        {STATE_ROWS.map((row, index) => (
          <div key={row.id} className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-1.5 caption text-muted-foreground">
              {row.id.startsWith("stall") ? (
                <VaultIcon className="size-3.5 shrink-0" aria-hidden />
              ) : (
                <WalletIcon className="size-3.5 shrink-0" aria-hidden />
              )}
              {row.label}
            </dt>
            <dd className="text-body font-medium text-foreground tabular-nums">
              {after ? (
                revealed ? (
                  <CountUp from={row.before} to={row.after} reduced={reduced} />
                ) : (
                  "—"
                )
              ) : (
                row.before
              )}
              {after && revealed ? (
                <motion.span
                  className={cn(
                    "ml-2 inline-block rounded px-1 caption font-normal",
                    row.delta.startsWith("+")
                      ? "bg-success/15 text-success"
                      : "bg-destructive/15 text-destructive",
                  )}
                  initial={reduced ? false : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    type: "spring",
                    bounce: 0.5,
                    visualDuration: 0.35,
                    delay: reduced ? 0 : 0.5 + index * 0.08,
                  }}
                >
                  {row.delta}
                </motion.span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function parse(value: string) {
  return Number(value.replace(/,/g, ""));
}

function decimals(value: string) {
  return value.split(".")[1]?.length ?? 0;
}

function CountUp({ from, to, reduced }: { from: string; to: string; reduced: boolean }) {
  const places = Math.max(decimals(from), decimals(to));
  const value = useMotionValue(reduced ? parse(to) : parse(from));
  const text = useTransform(() =>
    value.get().toLocaleString("en-US", {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
    }),
  );

  useEffect(() => {
    const controls = animate(value, parse(to), {
      duration: reduced ? 0 : 0.8,
      ease: EASE,
    });
    return () => controls.stop();
  }, [value, to, reduced]);

  return <motion.span>{text}</motion.span>;
}
