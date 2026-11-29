"use client";

import { useId, useState } from "react";
import {
  ArrowLeftRightIcon,
  BlocksIcon,
  BookOpenIcon,
  FileCodeIcon,
  Link2Icon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";
import { cn } from "@/lib/utils";

const STAGES: {
  id: string;
  chapter: string;
  title: string;
  detail: string;
  connects: string;
  icon: LucideIcon;
}[] = [
  {
    id: "ledger",
    chapter: "Chapter 1",
    title: "Shared copies, no lone pen",
    detail:
      "Instead of trusting Bob’s solo notebook, every participant keeps a copy so nobody can quietly pad old numbers alone.",
    connects: "Gives everyone a copy to compare—where every later piece writes.",
    icon: BookOpenIcon,
  },
  {
    id: "blocks",
    chapter: "Chapter 2",
    title: "Hash-linked pages",
    detail:
      "Records are sealed onto numbered blocks, and each header stores the previous block’s hash so a single altered digit scrambles the fingerprint.",
    connects: "Makes tampering jump right out—without yet picking the winner.",
    icon: BlocksIcon,
  },
  {
    id: "agreement",
    chapter: "Chapter 3",
    title: "Consensus & the rulebook",
    detail:
      "Validators check proposals and settle on one history under a shared protocol, while governance decides who may join or change the rules.",
    connects: "Turns separate copies into one agreed chain, even during forks.",
    icon: UsersIcon,
  },
  {
    id: "transactions",
    chapter: "Chapter 4",
    title: "Signed requests",
    detail:
      "Wallets hold private keys that stamp a digital signature onto each request, proving who asked before nodes pack it into a block.",
    connects: "Stops forged napkins and duplicate spend attempts at the door.",
    icon: ArrowLeftRightIcon,
  },
  {
    id: "contracts",
    chapter: "Chapter 5",
    title: "Code on the ledger",
    detail:
      "A transaction can call a program deployed on the chain, and every honest node runs the exact same if-then rules—bugs, oracles, and all.",
    connects: "Lets strangers or rivals automate rules without a middleman.",
    icon: FileCodeIcon,
  },
];

export function CourseSynthesis() {
  const name = useId();
  const detailId = useId();
  const reduced = useReducedMotion() === true;
  const [id, setId] = useState(STAGES[0].id);
  const [announcement, setAnnouncement] = useState("");
  const selectedIndex = STAGES.findIndex((stage) => stage.id === id);
  const selected = STAGES[selectedIndex] ?? STAGES[0];
  const SelectedIcon = selected.icon;
  const progress = selectedIndex / (STAGES.length - 1);

  function select(nextId: string) {
    const next = STAGES.find((stage) => stage.id === nextId) ?? STAGES[0];
    setId(next.id);
    setAnnouncement(`${next.chapter}. ${next.title}. ${next.connects}`);
  }

  return (
    <DiagramFrame label="Five chapters, one connected machine" className="@container/synth">
      <p className="text-pretty text-foreground">
        Follow one update from a signed request, through optional contract code and consensus, into a hash-linked block on every copy.
      </p>
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Parts of the system</legend>
        <div className="relative grid gap-1 @[48rem]/synth:grid-cols-5 @[48rem]/synth:gap-0">
          <span
            aria-hidden
            className="pointer-events-none absolute top-7 bottom-7 left-7 w-px overflow-hidden bg-border @[48rem]/synth:hidden"
          >
            <motion.span
              className="absolute inset-0 origin-top bg-brand will-change-transform"
              initial={false}
              animate={{ scaleY: Math.max(progress, 0.001) }}
              transition={{ type: "spring", bounce: 0.12, visualDuration: 0.45 }}
            />
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute top-7 right-[10%] left-[10%] hidden h-px overflow-hidden bg-border @[48rem]/synth:block"
          >
            <motion.span
              className="absolute inset-0 origin-left bg-brand will-change-transform"
              initial={false}
              animate={{ scaleX: Math.max(progress, 0.001) }}
              transition={{ type: "spring", bounce: 0.12, visualDuration: 0.45 }}
            />
          </span>
          {STAGES.map((stage, index) => {
            const checked = stage.id === selected.id;
            const reached = index <= selectedIndex;
            const Icon = stage.icon;
            return (
              <label
                key={stage.id}
                className="group relative flex min-w-0 cursor-pointer items-center gap-3 rounded-lg p-2 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 @[48rem]/synth:flex-col @[48rem]/synth:gap-2 @[48rem]/synth:text-center"
              >
                <input
                  type="radio"
                  name={name}
                  value={stage.id}
                  checked={checked}
                  onChange={() => select(stage.id)}
                  className="sr-only"
                />
                <motion.span
                  className={cn(
                    "relative grid size-10 shrink-0 place-items-center rounded-full border",
                    checked
                      ? "border-brand bg-brand text-brand-foreground shadow-sm"
                      : reached
                        ? "border-brand/60 bg-accent text-brand-text"
                        : "border-border bg-card text-brand-text group-hover:border-brand/50",
                  )}
                  animate={
                    reduced || !checked
                      ? { scale: 1 }
                      : { scale: [1, 1.08, 1] }
                  }
                  transition={
                    checked
                      ? { duration: 0.45, times: [0, 0.4, 1] }
                      : { duration: 0.2 }
                  }
                >
                  <Icon className="size-5" aria-hidden />
                </motion.span>
                <span className="min-w-0">
                  <span className="caption block font-medium tracking-[0.14em] text-brand-text uppercase">
                    {stage.chapter}
                  </span>
                  <span
                    className={cn(
                      "block text-balance transition-colors",
                      checked
                        ? "font-semibold text-foreground"
                        : "font-medium text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {stage.title}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={selected.id}
          aria-labelledby={detailId}
          className="flex gap-3 rounded-lg border border-border bg-surface p-3 sm:gap-4 sm:p-5"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: reduced ? 0.15 : 0.3 }}
        >
          <motion.span
            className="hidden size-10 shrink-0 place-items-center rounded-lg bg-accent text-brand-text sm:grid"
            initial={reduced ? false : { scale: 0.7, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", bounce: 0.45, visualDuration: 0.4 }}
          >
            <SelectedIcon className="size-5" aria-hidden />
          </motion.span>
          <div className="min-w-0">
            <h3 id={detailId} className="text-foreground">
              <span className="caption block font-medium tracking-[0.14em] text-brand-text uppercase">
                {selected.chapter}
              </span>
              <span className="mt-0.5 block font-semibold">{selected.title}</span>
            </h3>
            <p className="mt-2 text-pretty">{selected.detail}</p>
            <p className="mt-3 flex gap-2 rounded-md border-l-2 border-brand bg-accent px-3 py-2 text-pretty text-foreground">
              <Link2Icon className="mt-1 size-4 shrink-0 text-brand-text" aria-hidden />
              <span>{selected.connects}</span>
            </p>
          </div>
        </motion.article>
      </AnimatePresence>
    </DiagramFrame>
  );
}
