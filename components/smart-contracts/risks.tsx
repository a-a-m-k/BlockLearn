"use client";

import { useState } from "react";
import {
  BugIcon,
  CloudOffIcon,
  KeyRoundIcon,
  LightbulbIcon,
  TerminalIcon,
  TimerIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

import { ScPanel } from "./shell";

const SCENARIOS = [
  {
    id: "bug",
    icon: BugIcon,
    label: "Bug",
    expected: "About 220 USDC",
    actual: "The deployed code pays 2,200 USDC. Every node runs that bug.",
  },
  {
    id: "approval",
    icon: KeyRoundIcon,
    label: "Approval",
    expected: "She only connected a site",
    actual: "She approved a contract to spend her USDC. It spends them.",
  },
  {
    id: "lock",
    icon: TimerIcon,
    label: "Lock",
    expected: "Day 9 feels long enough",
    actual: "The rule says 10 days. The call fails, and the code may be impossible to change.",
  },
  {
    id: "data",
    icon: CloudOffIcon,
    label: "Bad data",
    expected: "The field got 18 mm of rain",
    actual: "The oracle reported 4 mm. The contract pays on the report.",
  },
] as const;

export function SmartContractRisks() {
  const reduced = useReducedMotion() === true;
  const [id, setId] = useState<(typeof SCENARIOS)[number]["id"]>("bug");
  const scenario = SCENARIOS.find((item) => item.id === id) ?? SCENARIOS[0];

  return (
    <figure aria-label="Ways a valid contract execution can still go wrong">
      <ScPanel>
        <div role="group" aria-label="Failure scenario" className="flex flex-wrap gap-1.5 sm:gap-2">
          {SCENARIOS.map((item) => {
            const selected = item.id === id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                aria-label={item.label}
                title={item.label}
                onClick={() => setId(item.id)}
                className={cn(
                  "diagram-chip",
                  selected
                    ? "border-transparent bg-accent text-brand-text"
                    : "border-border bg-card text-foreground hover:border-brand/40",
                )}
              >
                <item.icon className="diagram-chip-icon" aria-hidden />
                <span className="diagram-chip-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={scenario.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: reduced ? 0.15 : 0.28 }}
            className="grid gap-2 sm:grid-cols-2"
          >
            <Outcome label="Expected" text={scenario.expected} reduced={reduced} />
            <Outcome label="What ran" text={scenario.actual} failed reduced={reduced} />
          </motion.div>
        </AnimatePresence>
      </ScPanel>
    </figure>
  );
}

function Outcome({
  label,
  text,
  failed = false,
  reduced,
}: {
  label: string;
  text: string;
  failed?: boolean;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={
        reduced ? false : failed ? { opacity: 0, scale: 0.94 } : { opacity: 0, x: -8 }
      }
      animate={
        failed && !reduced
          ? { opacity: 1, scale: 1, x: [0, -5, 5, -3, 3, 0] }
          : { opacity: 1, scale: 1, x: 0 }
      }
      transition={
        failed
          ? {
              opacity: { duration: 0.15, delay: 0.35 },
              scale: { type: "spring", bounce: 0.5, visualDuration: 0.3, delay: 0.35 },
              x: { duration: 0.4, delay: 0.5 },
            }
          : { duration: 0.25 }
      }
      className={cn(
        "relative rounded-lg border px-3 py-3",
        failed ? "border-destructive/50 bg-destructive/5" : "border-muted-foreground/40",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-1.5 caption font-medium tracking-wide uppercase",
          failed ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {failed ? (
          <TerminalIcon className="size-icon-sm" aria-hidden />
        ) : (
          <LightbulbIcon className="size-icon-sm" aria-hidden />
        )}
        {label}
      </p>
      <p className="mt-1 text-body text-pretty text-foreground">
        {failed ? (
          text
        ) : (
          <motion.span
            className="box-decoration-clone bg-[linear-gradient(var(--color-destructive),var(--color-destructive))] bg-no-repeat bg-position-[0_58%]"
            initial={reduced ? false : { backgroundSize: "0% 2px" }}
            animate={{ backgroundSize: "100% 2px" }}
            transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.75, ease: "easeOut" }}
          >
            {text}
          </motion.span>
        )}
      </p>
    </motion.div>
  );
}
