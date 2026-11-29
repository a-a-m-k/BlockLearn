"use client";

import { useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  CheckIcon,
  LayersIcon,
  RotateCcwIcon,
  ScaleIcon,
  WifiOffIcon,
  XIcon,
} from "lucide-react";
import { motion } from "motion/react";

import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  PARTICIPANTS,
  QUORUM,
  agreementView,
  type AgreementState,
  type AgreementStatus,
  type ParticipantName,
  type Vote,
} from "./quorum-model";

/** Matches the vote token’s travel. The tally updates as the token arrives. */
export const VOTE_TRAVEL_MS = 520;

type Choice = Vote | "abstain";

type Flight = {
  id: number;
  choice: Choice;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
};

const PAYMENTS = [
  { from: "Alice", to: "Bob", amount: "$22" },
  { from: "Emma", to: "Alex", amount: "$15" },
  { from: "Bob", to: "Emma", amount: "$10" },
] as const;

const CHOICE_BUTTON =
  "quorum-choice rounded-full border-2 border-border bg-card shadow-none pointer-coarse:min-h-11 pointer-coarse:min-w-11";

const FLIGHT_ICON = {
  approve: CheckIcon,
  reject: XIcon,
  abstain: WifiOffIcon,
} as const;

const FLIGHT_CLASS = {
  approve: "border-success bg-card text-success",
  reject: "border-destructive bg-card text-destructive",
  abstain: "border-border bg-muted text-foreground",
} as const;

const TOKEN = 28;

function choiceOf(state: AgreementState, name: ParticipantName): Choice | null {
  return state.votes[name] ?? null;
}

function moodFor(choice: Choice | null) {
  if (choice === "approve") return "happy" as const;
  if (choice === "reject") return "disappointed" as const;
  return "neutral" as const;
}

export function QuorumFlow({
  state,
  shown,
  reduce,
  onVote,
  onAbstain,
  onReset,
}: {
  state: AgreementState;
  shown: AgreementState;
  reduce: boolean;
  onVote: (name: ParticipantName, choice: Vote) => void;
  onAbstain: (name: ParticipantName) => void;
  onReset: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const proposalRef = useRef<HTMLDivElement>(null);
  const flightId = useRef(0);
  const [flights, setFlights] = useState<Flight[]>([]);

  function launch(name: ParticipantName, choice: Choice, origin: HTMLElement) {
    if (reduce) return;
    const panel = panelRef.current;
    const proposal = proposalRef.current;
    if (!panel || !proposal) return;
    const root = panel.getBoundingClientRect();
    const from = origin.getBoundingClientRect();
    const to = proposal.getBoundingClientRect();
    const id = flightId.current + 1;
    flightId.current = id;
    setFlights((current) => [
      ...current,
      {
        id,
        choice,
        fromX: from.left + from.width / 2 - root.left - TOKEN / 2,
        fromY: from.top + from.height / 2 - root.top - TOKEN / 2,
        toX: to.left + to.width / 2 - root.left - TOKEN / 2,
        toY: to.top + to.height / 2 - root.top - TOKEN / 2,
      },
    ]);
  }

  function choose(name: ParticipantName, choice: Choice, origin: HTMLElement) {
    const current = choiceOf(state, name);
    if (current === choice) {
      if (choice === "abstain") onAbstain(name);
      return;
    }
    // Offline sits the person out. It does not send a token to the proposal.
    if (choice !== "abstain") launch(name, choice, origin);
    if (choice === "abstain") onAbstain(name);
    else onVote(name, choice);
  }

  return (
    <div ref={panelRef} className="relative flex min-w-0 flex-col gap-1.5 sm:gap-2">
      <ProposalCard
        cardRef={proposalRef}
        shown={shown}
        reduce={reduce}
        onReset={onReset}
      />
      <div className="grid grid-cols-2 gap-1.5 @min-[36rem]:gap-2">
        {PARTICIPANTS.map((name) => (
          <ParticipantCard
            key={name}
            name={name}
            choice={choiceOf(state, name)}
            onChoose={(choice, origin) => choose(name, choice, origin)}
          />
        ))}
      </div>
      {flights.map((flight) => (
        <VoteToken
          key={flight.id}
          flight={flight}
          onDone={() =>
            setFlights((current) => current.filter((item) => item.id !== flight.id))
          }
        />
      ))}
    </div>
  );
}

function VoteToken({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const Icon = FLIGHT_ICON[flight.choice];
  return (
    <motion.span
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-20 flex items-center justify-center rounded-full border",
        FLIGHT_CLASS[flight.choice],
      )}
      style={{ width: TOKEN, height: TOKEN, willChange: "transform, opacity" }}
      initial={{ x: flight.fromX, y: flight.fromY, opacity: 1 }}
      animate={{ x: flight.toX, y: flight.toY, opacity: 0.15 }}
      transition={{ duration: VOTE_TRAVEL_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={onDone}
    >
      <Icon className="size-3.5" aria-hidden />
    </motion.span>
  );
}

function ProposalCard({
  cardRef,
  shown,
  reduce,
  onReset,
}: {
  cardRef: RefObject<HTMLDivElement | null>;
  shown: AgreementState;
  reduce: boolean;
  onReset: () => void;
}) {
  const view = agreementView(shown);
  const [showAccepted, setShowAccepted] = useState(false);

  useLayoutEffect(() => {
    if (view.status !== "accepted") {
      setShowAccepted(false);
      return;
    }
    if (reduce) {
      setShowAccepted(true);
      return;
    }
    const timer = window.setTimeout(() => setShowAccepted(true), 380);
    return () => window.clearTimeout(timer);
  }, [reduce, view.status]);

  const fill =
    view.status === "accepted"
      ? "var(--success)"
      : view.status === "rejected"
        ? "var(--destructive)"
        : "var(--brand)";
  const countId = useId();
  const markerOn =
    view.status === "accepted"
      ? "border-success bg-success"
      : view.status === "rejected"
        ? "border-destructive bg-destructive"
        : "border-brand bg-brand";

  return (
    <div
      ref={cardRef}
      className={cn(
        "quorum-meter z-10 flex flex-col overflow-visible rounded-xl border bg-card sm:rounded-2xl",
        showAccepted && "border-success/50",
        !showAccepted && view.status === "rejected" && "border-destructive/40",
        !showAccepted && view.status !== "rejected" && "border-border",
      )}
    >
      <header className="flex items-center gap-2 rounded-t-xl bg-brand/8 px-2.5 py-1.5 sm:gap-2.5 sm:rounded-t-2xl sm:px-3 sm:py-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-brand ring-1 ring-brand/15 sm:size-(--size-control)">
          <LayersIcon className="size-icon-sm sm:size-icon" aria-hidden />
        </span>
        <p className="text-chrome font-semibold text-balance text-foreground sm:text-body">
          Payment Proposal
        </p>
        <Badge
          shape="pill"
          variant="subtle"
          className="ms-auto text-chrome-meta font-medium text-foreground"
        >
          Quorum: {QUORUM} of {PARTICIPANTS.length}
        </Badge>
      </header>

      <div className="flex flex-col gap-2 px-2.5 pt-2 pb-2.5 sm:gap-2.5 sm:px-3 sm:pb-3">
        <ul
          aria-label="Payments in this proposal"
          className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
        >
          {PAYMENTS.map((payment) => (
            <li
              key={`${payment.from}-${payment.to}`}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-2 py-1 last:border-b-0"
            >
              <PersonAvatar
                name={payment.from}
                variant={faceFor(payment.from)}
                mood="neutral"
                showName={false}
                faceClassName="size-6"
                className="shrink-0"
              />
              <p className="min-w-0 truncate caption text-pretty">
                <span className="font-medium text-foreground">{payment.from}</span>
                <span className="text-muted-foreground" aria-hidden>
                  {" "}
                  →{" "}
                </span>
                <span className="sr-only"> to </span>
                <span className="font-medium text-foreground">{payment.to}</span>
              </p>
              <Badge
                shape="pill"
                variant="accent"
                className="justify-self-end text-chrome-meta font-medium tabular-nums"
              >
                {payment.amount}
              </Badge>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
            <p className="inline-flex items-center gap-1 caption font-medium text-brand-text">
              <ScaleIcon className="size-icon-sm" aria-hidden />
              Decision rule
            </p>
            <motion.p
              id={countId}
              key={view.approvals}
              className="text-chrome font-semibold text-foreground tabular-nums"
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
            >
              {view.approvals} / {QUORUM} approvals
            </motion.p>
          </div>
          <div className="px-[calc(var(--size-icon)/2)] sm:px-[calc(var(--size-icon-lg)/2)]">
            <div className="relative h-(--size-icon) sm:h-(--size-icon-lg)">
              <progress
                className="quorum-progress absolute inset-x-0 top-1/2 -translate-y-1/2"
                max={QUORUM}
                value={view.approvals}
                aria-labelledby={countId}
                style={{ ["--quorum-progress-fill" as string]: fill }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-0">
                {Array.from({ length: QUORUM + 1 }, (_, index) => {
                  const filled = view.approvals > 0 && index <= view.approvals;
                  const here = index === view.approvals;
                  return (
                    <span
                      key={index}
                      className={cn(
                        "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2",
                        here
                          ? "size-icon sm:size-icon-lg"
                          : "size-2.5 sm:size-icon",
                        filled ? markerOn : "bg-card",
                        !filled && (here ? "border-brand" : "border-border"),
                      )}
                      style={{ left: `${(index / QUORUM) * 100}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <ProposalStatus
          status={view.status}
          showAccepted={showAccepted}
          reduce={reduce}
        />

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-1.5">
          <p className="flex min-w-0 items-center justify-center gap-1 rounded-lg bg-success/10 px-1.5 py-1.5 caption font-semibold text-success">
            <CheckIcon className="size-icon-sm" aria-hidden />
            <span className="tabular-nums">{view.approvals}</span>
            Approve
          </p>
          <p className="flex min-w-0 items-center justify-center gap-1 rounded-lg bg-destructive/10 px-1.5 py-1.5 caption font-semibold text-destructive">
            <XIcon className="size-icon-sm" aria-hidden />
            <span className="tabular-nums">{view.rejections}</span>
            Reject
          </p>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            icon={RotateCcwIcon}
            className="text-muted-foreground pointer-coarse:min-h-11"
            onClick={onReset}
          >
            Reset
            <span className="sr-only"> checks</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ProposalStatus({
  status,
  showAccepted,
  reduce,
}: {
  status: AgreementStatus;
  showAccepted: boolean;
  reduce: boolean;
}) {
  if (status === "pending") return null;

  if (status === "rejected") {
    return (
      <motion.p
        className="text-center text-chrome font-semibold text-destructive"
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.25 }}
      >
        Quorum not reached
      </motion.p>
    );
  }

  return (
    <motion.p
      className="text-center text-chrome font-semibold text-success"
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
    >
      {showAccepted ? "Quorum reached · Accepted" : "Quorum reached"}
    </motion.p>
  );
}

function ParticipantCard({
  name,
  choice,
  onChoose,
}: {
  name: ParticipantName;
  choice: Choice | null;
  onChoose: (choice: Choice, origin: HTMLElement) => void;
}) {
  const offline = choice === "abstain";

  return (
    <div
      data-offline={offline ? "true" : undefined}
      className={cn(
        "z-10 flex min-w-0 flex-col gap-1.5 rounded-xl border bg-card p-2 @min-[36rem]:flex-row @min-[36rem]:flex-wrap @min-[36rem]:items-center @min-[36rem]:gap-x-2 @min-[36rem]:px-2.5 @min-[36rem]:py-2",
        offline ? "border-border/80 bg-muted/70" : "border-border",
      )}
    >
      <div
        className={cn(
          "flex min-w-0 items-center gap-1.5",
          offline && "grayscale",
        )}
      >
        <PersonAvatar
          name={name}
          variant={faceFor(name)}
          mood={moodFor(choice)}
          showName={false}
          faceClassName="size-7 @min-[36rem]:size-(--size-control)"
          className={cn("shrink-0", offline && "opacity-60")}
        />
        <p
          className={cn(
            "truncate text-chrome font-semibold @min-[36rem]:text-body",
            offline ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {name}
        </p>
      </div>
      <div
        role="group"
        aria-label={`${name}'s decision`}
        className="flex shrink-0 items-center gap-1 @min-[36rem]:ml-auto @min-[36rem]:gap-1.5"
      >
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          icon={CheckIcon}
          aria-pressed={choice === "approve"}
          aria-label={`${name}: Approve`}
          title="Approve"
          className={cn(
            CHOICE_BUTTON,
            "text-foreground",
            "aria-pressed:border-success aria-pressed:bg-success/15 aria-pressed:text-success",
          )}
          onClick={(event) => onChoose("approve", event.currentTarget)}
        />
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          icon={XIcon}
          aria-pressed={choice === "reject"}
          aria-label={`${name}: Reject`}
          title="Reject"
          className={cn(
            CHOICE_BUTTON,
            "text-muted-foreground",
            "aria-pressed:border-destructive aria-pressed:bg-destructive/15 aria-pressed:text-destructive",
          )}
          onClick={(event) => onChoose("reject", event.currentTarget)}
        />
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          icon={WifiOffIcon}
          aria-pressed={choice === "abstain"}
          aria-label={`${name}: Offline`}
          title="Offline — sits out; still counts against the quorum"
          className={cn(
            CHOICE_BUTTON,
            "text-muted-foreground",
            "aria-pressed:border-foreground/30 aria-pressed:bg-muted aria-pressed:text-foreground",
          )}
          onClick={(event) => onChoose("abstain", event.currentTarget)}
        />
      </div>
    </div>
  );
}
