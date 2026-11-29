"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  CoinsIcon,
  FactoryIcon,
  FileTextIcon,
  PackageIcon,
  PauseIcon,
  PenLineIcon,
  PlayIcon,
  WarehouseIcon,
  type LucideIcon,
} from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

import { faceIfKnown } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import type { ContentBlock } from "@/lib/chapter-content";
import { cn } from "@/lib/utils";

type KindsBlock = Extract<ContentBlock, { type: "transaction-kinds" }>;
type Kind = KindsBlock["kinds"][number];
type Row = Kind["before"][number];

const EASE = [0.22, 1, 0.36, 1] as const;
const STEP_MS = 1100;

const STEPS = [
  {
    label: "Create",
    text: "The request is written. Shared state is still the before column.",
  },
  {
    label: "Sign",
    text: "A signature authorizes this exact request.",
  },
  {
    label: "Broadcast",
    text: "The request is sent to the other copies.",
  },
  {
    label: "Validate",
    text: "Those copies check it against the rules.",
  },
  {
    label: "Record",
    text: "If it follows the rules, the after column becomes the shared record.",
  },
] as const;

const KIND_ICONS: Record<string, LucideIcon> = {
  payment: CoinsIcon,
  asset: PackageIcon,
  record: FileTextIcon,
};

const VIEW_W = 400;
const VIEW_H = 110;
const HANDOVER_PATH = "M 12 34 C 110 102, 290 102, 388 34";

type Phase = "idle" | "playing" | "paused" | "done";

export function TransactionKinds({ block }: { block: KindsBlock }) {
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const reduced = useReducedMotion() === true;
  const kind = block.kinds[index] ?? block.kinds[0];
  const last = STEPS.length - 1;
  const playing = phase === "playing";
  const settled = phase === "idle" || phase === "done" || reduced;
  const recorded = settled || step >= last;

  useEffect(() => {
    if (reduced || phase !== "playing" || step >= last) return;
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, last));
    }, STEP_MS);
    return () => window.clearTimeout(timeout);
  }, [phase, step, last, reduced]);

  useEffect(() => {
    if (reduced || phase !== "playing" || step < last) return;
    const timeout = window.setTimeout(() => setPhase("done"), STEP_MS);
    return () => window.clearTimeout(timeout);
  }, [phase, step, last, reduced]);

  if (!kind) return null;

  function selectKind(next: number) {
    setIndex(next);
    setStep(0);
    setPhase("idle");
  }

  function play() {
    if (reduced) return;
    if (phase === "playing") {
      setPhase("paused");
      return;
    }
    if (phase === "done" || step >= last) setStep(0);
    setPhase("playing");
  }

  function selectStep(next: number) {
    setStep(next);
    setPhase(reduced ? "done" : "paused");
  }

  const current = STEPS[step] ?? STEPS[0];
  const status = reduced
    ? phase === "idle"
      ? "Animation is off. The after column is the accepted result."
      : `${current.label}. ${current.text}`
    : phase === "idle"
      ? "Press See the flow to walk the request from create to record."
      : `${playing ? "Playing" : phase === "done" ? "Finished" : "Paused"}. ${current.label}. ${current.text}`;

  const focus =
    phase === "idle" || reduced
      ? null
      : step === 0
        ? "before"
        : step <= 2
          ? "transaction"
          : "after";

  return (
    <figure aria-label="The same transaction idea as a payment, an asset transfer, or a record update.">
      <div
        role="group"
        aria-label="Transaction action"
        className="mb-4 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
      >
        {block.kinds.map((item, itemIndex) => {
          const selected = itemIndex === index;
          const Icon = KIND_ICONS[item.id] ?? FileTextIcon;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              aria-label={item.label}
              title={item.label}
              className={cn(
                "diagram-chip",
                selected
                  ? "border-transparent bg-accent text-brand-text"
                  : "border-border bg-card text-foreground hover:border-brand/40",
              )}
              onClick={() => selectKind(itemIndex)}
            >
              <Icon aria-hidden className="diagram-chip-icon" />
              <span className="diagram-chip-label">{item.label}</span>
            </button>
          );
        })}
      </div>

      {kind.id === "asset" ? (
        <AssetHandover step={step} phase={phase} reduced={reduced} />
      ) : null}

      <div className="grid min-w-0 items-stretch gap-2 @[60rem]/chapter:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.25fr)_auto_minmax(0,1fr)] @[60rem]/chapter:gap-3">
        <StateCard
          title="Shared state (before)"
          kinds={block.kinds}
          rows={kind.before}
          active={focus === "before"}
        />
        <FlowArrow travel={playing && step === 2} />
        <TransactionCard
          kind={kind}
          active={focus === "transaction"}
          signed={!reduced && phase !== "idle" && step >= 1}
        />
        <FlowArrow travel={playing && step === 2} />
        <StateCard
          title="Shared state (after acceptance)"
          kinds={block.kinds}
          rows={recorded ? kind.after : kind.before}
          active={focus === "after"}
          pending={!recorded}
          pinStatus
          showDeltas={recorded}
          animateDeltas={!settled}
        />
      </div>

      <div className="mt-4 flex items-center gap-2 sm:mt-5 sm:gap-4">
        <button
          type="button"
          aria-label={
            playing
              ? "Pause"
              : phase === "paused" && step < last
                ? "Resume"
                : "See the flow"
          }
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-45 sm:size-auto sm:min-h-10 sm:gap-2 sm:py-1 sm:pr-4 sm:pl-1"
          onClick={play}
          disabled={reduced}
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-brand text-brand-foreground">
            {playing ? (
              <PauseIcon aria-hidden className="size-icon-sm" />
            ) : (
              <PlayIcon aria-hidden className="size-icon-sm" />
            )}
          </span>
          <span className="hidden caption font-medium text-foreground sm:inline">
            {playing
              ? "Pause"
              : phase === "paused" && step < last
                ? "Resume"
                : "See the flow"}
          </span>
        </button>

        <ol
          aria-label="Request stages"
          className="relative grid min-w-0 flex-1 grid-cols-5"
        >
          <span
            aria-hidden
            className="absolute top-[0.4rem] right-[10%] left-[10%] h-px bg-border"
          />
          {STEPS.map((item, itemIndex) => {
            const currentStep = phase !== "idle" && itemIndex === step;
            const reached = phase !== "idle" && itemIndex < step;
            const resting = phase === "idle" && itemIndex === 0;
            const active = currentStep || resting;
            return (
              <li key={item.label} className="relative min-w-0">
                <button
                  type="button"
                  className="flex min-h-11 w-full flex-col items-center justify-start gap-1.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-0"
                  aria-label={item.label}
                  aria-current={active ? "step" : undefined}
                  onClick={() => selectStep(itemIndex)}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "z-10 size-2.5 rounded-full bg-muted-foreground/35",
                      reached && "bg-brand",
                      active && "size-3 bg-brand ring-4 ring-brand/20",
                    )}
                  />
                  <span
                    className={cn(
                      "caption text-center text-muted-foreground max-sm:sr-only",
                      active && "font-medium text-foreground max-sm:not-sr-only",
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </figure>
  );
}

function handoverTarget(step: number, phase: Phase, reduced: boolean) {
  if (reduced || phase === "done" || step >= 4) return 1;
  if (phase === "idle" || step < 2) return 0;
  if (step === 2) return 0.46;
  return 0.74;
}

function AssetHandover({
  step,
  phase,
  reduced,
}: {
  step: number;
  phase: Phase;
  reduced: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const progress = useMotionValue(reduced ? 1 : 0);
  const unitX = useMotionValue(1);
  const unitY = useMotionValue(1);
  const layoutTick = useMotionValue(0);
  const target = handoverTarget(step, phase, reduced);
  const atDistributor = target === 1;
  const atManufacturer = target === 0;
  const moving = !reduced && phase === "playing" && step >= 2 && step < 4;

  const x = useTransform(() => {
    const t = progress.get();
    const unit = unitX.get();
    layoutTick.get();
    const path = pathRef.current;
    if (!path || unit === 0) return 0;
    return path.getPointAtLength(t * path.getTotalLength()).x * unit;
  });
  const y = useTransform(() => {
    const t = progress.get();
    const unit = unitY.get();
    layoutTick.get();
    const path = pathRef.current;
    if (!path || unit === 0) return 0;
    return path.getPointAtLength(t * path.getTotalLength()).y * unit;
  });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => {
      const box = svg.getBoundingClientRect();
      unitX.set(box.width / VIEW_W);
      unitY.set(box.height / VIEW_H);
      layoutTick.set(layoutTick.get() + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [layoutTick, unitX, unitY]);

  useEffect(() => {
    const animation = animate(progress, target, {
      duration: reduced ? 0 : 0.85,
      ease: EASE,
    });
    return () => animation.stop();
  }, [progress, reduced, target]);

  return (
    <div className="diagram-stack mb-3 gap-0" aria-hidden>
      <div className="grid grid-cols-[minmax(4rem,5.5rem)_minmax(0,1fr)_minmax(4rem,5.5rem)] items-start gap-2 @[40rem]/chapter:grid-cols-[7rem_minmax(0,1fr)_7rem] @[40rem]/chapter:gap-4">
        <Party
          icon={FactoryIcon}
          name="Manufacturer"
          detail={atDistributor ? "Released" : "Holds"}
          active={atManufacturer}
        />
        <div className="min-w-0">
          <div className="mx-auto flex w-fit max-w-full items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5 text-foreground">
            <FileTextIcon aria-hidden className="size-icon shrink-0 text-brand-text" />
            <span className="min-w-0">
              <span className="block caption font-medium">Transfer custody</span>
              <span className="block caption text-muted-foreground">#SH-2048</span>
            </span>
          </div>
          <div className="relative mt-1 h-20 w-full @[40rem]/chapter:h-28">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full text-border"
            >
              <path
                ref={pathRef}
                d={HANDOVER_PATH}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <PackageToken x={x} y={y} moving={moving} />
          </div>
        </div>
        <Party
          icon={WarehouseIcon}
          name="Distributor"
          detail={atDistributor ? "Received" : "Waiting"}
          active={atDistributor && (reduced || phase !== "idle")}
        />
      </div>
    </div>
  );
}

function PackageToken({
  x,
  y,
  moving,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  moving: boolean;
}) {
  return (
    <motion.span
      className={cn(
        "absolute top-0 left-0 -mt-[1.125rem] -ml-[1.125rem] flex size-9 items-center justify-center rounded-full border bg-card text-brand-text",
        moving ? "border-brand" : "border-border",
      )}
      style={{ x, y, willChange: moving ? "transform" : "auto" }}
    >
      <PackageIcon aria-hidden className="size-icon-sm" />
    </motion.span>
  );
}

function Party({
  icon: Icon,
  name,
  detail,
  active,
}: {
  icon: LucideIcon;
  name: string;
  detail: string;
  active: boolean;
}) {
  return (
    <motion.div
      className="flex min-w-0 flex-col items-center gap-1.5 text-center"
      animate={{ y: active ? -2 : 0 }}
      transition={{ duration: 0.28, ease: EASE }}
      style={{ willChange: active ? "transform" : "auto" }}
    >
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-2xl border transition-colors sm:size-14",
          active
            ? "border-brand bg-accent text-brand-text"
            : "border-border bg-card text-muted-foreground",
        )}
      >
        <Icon aria-hidden className="size-icon sm:size-6" />
      </span>
      <span className="caption font-medium text-balance text-foreground">{name}</span>
      <span className="caption text-balance text-muted-foreground">{detail}</span>
    </motion.div>
  );
}

function StateCard({
  title,
  kinds,
  rows,
  active,
  pending = false,
  pinStatus = false,
  showDeltas = false,
  animateDeltas = false,
}: {
  title: string;
  kinds: Kind[];
  rows: Row[];
  active: boolean;
  pending?: boolean;
  pinStatus?: boolean;
  showDeltas?: boolean;
  animateDeltas?: boolean;
}) {
  const measures = pinStatus
    ? kinds.flatMap((item) => [
        { key: `${item.id}-pending`, rows: item.before, showDeltas: false },
        { key: `${item.id}-recorded`, rows: item.after, showDeltas: true },
      ])
    : kinds.map((item) => ({
        key: item.id,
        rows: item.before,
        showDeltas: false,
      }));

  return (
    <div
      className={cn(
        "diagram-stack",
        pending && "border-dashed",
        active && "ring-2 ring-brand",
      )}
    >
      <p className="caption font-medium tracking-[0.14em] text-brand-text uppercase">
        {title}
      </p>
      <div className="mt-2 grid">
        {measures.map((measure) => (
          <div
            key={measure.key}
            className="invisible col-start-1 row-start-1 min-w-0"
            aria-hidden="true"
            inert
          >
            <StateRows rows={measure.rows} showDeltas={measure.showDeltas} />
            {pinStatus ? <StatusLine /> : null}
          </div>
        ))}
        <div className="col-start-1 row-start-1 min-w-0 self-start">
          <StateRows
            rows={rows}
            showDeltas={showDeltas}
            animateDeltas={animateDeltas}
          />
          {pinStatus ? <StatusLine hidden={!pending} /> : null}
        </div>
      </div>
    </div>
  );
}

function StatusLine({ hidden = false }: { hidden?: boolean }) {
  return (
    <p
      className={cn("caption text-muted-foreground", hidden && "invisible")}
      aria-hidden={hidden || undefined}
    >
      Not in the ledger yet
    </p>
  );
}

function StateRows({
  rows,
  showDeltas,
  animateDeltas = false,
}: {
  rows: Row[];
  showDeltas: boolean;
  animateDeltas?: boolean;
}) {
  return (
    <div className="divide-y divide-border">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-2 py-2.5 sm:gap-3"
        >
          <span className="flex min-w-0 items-center gap-2">
            <RowMark label={row.label} />
            <span className="truncate font-medium text-foreground">{row.label}</span>
          </span>
          <span className="flex min-w-0 shrink items-center justify-end gap-1.5 sm:gap-2">
            {row.value.includes("SH-2048") ? (
              <PackageIcon aria-hidden className="size-icon-sm shrink-0 text-brand-text" />
            ) : null}
            <span className="min-w-0 text-end font-medium text-balance text-foreground tabular-nums">
              {row.value}
            </span>
            {row.delta ? (
              <span className="grid shrink-0">
                <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                  <Delta value={row.delta} animate={false} />
                </span>
                {showDeltas ? (
                  <span className="col-start-1 row-start-1">
                    <Delta value={row.delta} animate={animateDeltas} />
                  </span>
                ) : null}
              </span>
            ) : null}
          </span>
        </div>
      ))}
    </div>
  );
}

function Delta({ value, animate }: { value: string; animate: boolean }) {
  const negative = value.startsWith("-");
  const positive = value.startsWith("+");
  return (
    <motion.span
      initial={animate ? { opacity: 0, scale: 0.92 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: animate ? 0.28 : 0, ease: EASE }}
      className={cn(
        "rounded-md px-1.5 py-0.5 caption font-medium tabular-nums",
        negative && "bg-destructive/15 text-destructive",
        positive && "bg-success/15 text-success",
        !negative && !positive && "bg-accent text-brand-text",
      )}
    >
      {value}
    </motion.span>
  );
}

function TransactionCard({
  kind,
  active,
  signed,
}: {
  kind: Kind;
  active: boolean;
  signed: boolean;
}) {
  return (
    <div
      className={cn(
        "diagram-panel diagram-pad flex min-w-0 items-center gap-2.5 sm:gap-3 @[40rem]/chapter:gap-5",
        active && "ring-2 ring-brand",
      )}
    >
      <span className="relative hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-accent text-brand-text @[40rem]/chapter:flex @[60rem]/chapter:size-20">
        <FileTextIcon aria-hidden className="size-8 @[60rem]/chapter:size-10" strokeWidth={1.75} />
        <AnimatePresence>
          {signed ? (
            <motion.span
              key="signed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground"
              aria-hidden
            >
              {kind.id === "asset" ? (
                <PenLineIcon className="size-3" />
              ) : (
                <CheckIcon className="size-3" />
              )}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
      <div className="min-w-0 flex-1">
        <p className="caption font-medium tracking-[0.14em] text-brand-text uppercase">
          Transaction (proposed change)
        </p>
        <dl className="mt-1">
          {kind.lines.map((line) => (
            <div
              key={line.label}
              className="flex items-baseline justify-between gap-3 border-b border-border py-1.5 last:border-0"
            >
              <dt className="shrink-0 caption text-muted-foreground">{line.label}</dt>
              <dd className="flex min-w-0 items-center justify-end gap-1.5 text-end font-medium text-pretty text-foreground">
                {line.value.includes("SH-2048") ? (
                  <PackageIcon aria-hidden className="size-icon-sm shrink-0 text-brand-text" />
                ) : null}
                <span className="min-w-0 text-balance">{line.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        {signed ? (
          <p className="mt-2 flex items-center gap-1.5 caption font-medium text-brand-text @[40rem]/chapter:hidden">
            {kind.id === "asset" ? (
              <PenLineIcon aria-hidden className="size-3.5" />
            ) : (
              <CheckIcon aria-hidden className="size-3.5" />
            )}
            Signed
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FlowArrow({ travel }: { travel: boolean }) {
  return (
    <div className="flex items-center justify-center text-brand-text" aria-hidden>
      <motion.span
        className="flex"
        animate={
          travel
            ? { scale: [1, 1.2, 1], opacity: [0.55, 1, 0.55] }
            : { scale: 1, opacity: 1 }
        }
        transition={travel ? { duration: 0.8, ease: EASE } : { duration: 0.2 }}
      >
        <ArrowRightIcon className="size-icon rotate-90 @[60rem]/chapter:rotate-0" />
      </motion.span>
    </div>
  );
}

function RowMark({ label }: { label: string }) {
  const face = faceIfKnown(label);
  if (face) {
    return (
      <span className={cn(FACE_CHROME_CLASS, "size-8")}>
        <LedgerPersonFace
          variant={face}
          mood="neutral"
          className={FACE_INSET_CLASS}
        />
      </span>
    );
  }

  const Icon = /manufacturer/i.test(label)
    ? FactoryIcon
    : /distributor/i.test(label)
      ? WarehouseIcon
      : /certification|record/i.test(label)
        ? FileTextIcon
        : PackageIcon;
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-brand-text">
      <Icon aria-hidden className="size-icon-sm" />
    </span>
  );
}
