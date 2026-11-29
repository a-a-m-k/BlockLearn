import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function LedgerStatusChip({
  mismatch = false,
  className,
}: {
  mismatch?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-1 caption font-semibold tracking-wide uppercase",
        mismatch
          ? "bg-destructive/15 text-destructive"
          : "bg-success/15 text-success",
        className,
      )}
    >
      {mismatch ? "Mismatch" : "Current"}
    </span>
  );
}

export function NotebookHeading({
  face,
  title,
  detail,
  status,
  className,
  detailClassName,
}: {
  face: ReactNode;
  title: ReactNode;
  detail: ReactNode;
  status?: ReactNode;
  className?: string;
  detailClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b border-border px-4 py-3",
        className,
      )}
    >
      {face}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-chrome font-semibold text-foreground">
          {title}
        </span>
        <span
          className={cn("block caption text-muted-foreground", detailClassName)}
        >
          {detail}
        </span>
      </span>
      {status}
    </div>
  );
}

export function NotebookColumns({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 pt-3 pb-1 caption font-medium tracking-[0.14em] text-muted-foreground uppercase",
        className,
      )}
    >
      <span>Entry</span>
      <span>Amount</span>
    </div>
  );
}

export function NotebookTotal({
  total,
  tone = "brand",
  className,
}: {
  total: number;
  tone?: "brand" | "destructive";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-t border-border bg-surface px-4 py-3 text-chrome",
        className,
      )}
    >
      <span className="min-w-0 tracking-[0.12em] text-muted-foreground uppercase">
        Total recorded
      </span>
      <span
        className={cn(
          "shrink-0 font-semibold",
          tone === "destructive" ? "text-destructive" : "text-brand-text",
        )}
      >
        ${total}
      </span>
    </div>
  );
}
