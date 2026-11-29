"use client";

import { useState } from "react";
import {
  BotIcon,
  BugIcon,
  LockIcon,
  ShieldAlertIcon,
  SparklesIcon,
  UmbrellaIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { cn } from "@/lib/utils";

import { ScPanel } from "./shell";

const SCENARIOS = [
  {
    id: "bug",
    icon: BugIcon,
    label: "Decimal bug",
    actor: "Alice",
    mood: "disappointed" as const,
    actorNote: "Pool drained by a typo",
    expected: "Alice swaps 0.1 ETH expecting ~220 USDC.",
    actual: "A decimal bug in the deployed code pays 2,200 USDC instead—and every honest node runs that bug.",
  },
  {
    id: "approval",
    icon: ShieldAlertIcon,
    label: "Bob’s scam approval",
    actor: "Bob",
    mood: "happy" as const,
    actorNote: "Bob’s contract spent her USDC",
    expected: "Alice clicks “Free VIP Airdrop” thinking she’s only claiming a free badge.",
    actual: "She confirmed “Allow this contract to spend your USDC.” Bob’s contract pulls her USDC later without asking again.",
  },
  {
    id: "lock",
    icon: LockIcon,
    label: "Day-9 emergency",
    actor: "Alice",
    mood: "disappointed" as const,
    actorNote: "No early override exists",
    expected: "An emergency comes up on Day 9—surely someone can unlock her 10 ETH a day early?",
    actual: "The deployed rule says 10 days, with no support desk or edit button. Every node rejects the call.",
  },
  {
    id: "data",
    icon: UmbrellaIcon,
    label: "Umbrella-rigged oracle",
    actor: "Bob",
    mood: "happy" as const,
    actorNote: "Contract trusted the bad report",
    expected: "18 mm of storm rain soaked Emma’s farm, so no drought payout should fire.",
    actual: "A faulty (or umbrella-blocked!) oracle reported 4 mm. The contract only sees 4 mm and pays out anyway.",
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
            <Outcome label="What Alice expected" text={scenario.expected} reduced={reduced} />
            <Outcome
              label="What the code actually ran"
              text={scenario.actual}
              failed
              reduced={reduced}
              actor={scenario.actor}
              mood={scenario.mood}
              actorNote={scenario.actorNote}
            />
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
  actor,
  mood,
  actorNote,
}: {
  label: string;
  text: string;
  failed?: boolean;
  reduced: boolean;
  actor?: string;
  mood?: "happy" | "disappointed";
  actorNote?: string;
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
        "relative flex flex-col justify-between gap-2.5 rounded-lg border px-3 py-3",
        failed ? "border-destructive/50 bg-destructive/5" : "border-muted-foreground/40",
      )}
    >
      <div>
        <p
          className={cn(
            "flex items-center gap-1.5 caption font-medium tracking-wide uppercase",
            failed ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {failed ? (
            <BotIcon className="size-icon-sm" aria-hidden />
          ) : (
            <SparklesIcon className="size-icon-sm" aria-hidden />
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
      </div>
      {failed && actor && mood ? (
        <div className="flex items-center gap-2 border-t border-destructive/20 pt-2">
          <PersonAvatar
            name={actor}
            variant={faceFor(actor)}
            mood={mood}
            showName={false}
            className="size-7 shrink-0"
          />
          <span className="caption text-muted-foreground">{actorNote}</span>
        </div>
      ) : null}
    </motion.div>
  );
}
