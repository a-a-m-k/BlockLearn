"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import {
  CARD_HEADING,
  NAV_BUTTON_BRAND,
  NAV_BUTTON_CLASS,
  NAV_BUTTON_MUTED,
  PANEL,
} from "@/components/explore-transaction/constants";
import { formatAmount } from "@/components/ledger/amounts";
import { faceFor } from "@/components/ledger/characters";
import { MiniFace } from "@/components/hash-chain/visuals";
import { cn } from "@/lib/utils";

const PARTS = [
  {
    id: "header",
    label: "Header / metadata",
    detail:
      "A short description of the block: what it follows, when it was assembled, and any summary of its records. The exact fields are chosen by the protocol.",
  },
  {
    id: "prev",
    label: "Previous-block reference",
    detail:
      "Where a protocol links blocks, this is usually a hash of the earlier block. Some systems reference history differently. The link, when present, is what makes a quiet edit visible.",
  },
  {
    id: "time",
    label: "Time",
    detail:
      "Many blocks carry a timestamp or another ordering clue. It records when the block claims to have been created. It is metadata, not a guarantee by itself.",
  },
  {
    id: "data",
    label: "Records",
    detail:
      "The collection the block exists to hold: payments, messages, or other state changes. Grouping them gives the ledger a batch to order and check.",
  },
  {
    id: "extra",
    label: "Protocol-specific fields",
    detail:
      "A network can add fields of its own. Those fields do not change the job of the block: hold the records, and carry a short label the next block can check.",
  },
] as const;

const RECORDS = [
  { from: "Alice", to: "Bob", amount: 22 },
  { from: "Bob", to: "Emma", amount: 2 },
  { from: "Emma", to: "Alice", amount: 5 },
  { from: "Alex", to: "Bob", amount: 8 },
];

export function BlockAnatomy() {
  const [index, setIndex] = useState(0);
  const part = PARTS[index] ?? PARTS[0];
  const last = PARTS.length - 1;

  return (
    <figure aria-label="The parts a block commonly contains.">
      <div className="explore-layout">
        <div className={cn(PANEL, "flex flex-col gap-4")}>
          <h3 className={CARD_HEADING}>Block</h3>
          <ul className="flex flex-col gap-2">
            {PARTS.map((item, itemIndex) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={itemIndex === index}
                  onClick={() => setIndex(itemIndex)}
                  className={cn(
                    "flex min-h-(--size-control-lg) w-full items-center rounded-md border px-3 text-left text-body",
                    itemIndex === index
                      ? "border-brand"
                      : "border-muted-foreground/50 hover:border-brand/40",
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className={cn(PANEL, "flex flex-col justify-between gap-4")}>
          <div className="flex flex-col gap-4">
            <h3 className={CARD_HEADING}>{part.label}</h3>
            <p className="text-body text-muted-foreground">{part.detail}</p>
          </div>
          <div className="flex items-center justify-around">
            <button
              type="button"
              aria-label="Previous block part"
              className={cn(NAV_BUTTON_CLASS, NAV_BUTTON_MUTED)}
              disabled={index === 0}
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              <ChevronLeftIcon aria-hidden className="size-icon-lg" />
            </button>
            <p className="text-body text-muted-foreground">
              {index + 1} of {PARTS.length}
            </p>
            <button
              type="button"
              aria-label="Next block part"
              className={cn(NAV_BUTTON_CLASS, index === last ? NAV_BUTTON_MUTED : NAV_BUTTON_BRAND)}
              disabled={index === last}
              onClick={() => setIndex((value) => Math.min(last, value + 1))}
            >
              <ChevronRightIcon aria-hidden className="size-icon-lg" />
            </button>
          </div>
        </div>
        <div className={cn(PANEL, "flex flex-col gap-4")}>
          <h3 className={CARD_HEADING}>Records</h3>
          <ul className="flex flex-col gap-2">
            {RECORDS.map((record) => (
              <li
                key={`${record.from}-${record.to}`}
                className="flex items-center gap-3 rounded-md border border-muted-foreground/50 px-3 py-3"
              >
                <MiniFace variant={faceFor(record.from)} />
                <span className="min-w-0 flex-1 text-body text-foreground">
                  {record.from} → {record.to}
                </span>
                <span className="text-body font-medium tabular-nums text-muted-foreground">
                  {formatAmount(record.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
