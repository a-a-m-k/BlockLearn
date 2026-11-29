import { cn } from "@/lib/utils";

import { ParticipantRow, ProposalSummary } from "./shared-history-cards";
import {
  type NodeStatus,
  type ParticipantName,
  type SharedHistoryState,
} from "./shared-history-model";

const CHECKERS = ["Alex", "Emma", "Bob"] as const satisfies readonly ParticipantName[];

type LinkTone = "idle" | "live" | "done" | "alert";

function linkTone(status: NodeStatus, accepted: boolean): LinkTone {
  if (accepted || status === "approved") return "done";
  if (status === "rejected") return "alert";
  if (status === "checking") return "live";
  return "idle";
}

function checkerTone(state: SharedHistoryState): LinkTone {
  if (state.proposal === "accepted") return "done";
  const statuses = CHECKERS.map((name) => state.status[name]);
  if (statuses.some((status) => status === "rejected")) return "alert";
  if (statuses.some((status) => status === "checking" || status === "approved")) return "live";
  return "idle";
}

function TimelineLink({ tone }: { tone: LinkTone }) {
  return (
    <div className="timeline-link" data-tone={tone} aria-hidden>
      <span className="timeline-link-shaft" />
      <span className="timeline-link-arrow" />
    </div>
  );
}

function CheckerBranch({ tone }: { tone: LinkTone }) {
  return (
    <div className="history-branch" data-tone={tone} aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}

export function SharedHistoryTimeline({ state }: { state: SharedHistoryState }) {
  const proposalTone = linkTone(state.status.Alice, state.proposal === "accepted");
  const forks = checkerTone(state);

  return (
    <div className="flex min-w-0 flex-col">
      <div className="min-w-0 @[23rem]:mx-auto @[23rem]:w-fit @[23rem]:min-w-52">
        <ParticipantRow name="Alice" state={state} badge />
      </div>
      <TimelineLink tone={proposalTone} />
      <ProposalSummary state={state} />
      <div className="@[23rem]:hidden">
        <TimelineLink tone={forks} />
        <ul
          role="list"
          aria-label="Copies checking the proposal"
          className="history-checks"
          data-tone={forks}
        >
          {CHECKERS.map((name) => (
            <li key={name}>
              <span className="history-tick" data-tone={linkTone(state.status[name], state.proposal === "accepted")} />
              <ParticipantRow name={name} state={state} badge />
            </li>
          ))}
        </ul>
      </div>
      <div className="hidden min-w-0 @[23rem]:block">
        <CheckerBranch tone={forks} />
        <ul
          role="list"
          aria-label="Copies checking the proposal"
          className="grid min-w-0 list-none grid-cols-3 items-stretch gap-2 p-0"
        >
          {CHECKERS.map((name) => (
            <li key={name} className="min-w-0">
              <ParticipantRow name={name} state={state} layout="card" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const PLACEMENTS: Record<ParticipantName, string> = {
  Alice: "col-start-3 row-start-1",
  Alex: "col-start-1 row-start-3 justify-self-end",
  Bob: "col-start-5 row-start-3 justify-self-start",
  Emma: "col-start-3 row-start-5",
};

function Connector({
  name,
  state,
  axis,
  className,
}: {
  name: ParticipantName;
  state: SharedHistoryState;
  axis: "x" | "y";
  className?: string;
}) {
  const status = state.status[name];
  const tone =
    state.proposal === "accepted" || status === "approved"
      ? "bg-success"
      : status === "checking"
        ? "bg-brand"
        : "bg-border";

  return (
    <div
      aria-hidden
      className={cn(tone, axis === "y" ? "h-6 w-px" : "h-px w-6", className)}
    />
  );
}

export function SharedHistoryFlow({
  state,
  className,
}: {
  state: SharedHistoryState;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-4xl grid-cols-[minmax(0,1fr)_1.5rem_minmax(13rem,16rem)_1.5rem_minmax(0,1fr)] grid-rows-[auto_1.5rem_auto_1.5rem_auto] items-center",
        className,
      )}
    >
      <div className={cn("w-full max-w-64", PLACEMENTS.Alice)}>
        <ParticipantRow name="Alice" state={state} />
      </div>
      <Connector
        name="Alice"
        state={state}
        axis="y"
        className="col-start-3 row-start-2 justify-self-center"
      />
      <div className={cn("w-full max-w-64", PLACEMENTS.Alex)}>
        <ParticipantRow name="Alex" state={state} />
      </div>
      <Connector
        name="Alex"
        state={state}
        axis="x"
        className="col-start-2 row-start-3 justify-self-center"
      />
      <div className="col-start-3 row-start-3 w-full">
        <ProposalSummary state={state} />
      </div>
      <Connector
        name="Bob"
        state={state}
        axis="x"
        className="col-start-4 row-start-3 justify-self-center"
      />
      <div className={cn("w-full max-w-64", PLACEMENTS.Bob)}>
        <ParticipantRow name="Bob" state={state} />
      </div>
      <Connector
        name="Emma"
        state={state}
        axis="y"
        className="col-start-3 row-start-4 justify-self-center"
      />
      <div className={cn("w-full max-w-64", PLACEMENTS.Emma)}>
        <ParticipantRow name="Emma" state={state} />
      </div>
    </div>
  );
}
