"use client";

import { ChevronRightIcon } from "lucide-react";

import { formatAmount } from "@/components/ledger/amounts";
import { LedgerEntryRow } from "@/components/ledger/ledger-entry-row";
import {
  LedgerStatusChip,
  NotebookColumns,
  NotebookHeading,
  NotebookTotal,
} from "@/components/ledger/notebook-frame";
import type {
  FaceGaze,
  FaceMood,
  FaceVariant,
} from "@/components/ledger/person-face";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { cn } from "@/lib/utils";

import { MAX_AMOUNT, type AmountEntry } from "@/components/ledger/types";

type NotebookTone = "default" | "brand" | "destructive";

type NotebookCopyProps = {
  name: string;
  variant: FaceVariant;
  mood: FaceMood;
  gaze?: FaceGaze;
  entries: AmountEntry[];
  editable?: boolean;
  tone?: NotebookTone;
  amountTone?: "default" | "brand" | "destructive";
  newRowIndex: number | null;
  onAmountChange?: (index: number, amount: number) => void;
  /** Shared by every copy so the phone list opens one row at a time. */
  accordionName: string;
  /** Grid slot, used to aim the network lines. */
  position?: string;
  className?: string;
};

const TONE_BORDER = {
  default: "border-border",
  brand: "border-brand",
  destructive: "border-destructive",
} as const;

function CopyEntries({
  entries,
  editable,
  amountTone,
  newRowIndex,
  onAmountChange,
  compact,
  compactBelowLg,
  className,
}: {
  entries: AmountEntry[];
  editable?: boolean;
  amountTone: "default" | "brand" | "destructive";
  newRowIndex: number | null;
  onAmountChange?: (index: number, amount: number) => void;
  compact?: boolean;
  compactBelowLg?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("flex min-w-0 flex-col", className)}>
      {entries.map((entry, index) => {
        const isNew = newRowIndex === index;
        return (
          <LedgerEntryRow
            key={`${entry.from}-${entry.to}-${index}`}
            from={entry.from}
            to={entry.to}
            amount={entry.amount}
            maxAmount={MAX_AMOUNT}
            isLast={index === entries.length - 1}
            rowTone={isNew ? "brand" : "default"}
            amountTone={
              amountTone !== "default" ? amountTone : isNew ? "brand" : "default"
            }
            editable={editable}
            compact={compact}
            compactBelowLg={compactBelowLg}
            animateIn={isNew}
            onAmountChange={
              onAmountChange
                ? (amount) => onAmountChange(index, amount)
                : undefined
            }
          />
        );
      })}
    </ul>
  );
}

export function NotebookCopy({
  name,
  variant,
  mood,
  gaze,
  entries,
  editable,
  tone = "default",
  amountTone = "default",
  newRowIndex,
  onAmountChange,
  accordionName,
  position,
  className,
}: NotebookCopyProps) {
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const lastAmount = entries.length > 0 ? entries[entries.length - 1].amount : 0;
  const mismatch = tone === "destructive";
  const entryLabel = entries.length === 1 ? "1 entry" : `${entries.length} entries`;

  const avatar = (className: string) => (
    <div className={className}>
      <LedgerPersonFace
        variant={variant}
        mood={mood}
        gaze={gaze}
        className={FACE_INSET_CLASS}
      />
    </div>
  );

  return (
    <article
      data-notebook-copy
      data-network-node={position}
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-surface sm:h-full",
        TONE_BORDER[tone],
        className,
      )}
    >
      <details name={accordionName} className="sm:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-2.5 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
          <span className="sr-only">
            {`${name}'s copy, ${mismatch ? "Mismatch" : "Current"}, ${entryLabel}, last transaction ${lastAmount}$`}
          </span>
          <span aria-hidden className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
            <span className="flex min-w-0 items-center gap-1.5">
              <ChevronRightIcon
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 in-open:rotate-90 motion-reduce:transition-none"
              />
              {avatar(cn(FACE_CHROME_CLASS, "size-6 rounded-lg"))}
              <span className="whitespace-nowrap font-semibold text-foreground">
                {name}
              </span>
            </span>
            <span className="ml-auto flex items-center gap-2">
              <LedgerStatusChip
                mismatch={mismatch}
                className="shrink-0 px-1.5 py-0.5"
              />
              <span className="shrink-0 caption text-muted-foreground tabular-nums">
                {lastAmount}$
              </span>
            </span>
          </span>
        </summary>
        <CopyEntries
          entries={entries}
          editable={editable}
          amountTone={amountTone}
          newRowIndex={newRowIndex}
          onAmountChange={onAmountChange}
          compact
          className="max-h-44 overflow-y-auto border-t border-border"
        />
      </details>

      <div data-notebook-body className="hidden min-h-0 flex-col sm:flex lg:h-full lg:flex-1">
        <NotebookHeading
          className="gap-2 px-2.5 py-2 lg:gap-3 lg:px-4 lg:py-3"
          detailClassName="hidden lg:block"
          face={avatar(cn(FACE_CHROME_CLASS, "size-7 rounded-lg lg:size-9"))}
          title={`${name}'s copy`}
          detail="Shared ledger"
          status={
            <LedgerStatusChip
              mismatch={mismatch}
              className="shrink-0 max-lg:px-1.5 max-lg:py-0.5"
            />
          }
        />
        <NotebookColumns className="hidden lg:flex" />
        <div className="min-h-0 overflow-y-auto lg:flex-1">
          <CopyEntries
            entries={entries}
            editable={editable}
            amountTone={amountTone}
            newRowIndex={newRowIndex}
            onAmountChange={onAmountChange}
            compactBelowLg
          />
        </div>
        <div className="lg:mt-auto">
          <NotebookTotal
            total={total}
            tone={mismatch ? "destructive" : "brand"}
            className="px-2.5 py-1.5 text-chrome-meta lg:px-4 lg:py-3 lg:text-chrome"
          />
        </div>
      </div>
    </article>
  );
}
