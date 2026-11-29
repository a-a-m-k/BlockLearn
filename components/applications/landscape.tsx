"use client";

import { useId, useState } from "react";
import {
  Building2Icon,
  FileKey2Icon,
  IdCardIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";

import { RadioOption } from "./radio-option";

const APPLICATIONS: {
  id: string;
  title: string;
  detail: string;
  icon: LucideIcon;
  parties: string;
  record: string;
  problem: string;
}[] = [
  {
    id: "supply",
    title: "Supply chains",
    detail: "Goods changing hands",
    icon: TruckIcon,
    parties: "A factory, a carrier, and a port.",
    record:
      "Who holds crate NL-418, and the moment custody moved from the factory to the carrier.",
    problem:
      "If the carrier keeps the only log, the port has to trust a handoff it cannot check. A late or rewritten line is the port’s problem to discover.",
  },
  {
    id: "identity",
    title: "Digital identity",
    detail: "Credentials other parties can check",
    icon: IdCardIcon,
    parties: "A graduate, a university, and an employer.",
    record: "The degree the university issued, and the fact that this university issued it.",
    problem:
      "If the employer must phone one office for the only copy, that office can lose the file or alter it. The graduate needs a credential the employer can verify.",
  },
  {
    id: "assets",
    title: "Asset ownership",
    detail: "Who holds a claim",
    icon: FileKey2Icon,
    parties: "A seller, a buyer, and a registry.",
    record: "Who holds the warehouse receipt, and the transfer that changed the holder.",
    problem:
      "If one registrar can alter the title and the other parties have no copy to compare, ownership rests on that office alone.",
  },
  {
    id: "records",
    title: "Cross-organization records",
    detail: "One case, several writers",
    icon: Building2Icon,
    parties: "A hospital, a lab, and an insurer.",
    record: "The history of one test result, including who released it and who received it.",
    problem:
      "If the insurer maintains the only authoritative copy, the hospital and the lab cannot tell an update from an edit.",
  },
];

const FACTS = [
  ["Who shares it", "parties"],
  ["The shared record", "record"],
  ["What a single keeper creates", "problem"],
] as const;
const VISUALS: Record<
  string,
  { tone: string; node: string; chips: [string, string, string] }
> = {
  supply: {
    tone: "bg-cyan-500/10 border-cyan-500/30",
    node: "bg-cyan-500/20 text-cyan-900 dark:text-cyan-100",
    chips: ["Factory", "Carrier", "Port"],
  },
  identity: {
    tone: "bg-violet-500/10 border-violet-500/30",
    node: "bg-violet-500/20 text-violet-900 dark:text-violet-100",
    chips: ["Graduate", "University", "Employer"],
  },
  assets: {
    tone: "bg-amber-500/10 border-amber-500/30",
    node: "bg-amber-500/20 text-amber-900 dark:text-amber-100",
    chips: ["Seller", "Buyer", "Registry"],
  },
  records: {
    tone: "bg-emerald-500/10 border-emerald-500/30",
    node: "bg-emerald-500/20 text-emerald-900 dark:text-emerald-100",
    chips: ["Hospital", "Lab", "Insurer"],
  },
};

export function ApplicationLandscape() {
  const name = useId();
  const titleId = useId();
  const reduced = useReducedMotion() === true;
  const [id, setId] = useState(APPLICATIONS[0].id);
  const [announcement, setAnnouncement] = useState("");
  const selected = APPLICATIONS.find((item) => item.id === id) ?? APPLICATIONS[0];
  const SelectedIcon = selected.icon;
  const visual = VISUALS[selected.id];

  function select(nextId: string) {
    const next = APPLICATIONS.find((item) => item.id === nextId) ?? APPLICATIONS[0];
    setId(next.id);
    setAnnouncement(`${next.title}. ${next.problem}`);
  }

  return (
    <DiagramFrame
      label="Four applications for a shared record"
      className="@container/apps"
    >
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-chrome font-medium text-foreground sm:mb-3">
          Examples
        </legend>
        <div className="grid gap-2 sm:gap-2.5 @[32rem]/apps:grid-cols-2 @[56rem]/apps:grid-cols-4">
          {APPLICATIONS.map((item) => (
            <RadioOption
              key={item.id}
              name={name}
              value={item.id}
              checked={item.id === selected.id}
              onSelect={() => select(item.id)}
              title={item.title}
              detail={item.detail}
              icon={item.icon}
            />
          ))}
        </div>
      </fieldset>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={selected.id}
          aria-labelledby={titleId}
          className="grid gap-3 rounded-lg border border-border bg-surface p-3.5 sm:gap-3.5 sm:p-5 @[40rem]/apps:grid-cols-3"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0.12 : 0.28 }}
        >
          <div
            className={`relative min-h-28 overflow-hidden rounded-md border p-3 sm:min-h-32 sm:p-4 @[40rem]/apps:col-span-3 ${visual.tone}`}
            aria-hidden
          >
            <div className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-border/80" />
            <div className="pointer-events-none absolute left-1/2 top-6 h-[calc(100%-3rem)] w-px -translate-x-1/2 bg-border/70" />
            <div className="relative grid h-full grid-cols-3 grid-rows-2 items-center gap-2 sm:gap-3">
              <div
                className={`col-start-2 row-start-1 grid h-10 place-items-center rounded-md border border-border/70 text-brand-text sm:h-12 ${visual.node}`}
              >
                <SelectedIcon className="size-5 sm:size-6" />
              </div>
              <div className="col-span-3 row-start-2 flex items-center justify-between gap-1.5 sm:gap-2">
                {visual.chips.map((chip) => (
                  <span
                    key={chip}
                    className={`min-w-0 flex-1 truncate rounded-md border border-border/80 px-2 py-1 text-center caption ${visual.node}`}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <h3
            id={titleId}
            className="flex items-center gap-2 font-semibold text-foreground @[40rem]/apps:col-span-3"
          >
            <motion.span
              className="grid size-10 place-items-center rounded-md bg-accent text-brand-text"
              initial={reduced ? false : { scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.45, visualDuration: 0.35 }}
            >
              <SelectedIcon className="size-5" aria-hidden />
            </motion.span>
            {selected.title}
          </h3>
          {FACTS.map(([label, key], index) => (
            <motion.p
              key={key}
              className="min-w-0 text-pretty"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.05 + index * 0.05, duration: 0.25 }}
            >
              <span className="block caption font-medium text-brand-text">{label}</span>
              <span className="mt-1 block text-foreground">{selected[key]}</span>
            </motion.p>
          ))}
        </motion.article>
      </AnimatePresence>
    </DiagramFrame>
  );
}
