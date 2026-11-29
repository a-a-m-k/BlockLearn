"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CheckIcon,
  CircleCheckIcon,
  FileTextIcon,
  RefreshCwIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";

import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { cn } from "@/lib/utils";

const TRANSACTION = "Alice → Bob $22";

const STAGES = [
  {
    step: "1",
    title: "Proposed change",
    text: "Alice creates a transaction request.",
    compact: "Alice creates a transaction request.",
  },
  {
    step: "2",
    title: "Network validation",
    text: "Each participant checks the request against the network rules.",
    compact: "Participants check the request.",
  },
  {
    step: "3",
    title: "Recorded in shared ledger",
    text: "The validated request is added to a block and shared with everyone.",
    compact: "Added to a block and shared.",
  },
] as const;

const PEERS = ["Alice", "Bob", "Emma"] as const;

const RULES = [
  "Signature is valid.",
  "Transaction follows network rules.",
  "Sender is authorized to perform this action.",
] as const;

/** One finite pass, started when the figure is in view. The run stays under five seconds. */
const BEAT = {
  showValidate: 0,
  alice: 1,
  bob: 2,
  emma: 3,
  rule0: 4,
  rule1: 5,
  rule2: 6,
  showRecord: 7,
  recorded: 8,
} as const;

const MARKS = [480, 1200, 1580, 1960, 2360, 2720, 3080, 3480, 4200] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

type TxSlot = "propose" | "validate" | "record";
type Point = { x: number; y: number };
type Link = { id: string; d: string };

function round(value: number) {
  return Math.round(value);
}

function curve(from: Point, to: Point) {
  const bend = Math.max(12, (to.y - from.y) / 2);
  return `M ${from.x} ${from.y} C ${from.x} ${from.y + bend}, ${to.x} ${to.y - bend}, ${to.x} ${to.y}`;
}

function measureLinks(root: HTMLElement): Link[] {
  const hub = root.querySelector<HTMLElement>("[data-hub]");
  if (!hub) return [];
  const bounds = root.getBoundingClientRect();
  const hubRect = hub.getBoundingClientRect();
  const hubPoint = {
    x: round(hubRect.left - bounds.left + hubRect.width / 2),
    y: round(hubRect.top - bounds.top),
  };
  const links: Link[] = [];
  for (const peer of root.querySelectorAll<HTMLElement>("[data-peer]")) {
    const id = peer.dataset.peer;
    if (!id) continue;
    const rect = peer.getBoundingClientRect();
    links.push({
      id,
      d: curve(
        {
          x: round(rect.left - bounds.left + rect.width / 2),
          y: round(rect.bottom - bounds.top),
        },
        hubPoint,
      ),
    });
  }
  return links;
}

function TransactionPill({
  check = false,
  className,
}: {
  check?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "caption inline-flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-lg bg-accent px-2 py-1 font-medium text-pretty text-brand-text",
        check && "w-full",
        className,
      )}
    >
      <CubeIcon />
      <span className="min-w-0">{TRANSACTION}</span>
      {check ? <CheckIcon aria-hidden className="size-icon shrink-0 text-brand" /> : null}
    </span>
  );
}

function TxSlot({
  name,
  shown,
  reduced,
  check = false,
  className,
}: {
  name: TxSlot;
  shown: boolean;
  reduced: boolean;
  check?: boolean;
  className?: string;
}) {
  return (
    <motion.span
      data-tx={name}
      className={cn("inline-flex max-w-full min-w-0", check && "w-full", className)}
      initial={false}
      animate={
        shown
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: reduced ? 0 : 6 }
      }
      transition={{ duration: shown && !reduced ? 0.32 : 0, ease: EASE }}
    >
      <TransactionPill check={check} className={check ? "w-full" : undefined} />
    </motion.span>
  );
}

const stroke = {
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Spark({ x, y, size = 8 }: { x: number; y: number; size?: number }) {
  const half = size / 2;
  return (
    <path
      d={`M${x} ${y - half} V${y + half} M${x - half} ${y} H${x + half}`}
      fill="none"
      {...stroke}
      strokeWidth="1.6"
    />
  );
}

function IsoCube({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" {...stroke} strokeWidth="1.5">
      <path d="M0 5.2 7.2 1.2 14.4 5.2 7.2 9.2Z" />
      <path d="M0 5.2 V12.6 L7.2 16.6 V9.2" />
      <path d="M14.4 5.2 V12.6 L7.2 16.6" />
    </g>
  );
}

function CubeIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-icon-sm shrink-0" aria-hidden>
      <path
        d="M8 1.6 13.5 4.8 8 8 2.5 4.8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 4.8 V11.2 L8 14.4 V8 M13.5 4.8 V11.2 L8 14.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProposedArt() {
  return (
    <svg
      viewBox="0 0 132 150"
      className="mx-auto block h-auto w-full max-w-11 md:max-w-[4.25rem] lg:max-w-[5rem] xl:max-w-[6.5rem]"
      aria-hidden
    >
      <Spark x={18} y={28} size={11} />
      <Spark x={32} y={14} size={6} />
      <path
        d="M40 28 H78 L102 52 V120 a8 8 0 0 1 -8 8 H40 a8 8 0 0 1 -8 -8 V36 a8 8 0 0 1 8 -8 Z"
        fill="var(--card)"
        {...stroke}
        strokeWidth="1.7"
      />
      <path d="M78 28 V52 H102" fill="none" {...stroke} strokeWidth="1.7" />
      <rect x="50" y="58" width="38" height="32" rx="5.5" fill="none" {...stroke} strokeWidth="1.55" />
      <IsoCube x={61.8} y={65.2} />
      <path d="M48 104 H90" fill="none" {...stroke} strokeWidth="2.6" />
      <path d="M54 116 H84" fill="none" {...stroke} strokeWidth="1.55" />
    </svg>
  );
}

function StageArrow() {
  return (
    <div className="flex min-w-0 shrink-0 justify-center py-0.5 lg:items-center lg:py-0" aria-hidden>
      <svg viewBox="0 0 16 28" className="block h-3 w-3 text-brand md:h-5 md:w-3.5 lg:hidden">
        <path d="M8 1.5 V20.5 M2.2 15.2 8 25.2 13.8 15.2" fill="none" {...stroke} strokeWidth="1.7" />
      </svg>
      <svg viewBox="0 0 40 16" className="hidden h-4 w-6 text-brand lg:block xl:w-9">
        <path d="M1 8 H32 M24.5 1.8 34.5 8 24.5 14.2" fill="none" {...stroke} strokeWidth="1.7" />
      </svg>
    </div>
  );
}

function StageCard({
  step,
  title,
  text,
  compact,
  children,
}: {
  step: string;
  title: string;
  text: string;
  compact: string;
  children: React.ReactNode;
}) {
  return (
    <article className="flex h-auto w-full min-w-0 max-w-full flex-col gap-1.5 rounded-xl border border-border bg-card px-2 py-2 md:gap-2.5 md:rounded-2xl md:px-3 md:py-3 lg:h-full lg:gap-3 lg:px-2.5 lg:py-2.5 xl:gap-4 xl:px-4 xl:py-4">
      <header className="flex min-w-0 items-start gap-1.5 md:gap-2">
        <span
          aria-hidden
          className="grid size-5 shrink-0 place-items-center rounded-full bg-brand caption font-medium text-brand-foreground md:size-6"
        >
          {step}
        </span>
        <div className="min-w-0">
          <h3 className="text-chrome font-medium text-balance text-foreground md:text-body">
            <span className="sr-only">Stage {step}. </span>
            {title}
          </h3>
          <p className="caption text-pretty text-muted-foreground">
            <span className="@[68rem]/path:hidden">{compact}</span>
            <span className="hidden @[68rem]/path:inline">{text}</span>
          </p>
        </div>
      </header>
      <div className="flex min-w-0 max-w-full flex-1 flex-col justify-center">{children}</div>
    </article>
  );
}

function PeerCard({ name, checked, reduced }: { name: string; checked: boolean; reduced: boolean }) {
  return (
    <li
      data-peer={name}
      className="flex min-w-0 max-w-full flex-col items-center gap-0.5 rounded-lg border border-border bg-card px-1 py-1 text-center md:gap-1.5 md:rounded-xl md:px-1.5 md:py-2 lg:px-1 lg:py-2 xl:gap-1.5 xl:px-1.5 xl:py-2.5"
    >
      <span className={cn(FACE_CHROME_CLASS, "size-6 max-w-full md:size-8 xl:size-9")}>
        <LedgerPersonFace
          variant={faceFor(name)}
          mood={checked ? "happy" : "neutral"}
          className={FACE_INSET_CLASS}
        />
      </span>
      <span className="max-w-full caption font-medium leading-tight text-balance text-foreground">
        {name}
      </span>
      <span className="grid min-h-4 w-full min-w-0 place-items-center md:min-h-6">
        {checked ? (
          <motion.span
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-full bg-success/12 p-0.5 caption font-medium text-balance text-success md:px-1.5 md:py-0.5 xl:gap-1 xl:px-2"
          >
            <CheckIcon aria-hidden className="size-icon-sm shrink-0" />
            <span className="sr-only md:not-sr-only">Checked</span>
          </motion.span>
        ) : (
          <span className="sr-only">Not checked yet</span>
        )}
      </span>
    </li>
  );
}

function ValidationStage({
  beat,
  reduced,
  showValidate,
}: {
  beat: number;
  reduced: boolean;
  showValidate: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const shownRules = reduced ? RULES.length : beat >= BEAT.rule0 ? beat - BEAT.rule0 + 1 : 0;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => setLinks(measureLinks(root));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [beat]);

  return (
    <div ref={rootRef} className="relative flex min-w-0 max-w-full flex-col gap-1.5 md:gap-4 lg:gap-3 xl:gap-6">
      {links.length > 0 ? (
        <svg className="pointer-events-none absolute inset-0 size-full max-w-full" aria-hidden>
          {links.map((link) => (
            <path
              key={link.id}
              d={link.d}
              fill="none"
              stroke="var(--muted-foreground)"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      ) : null}
      <ul
        role="list"
        aria-label="Participants"
        className="relative z-10 grid min-w-0 grid-cols-3 justify-center gap-1 md:gap-2 md:[grid-template-columns:repeat(3,minmax(0,7.75rem))] lg:gap-1 xl:gap-2"
      >
        {PEERS.map((name, index) => (
          <PeerCard
            key={name}
            name={name}
            reduced={reduced}
            checked={reduced || beat >= BEAT.alice + index}
          />
        ))}
      </ul>
      <article
        data-hub
        className="relative z-10 min-w-0 max-w-full rounded-lg border border-border bg-card px-3 py-2.5 md:rounded-xl md:px-4 md:py-3.5 xl:px-5 xl:py-4"
      >
        <div className="flex min-w-0 items-center gap-2 md:gap-2.5">
          <FileTextIcon aria-hidden className="size-icon shrink-0 text-brand" />
          <TxSlot name="validate" shown={showValidate} reduced={reduced} className="min-w-0 flex-1" />
        </div>
        <ul role="list" className="mt-2 grid min-w-0 gap-1 md:mt-2.5 md:gap-1.5 xl:mt-3 xl:gap-2">
          {RULES.map((rule, index) => {
            const shown = index < shownRules;
            return (
              <motion.li
                key={rule}
                initial={false}
                animate={{ opacity: shown ? 1 : 0 }}
                transition={{ duration: reduced || !shown ? 0 : 0.28, ease: EASE }}
                className="caption flex min-w-0 items-center gap-1.5 text-pretty text-foreground"
              >
                <CircleCheckIcon aria-hidden className="size-icon-sm shrink-0 text-success" />
                <span className="min-w-0 leading-none">{rule}</span>
              </motion.li>
            );
          })}
        </ul>
      </article>
    </div>
  );
}

function GhostRow() {
  return (
    <div className="flex min-w-0 items-center gap-1.5 px-0.5 py-0.5 text-brand/70 md:gap-2 md:px-1 md:py-1" aria-hidden>
      <CubeIcon />
      <span className="grid min-w-0 flex-1 gap-1 md:gap-1.5">
        <span className="h-0.5 w-14 max-w-full rounded-full bg-current" />
        <span className="h-0.5 w-9 max-w-full rounded-full bg-current opacity-60" />
      </span>
    </div>
  );
}

function LedgerStage({ show, reduced }: { show: boolean; reduced: boolean }) {
  return (
    <div className="relative mx-auto w-full min-w-0 max-w-full px-1 pt-1.5 md:max-w-sm md:px-3 md:pt-3 lg:px-1 lg:pt-2 xl:max-w-[15.5rem] xl:px-3 xl:pt-4">
      <div aria-hidden className="absolute inset-x-2.5 top-0 bottom-3.5 rounded-xl border border-brand/35 bg-card md:inset-x-5 md:bottom-6 md:rounded-2xl xl:inset-x-6 xl:bottom-7" />
      <div aria-hidden className="absolute inset-x-1 top-0.5 bottom-1.5 rounded-xl border border-brand/60 bg-card md:inset-x-2.5 md:top-1.5 md:bottom-2.5 md:rounded-2xl xl:inset-x-3 xl:top-2 xl:bottom-3.5" />
      <div className="relative min-w-0 max-w-full rounded-xl border border-brand bg-card px-1.5 py-1.5 shadow-sm md:rounded-2xl md:px-2 md:py-2 xl:px-2.5 xl:py-2.5">
        <GhostRow />
        <div className="my-1 md:my-1.5">
          <TxSlot name="record" shown={show} reduced={reduced} check />
        </div>
        <GhostRow />
      </div>
    </div>
  );
}

export function TransactionPath() {
  const reduced = useReducedMotion() === true;
  const figureRef = useRef<HTMLElement>(null);
  const [beat, setBeat] = useState<number>(BEAT.recorded);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (reduced) {
      setBeat(BEAT.recorded);
      return;
    }

    const root = figureRef.current;
    if (!root) return;

    let timers: number[] = [];
    let began = false;
    setBeat(-1);

    const start = () => {
      if (began) return;
      began = true;
      setStarted(true);
      const origin = performance.now();
      timers = MARKS.map((at, index) =>
        window.setTimeout(() => setBeat(index), Math.max(0, at - (performance.now() - origin))),
      );
    };

    if (run > 0) {
      start();
      return () => {
        for (const timer of timers) window.clearTimeout(timer);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start();
      },
      { threshold: 0.45 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduced, run]);

  const finished = started && beat >= BEAT.recorded;
  const showValidate = reduced || beat >= BEAT.showValidate;
  const showRecord = reduced || beat >= BEAT.showRecord;

  function renderStage(index: number, activeBeat: number) {
    if (index === 0) {
      return (
        <StageCard {...STAGES[0]}>
          <div className="flex min-w-0 max-w-full flex-col items-center gap-2.5 px-1 py-1 md:gap-3 md:px-2 md:py-2 xl:gap-3.5 xl:px-3 xl:py-2.5">
            <div className="w-fit shrink-0 rounded-lg border border-border px-2 py-1.5 md:rounded-xl md:px-3 md:py-2.5 xl:px-3.5 xl:py-3">
              <ProposedArt />
            </div>
            <TxSlot name="propose" shown reduced={reduced} />
          </div>
        </StageCard>
      );
    }
    if (index === 1) {
      return (
        <StageCard {...STAGES[1]}>
          <ValidationStage beat={activeBeat} reduced={reduced} showValidate={showValidate} />
        </StageCard>
      );
    }
    return (
      <StageCard {...STAGES[2]}>
        <LedgerStage show={showRecord} reduced={reduced} />
      </StageCard>
    );
  }

  return (
    <figure
      ref={figureRef}
      aria-labelledby="transaction-path-title"
      className="@container/path diagram-shell flex w-full min-w-0 max-w-full flex-col gap-2 border border-border px-2.5 py-2.5 md:gap-3.5 md:px-4 md:py-4 lg:gap-4 lg:px-4 lg:py-4 xl:px-7 xl:py-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2 sm:pb-2.5">
        <p
          id="transaction-path-title"
          className="caption font-medium tracking-[0.14em] text-brand uppercase text-balance md:tracking-[0.16em]"
        >
          One request, three stages
        </p>

        {reduced ? null : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={RefreshCwIcon}
            className="min-h-10 shrink-0 px-3.5"
            disabled={!finished}
            aria-label="Replay"
            onClick={() => {
              setStarted(false);
              setRun((value) => value + 1);
            }}
          >
            Replay
          </Button>
        )}
      </div>

      <div className="grid w-full min-w-0 max-w-full grid-cols-1 items-stretch gap-1 md:gap-2.5 @[68rem]/path:grid-cols-[minmax(0,0.86fr)_auto_minmax(0,1.85fr)_auto_minmax(0,0.9fr)] @[68rem]/path:gap-x-1 @[68rem]/path:gap-y-0 xl:gap-x-2">
        {renderStage(0, beat)}
        <StageArrow />
        {renderStage(1, beat)}
        <StageArrow />
        {renderStage(2, beat)}
      </div>

      <figcaption className="caption border-t border-border pt-2 text-pretty text-muted-foreground md:pt-3">
        Each participant checks its own copy against the network rules. Passing these checks is not
        the agreement that records the payment.
      </figcaption>
    </figure>
  );
}
