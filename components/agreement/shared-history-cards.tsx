import { FileTextIcon } from "lucide-react";

import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { cn } from "@/lib/utils";

import {
  PARTICIPANTS,
  STATUS_LABEL,
  checksFinished,
  proposalText,
  type NodeStatus,
  type ParticipantName,
  type SharedHistoryState,
} from "./shared-history-model";

const STATUS_TEXT: Record<NodeStatus, string> = {
  waiting: "text-muted-foreground",
  checking: "text-brand-text",
  approved: "text-success",
  rejected: "text-destructive",
};

const STATUS_BADGE: Record<NodeStatus, string> = {
  waiting: "bg-muted text-muted-foreground",
  checking: "bg-brand/12 text-brand-text",
  approved: "bg-success/12 text-success",
  rejected: "bg-destructive/12 text-destructive",
};

function StatusBadge({ status, badge }: { status: NodeStatus; badge: boolean }) {
  if (!badge) {
    return (
      <span className={cn("proposal-label caption whitespace-nowrap", STATUS_TEXT[status])}>
        {STATUS_LABEL[status]}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "proposal-label caption inline-flex max-w-full items-center justify-center rounded-full px-2 py-0.5 text-center",
        STATUS_BADGE[status],
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ProposalSummary({ state }: { state: SharedHistoryState }) {
  const checks = checksFinished(state);
  const accepted = state.proposal === "accepted";
  const active = !accepted;

  return (
    <div
      data-active={active}
      data-accepted={accepted}
      className="proposal-hub flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-card px-3.5 py-3 text-left"
    >
      <div className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand/12 text-brand">
          <FileTextIcon className="size-3.5" aria-hidden />
        </span>
        <p
          className={cn(
            "proposal-label caption font-medium tracking-[0.14em] uppercase",
            accepted ? "text-success" : "text-brand-text",
          )}
        >
          {accepted ? "Shared history" : "Proposed update"}
        </p>
      </div>
      <p className="proposal-label font-medium text-foreground">{proposalText()}</p>
      <progress
        className="quorum-progress"
        max={PARTICIPANTS.length}
        value={checks}
        aria-label={`${checks} of ${PARTICIPANTS.length} checks finished`}
        style={{
          ["--quorum-progress-fill" as string]: accepted ? "var(--success)" : "var(--brand)",
        }}
      />
      <p className="proposal-label caption text-muted-foreground">
        <span className="tabular-nums text-foreground">
          {checks} of {PARTICIPANTS.length}
        </span>
        {accepted ? null : " · Not shared history"}
      </p>
    </div>
  );
}

export function ParticipantRow({
  name,
  state,
  layout = "row",
  badge = false,
}: {
  name: ParticipantName;
  state: SharedHistoryState;
  layout?: "row" | "card";
  badge?: boolean;
}) {
  const status = state.status[name];
  const showBadge = badge || layout === "card";

  return (
    <div
      data-status={status}
      className={cn(
        "proposal-person min-w-0 border border-border bg-card",
        status === "approved" && "border-success/45",
        status === "checking" && "border-brand/50",
        status === "rejected" && "border-destructive/50",
        layout === "card"
          ? "flex h-full flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-center"
          : "grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl px-3 py-2.5",
        badge && layout === "row" && "rounded-2xl py-2",
      )}
    >
      <span className={cn(FACE_CHROME_CLASS, layout === "card" ? "size-10" : "size-9")}>
        <LedgerPersonFace
          variant={faceFor(name)}
          mood={status === "approved" ? "happy" : "neutral"}
          className={FACE_INSET_CLASS}
        />
      </span>
      <span
        className={cn(
          "proposal-label font-medium text-foreground",
          layout === "card" ? "max-w-full" : "min-w-0 truncate",
        )}
      >
        {name}
      </span>
      <StatusBadge status={status} badge={showBadge} />
    </div>
  );
}
