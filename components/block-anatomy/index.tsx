"use client";

import type { LucideIcon } from "lucide-react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CodeIcon,
  FileTextIcon,
  LayersIcon,
  Link2Icon,
} from "lucide-react";
import { useState } from "react";

import {
  CARD_HEADING,
  NAV_BUTTON_BRAND,
  NAV_BUTTON_CLASS,
  NAV_BUTTON_MUTED,
} from "@/components/explore-transaction/constants";
import { formatAmount } from "@/components/ledger/amounts";
import { faceFor } from "@/components/ledger/characters";
import { MiniFace } from "@/components/hash-chain/visuals";
import { cn } from "@/lib/utils";

const PARTS: readonly {
  id: "header" | "prev" | "time" | "data" | "extra";
  label: string;
  detail: string;
  icon: LucideIcon;
}[] = [
  {
    id: "header",
    label: "Header / metadata",
    detail:
      "A short description of the block: what it follows, when it was assembled, and any summary of its records. The exact fields are chosen by the protocol.",
    icon: FileTextIcon,
  },
  {
    id: "prev",
    label: "Previous-block reference",
    detail:
      "Where a protocol links blocks, this is usually a hash of the earlier block. Some systems reference history differently. The link, when present, is what makes a quiet edit visible.",
    icon: Link2Icon,
  },
  {
    id: "time",
    label: "Time",
    detail:
      "Many blocks carry a timestamp or another ordering clue. It records when the block claims to have been created. It is metadata, not a guarantee by itself.",
    icon: ClockIcon,
  },
  {
    id: "data",
    label: "Records",
    detail:
      "The collection the block exists to hold: payments, messages, or other state changes. Grouping them gives the ledger a batch to order and check.",
    icon: LayersIcon,
  },
  {
    id: "extra",
    label: "Protocol-specific fields",
    detail:
      "A network can add fields of its own. Those fields do not change the job of the block: hold the records, and carry a short label the next block can check.",
    icon: CodeIcon,
  },
];

const RECORDS = [
  { from: "Alice", to: "Bob", amount: 22 },
  { from: "Bob", to: "Emma", amount: 2 },
  { from: "Emma", to: "Alice", amount: 5 },
  { from: "Alex", to: "Bob", amount: 8 },
];

/** Shared shell. Below `md` the padding is tighter; `md+` matches the previous panel padding. */
const ANATOMY_PANEL =
  "flex min-w-0 flex-col gap-2.5 rounded-md border border-muted-foreground/50 px-3 py-3 md:gap-4 md:px-5 md:py-6";

function RecordList({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-1.5 md:gap-2", className)}>
      {RECORDS.map((record) => (
        <li
          key={`${record.from}-${record.to}`}
          className="flex min-w-0 items-center gap-2.5 rounded-md border border-muted-foreground/50 px-2.5 py-1.5 md:gap-3 md:px-3 md:py-3"
        >
          <MiniFace variant={faceFor(record.from)} />
          <span className="min-w-0 flex-1 text-body text-pretty text-foreground">
            {record.from} → {record.to}
          </span>
          <span className="shrink-0 text-body font-medium tabular-nums text-muted-foreground">
            {formatAmount(record.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BlockAnatomy() {
  const [index, setIndex] = useState(0);
  const part = PARTS[index] ?? PARTS[0];
  const last = PARTS.length - 1;
  const PartIcon = part.icon;

  return (
    <figure aria-label="The parts a block commonly contains." className="min-w-0">
      <div
        className={cn(
          "explore-layout",
          "max-md:flex-col max-md:flex-nowrap max-md:gap-2.5",
          "max-md:[&>*]:w-full max-md:[&>*]:min-w-0 max-md:[&>*]:flex-none",
        )}
      >
        <div className={ANATOMY_PANEL}>
          <h3 className={cn(CARD_HEADING, "text-balance")}>Block</h3>
          <ul className="flex flex-col gap-0.5 md:gap-2">
            {PARTS.map((item, itemIndex) => {
              const Icon = item.icon;
              const selected = itemIndex === index;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setIndex(itemIndex)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md text-left text-body outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      "min-h-(--size-control-lg) border px-3",
                      "max-md:!min-h-11 max-md:!border-0 max-md:px-2.5 max-md:py-1.5",
                      selected
                        ? "border-brand max-md:bg-accent max-md:font-semibold"
                        : "border-muted-foreground/50 hover:border-brand/40 max-md:hover:bg-muted",
                    )}
                  >
                    <Icon
                      aria-hidden
                      className={cn(
                        "size-icon shrink-0 md:hidden",
                        selected ? "text-brand-text" : "text-muted-foreground",
                      )}
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-pretty",
                        selected ? "text-brand-text" : "text-foreground",
                      )}
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={cn(ANATOMY_PANEL, "justify-between max-md:justify-start")}>
          <div className="flex flex-col gap-2 md:gap-4">
            <h3 className={cn(CARD_HEADING, "flex items-center gap-2 text-balance")}>
              <PartIcon
                aria-hidden
                className="size-icon shrink-0 text-brand-text md:hidden"
              />
              {part.label}
            </h3>
            <p className="text-body text-pretty text-muted-foreground">{part.detail}</p>
          </div>
          <div className="flex items-center justify-between gap-3 md:justify-around">
            <button
              type="button"
              aria-label="Previous block part"
              className={cn(NAV_BUTTON_CLASS, NAV_BUTTON_MUTED, "max-md:!size-11")}
              disabled={index === 0}
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              <ChevronLeftIcon aria-hidden className="size-icon md:size-icon-lg" />
            </button>
            <p className="text-body text-muted-foreground tabular-nums">
              {index + 1} of {PARTS.length}
            </p>
            <button
              type="button"
              aria-label="Next block part"
              className={cn(
                NAV_BUTTON_CLASS,
                index === last ? NAV_BUTTON_MUTED : NAV_BUTTON_BRAND,
                "max-md:!size-11",
              )}
              disabled={index === last}
              onClick={() => setIndex((value) => Math.min(last, value + 1))}
            >
              <ChevronRightIcon aria-hidden className="size-icon md:size-icon-lg" />
            </button>
          </div>
        </div>

        <div className={cn(ANATOMY_PANEL, "max-md:hidden")}>
          <h3 className={cn(CARD_HEADING, "text-balance")}>Records</h3>
          <RecordList />
        </div>
      </div>
    </figure>
  );
}
