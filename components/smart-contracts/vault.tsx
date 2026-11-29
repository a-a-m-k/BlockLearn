"use client";

import { useEffect, useState } from "react";
import {
  FastForwardIcon,
  HandCoinsIcon,
  HourglassIcon,
  LockIcon,
  LockOpenIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  VaultIcon,
  type LucideIcon,
} from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

import { StableHeight } from "@/components/fundamentals/shell";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ScPanel } from "./shell";
import {
  VAULT_MESSAGES,
  advanceLock,
  resetLock,
  vaultView,
  withdraw,
  type VaultState,
} from "./vault-model";

const VAULT_STATUS_SAMPLES = Object.values(VAULT_MESSAGES).map((message) => (
  <p key={message.text} className="text-body">
    {message.text}
  </p>
));

const MARKS: { id: VaultState; label: string; detail: string; icon: LucideIcon }[] = [
  { id: "locked", label: "Locked in safe", detail: "10 ETH sit at the vault address.", icon: VaultIcon },
  { id: "denied", label: "Early grab blocked", detail: "Day 1 call fails—even Bob can’t open it.", icon: ShieldAlertIcon },
  { id: "ready", label: "Day 10 reached", detail: "Still held until someone calls withdraw.", icon: HourglassIcon },
  { id: "unlocked", label: "Withdrawn", detail: "Withdraw call passes; ETH returns.", icon: LockOpenIcon },
];

const messageTone = {
  muted: "text-muted-foreground",
  danger: "text-destructive",
  brand: "text-brand-text",
  plain: "text-foreground",
} as const;

function markIndex(state: VaultState) {
  if (state === "denied") return 1;
  if (state === "ready") return 2;
  if (state === "unlocked") return 3;
  return 0;
}

function DayCount({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const day = useMotionValue(ready ? 10 : 1);
  const text = useTransform(() => Math.round(day.get()));

  useEffect(() => {
    const controls = animate(day, ready ? 10 : 1, {
      duration: reduced || !ready ? 0 : 1.1,
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [day, ready, reduced]);

  return <motion.span>{text}</motion.span>;
}

export function SmartContractVault() {
  const reduced = useReducedMotion() === true;
  const [state, setState] = useState<VaultState>("locked");
  const view = vaultView(state);
  const active = markIndex(state);
  const { unlocked, ready } = view;
  const [lockScope, animateLock] = useAnimate<HTMLDivElement>();

  function tryWithdraw() {
    const next = withdraw(state);
    setState(next);
    if (next === "denied" && !reduced) {
      animateLock(
        "[data-lock]",
        { transform: ["translateX(0)", "translateX(-6px)", "translateX(6px)", "translateX(-4px)", "translateX(4px)", "translateX(0)"] },
        { duration: 0.45, ease: "easeInOut" },
      );
    }
  }

  return (
    <figure aria-label="Staking lock smart contract" className="@container/vault">
      <ScPanel>
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div ref={lockScope} className="relative size-16 shrink-0">
              <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="32" cy="32" r="30" fill="none" strokeWidth="3" className="stroke-border" />
                <motion.circle
                  cx="32"
                  cy="32"
                  r="30"
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="stroke-brand"
                  initial={false}
                  animate={{ pathLength: ready ? 1 : 0.1 }}
                  transition={{ duration: reduced ? 0 : 1.1, ease: "easeInOut" }}
                />
              </svg>
              <div
                data-lock
                className={cn(
                  "absolute inset-1.5 flex items-center justify-center rounded-full border transition-colors duration-300",
                  unlocked
                    ? "border-brand bg-accent text-brand-text"
                    : state === "denied"
                      ? "border-destructive text-destructive"
                      : "border-muted-foreground/50 text-muted-foreground",
                )}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={unlocked ? "open" : "closed"}
                    className="flex"
                    initial={reduced ? false : { scale: 0.4, rotate: unlocked ? -30 : 30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4 }}
                  >
                    {unlocked ? (
                      <LockOpenIcon className="size-6" strokeWidth={1.5} />
                    ) : (
                      <LockIcon className="size-6" strokeWidth={1.5} />
                    )}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
            <div>
              <p className="text-title font-semibold text-foreground tabular-nums">
                {view.eth}{" "}
                <span className="text-body font-normal text-muted-foreground">ETH</span>
              </p>
              <p className="caption text-muted-foreground">In time-lock vault</p>
              <p className="caption text-muted-foreground tabular-nums">
                Timer: Day <DayCount ready={ready} reduced={reduced} /> of 10
              </p>
            </div>
          </div>

          <div aria-hidden className="relative h-10 overflow-hidden">
            <span className="absolute top-1/2 right-0 left-0 border-t border-dashed border-muted-foreground/40" />
            <AnimatePresence>
              {unlocked && !reduced
                ? [0, 1, 2].map((coin) => (
                    <motion.span
                      key={coin}
                      className="absolute inset-x-0 top-1/2"
                      initial={{ transform: "translateX(0%)", opacity: 0 }}
                      animate={{ transform: "translateX(100%)", opacity: [0, 1, 1, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, delay: 0.15 + coin * 0.15, ease: "easeInOut" }}
                    >
                      <span className="absolute left-0 flex size-6 -translate-1/2 items-center justify-center rounded-full bg-brand caption font-semibold text-brand-foreground shadow-[0_0_10px_var(--brand)]">
                        Ξ
                      </span>
                    </motion.span>
                  ))
                : null}
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center gap-0.5">
            <PersonAvatar
              name={state === "denied" ? "Bob" : "Alice"}
              variant={state === "denied" ? "mustache" : "short"}
              mood={unlocked ? "happy" : state === "denied" ? "angry" : "neutral"}
              showName={false}
              className="size-11"
            />
            <motion.span
              key={state === "denied" ? "bob" : unlocked ? "has" : "none"}
              className={cn(
                "caption tabular-nums",
                unlocked
                  ? "font-medium text-brand-text"
                  : state === "denied"
                    ? "font-medium text-destructive"
                    : "text-muted-foreground",
              )}
              initial={(unlocked || state === "denied") && !reduced ? { scale: 0.6, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.5, visualDuration: 0.35, delay: unlocked && !reduced ? 0.7 : 0 }}
            >
              {state === "denied" ? "Bob blocked!" : unlocked ? "+10 ETH" : "Alice"}
            </motion.span>
          </div>
        </div>

        <ol className="relative flex flex-col @[40rem]/vault:grid @[40rem]/vault:grid-cols-4 @[40rem]/vault:gap-3">
          <span
            aria-hidden
            className="absolute top-[1.375rem] bottom-[1.375rem] left-[0.875rem] w-px bg-border @[40rem]/vault:hidden"
          />
          <span
            aria-hidden
            className="absolute top-[1.375rem] bottom-[1.375rem] left-[0.875rem] w-px origin-top bg-brand motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out @[40rem]/vault:hidden"
            style={{ transform: `scaleY(${active / (MARKS.length - 1)})` }}
          />
          <span
            aria-hidden
            className="absolute top-3.5 right-[12%] left-[12%] hidden h-px bg-border @[40rem]/vault:block"
          />
          <span
            aria-hidden
            className="absolute top-3.5 right-[12%] left-[12%] hidden h-px origin-left bg-brand motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out @[40rem]/vault:block"
            style={{ transform: `scaleX(${active / (MARKS.length - 1)})` }}
          />
          {MARKS.map((mark, index) => {
            const reached = index <= active;
            const current = index === active;
            return (
              <li key={mark.id} className="relative flex gap-3 py-2 @[40rem]/vault:flex-col @[40rem]/vault:items-center @[40rem]/vault:py-0 @[40rem]/vault:text-center">
                <motion.span
                  aria-hidden
                  key={current ? "current" : "rest"}
                  initial={current && !reduced ? { scale: 0.5 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5, visualDuration: 0.35 }}
                  className={cn(
                    "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border bg-panel transition-colors",
                    current
                      ? mark.id === "denied"
                        ? "border-destructive bg-destructive text-destructive-foreground"
                        : "border-brand bg-brand text-brand-foreground"
                      : reached
                        ? "border-brand text-brand-text"
                        : "border-muted-foreground/40 text-muted-foreground",
                  )}
                >
                  <mark.icon className="size-3.5" strokeWidth={2} />
                </motion.span>
                <span className="min-w-0 pt-0.5 @[40rem]/vault:pt-0">
                  <span className="block text-body font-medium text-foreground">
                    {mark.label}
                  </span>
                  {current ? (
                    <span className="mt-0.5 block caption text-pretty text-muted-foreground">
                      {mark.detail}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="cta"
            className="min-h-(--size-control-cta) flex-1"
            icon={HandCoinsIcon}
            disabled={unlocked}
            onClick={tryWithdraw}
          >
            Try to withdraw
          </Button>
          <Button
            type="button"
            variant={ready && !unlocked ? "cta" : "softOutline"}
            size="cta"
            className="min-h-(--size-control-cta) flex-1"
            icon={FastForwardIcon}
            disabled={unlocked || ready}
            onClick={() => setState((current) => advanceLock(current))}
          >
            10 days later
          </Button>
        </div>
        {unlocked ? (
          <Button type="button" variant="ghost" size="sm" className="self-center" icon={RotateCcwIcon} onClick={() => setState(resetLock())}>
            Reset lock
          </Button>
        ) : null}

        <StableHeight samples={VAULT_STATUS_SAMPLES}>
          <p role="status" className="text-body text-muted-foreground">
            <span className={messageTone[view.message.tone]}>{view.message.text}</span>
          </p>
        </StableHeight>
      </ScPanel>
    </figure>
  );
}
