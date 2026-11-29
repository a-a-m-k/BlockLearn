"use client";

import { memo, useLayoutEffect, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

import { faceFor } from "@/components/ledger/characters";
import { LedgerPersonFace, type FaceMood } from "@/components/ledger/person-face";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { cn } from "@/lib/utils";

import { CONFIRM_BLOCKS, CONFIRM_STEP_MS, MESSAGE_TRAVEL, PARTICIPANTS, PROPOSALS, TIMELINE, messageArrival, unit, type HistoryId, type ParticipantName } from "./competing-histories-model";
import { BRANCH_A, BRANCH_B, CONFIRM_H, CONFIRM_W, CONFIRM_X, CONFIRM_Y, PATH_A, PATH_B, PATH_EXTEND, PERSON_X, PROPOSAL_A, PROPOSAL_B, SHARED, SHARED_LEFT, SHARED_TOP, VIEW_H, VIEW_W, type Box } from "./competing-histories-layout";
import { LegendLine, viewers, seenLabel } from "./competing-histories-chrome";

export function MobileFork() {
  return (
    <div className="grid grid-cols-2 gap-x-2 sm:hidden">
      <div className="col-span-2 flex justify-center">
        <p className="rounded-lg border border-border bg-card px-3 py-1.5 text-center">
          <span className="caption block text-muted-foreground">Shared history</span>
          <span className="block font-medium text-foreground">Block 100</span>
        </p>
      </div>
      <div className="col-span-2 flex justify-center pt-1" aria-hidden="true">
        <div className="h-3 w-0.5 bg-foreground" />
      </div>
      <div className="relative h-6" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -right-[0.25rem] h-0.5 bg-brand" />
        <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-brand" />
      </div>
      <div className="relative h-6" aria-hidden="true">
        <div className="absolute top-0 right-1/2 -left-[0.25rem] h-0.5 bg-amber-600 dark:bg-amber-400" />
        <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-amber-600 dark:bg-amber-400" />
      </div>
      <MobileHistoryCard history="A" />
      <MobileHistoryCard history="B" />
    </div>
  );
}

export function MobileHistoryCard({ history }: { history: HistoryId }) {
  const people = viewers(history);
  const branch =
    history === "A"
      ? "border-brand"
      : "border-amber-600 dark:border-amber-400";
  const label =
    history === "A"
      ? "text-brand-text"
      : "text-amber-700 dark:text-amber-300";

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-lg border bg-card px-2 py-2",
        branch,
      )}
    >
      <p className={cn("caption font-medium", label)}>History {history}</p>
      <p className="text-pretty text-chrome text-foreground">{PROPOSALS[history]}</p>
      <ul className="mt-auto flex flex-wrap justify-center gap-2" aria-label={seenLabel(history)}>
        {people.map((person) => (
          <li key={person.name} className="min-w-0">
            <PersonAvatar
              name={person.name}
              variant={faceFor(person.name)}
              mood="neutral"
              faceClassName="size-6"
            />
          </li>
        ))}
      </ul>
    </article>
  );
}

export const StoryScene = memo(function StoryScene({
  progress,
  split,
  resolved,
}: {
  progress: MotionValue<number>;
  split: boolean;
  resolved: boolean;
}) {
  const splitStart = unit(TIMELINE.split.start);
  const splitDrawn = unit(TIMELINE.split.start + 1200);
  const messageStart = unit(TIMELINE.messages.start);
  const resolveStart = unit(TIMELINE.resolve.start);
  const resolveFade = unit(TIMELINE.resolve.start + 1100);
  const extendStart = unit(TIMELINE.resolve.start + 900);
  const extendEnd = unit(TIMELINE.resolve.end);

  const branchDraw = useTransform(progress, [splitStart, splitDrawn], [0, 1], {
    clamp: true,
  });
  const branchOffset = useTransform(branchDraw, [0, 1], [1, 0]);
  const branchVisible = useTransform(
    progress,
    [splitStart, splitStart + 0.012],
    [0, 1],
    { clamp: true },
  );
  const legendOpacity = useTransform(
    progress,
    [splitStart, unit(TIMELINE.split.start + 350)],
    [0, 1],
    { clamp: true },
  );
  const amberOpacity = useTransform(
    progress,
    [splitStart, splitDrawn, resolveStart, resolveFade],
    [0, 1, 1, 0.45],
    { clamp: true },
  );
  const spokeOpacity = useTransform(
    progress,
    [splitStart, splitDrawn, messageStart, unit(TIMELINE.messages.start + 500)],
    [0.45, 0.2, 0.2, 0.1],
    { clamp: true },
  );
  const selectedOpacity = useTransform(
    progress,
    [resolveStart, unit(TIMELINE.resolve.start + 500)],
    [0, 1],
    { clamp: true },
  );
  const extendDraw = useTransform(progress, [extendStart, extendEnd], [0, 1], {
    clamp: true,
  });
  const extendOffset = useTransform(extendDraw, [0, 1], [1, 0]);
  const extendVisible = useTransform(
    progress,
    [extendStart, extendStart + 0.012],
    [0, 1],
    { clamp: true },
  );
  return (
    <div className="hidden flex-col gap-2 sm:flex">
      <ul
        aria-label="Participants"
        className="grid grid-cols-4 gap-1 text-center"
      >
        {PARTICIPANTS.map((person) => (
          <ParticipantBadge
            key={person.name}
            progress={progress}
            name={person.name}
            history={person.history}
          />
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-auto w-full text-foreground"
        aria-hidden="true"
      >
        <motion.g style={{ opacity: spokeOpacity }}>
          {PERSON_X.map((x) => (
            <line
              key={x}
              x1={x}
              y1={2}
              x2={SHARED_TOP.x}
              y2={SHARED_TOP.y}
              stroke="currentColor"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          ))}
        </motion.g>
        <path
          d={`M 8 ${SHARED.y} H ${SHARED_LEFT.x}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <motion.path
          d={PATH_A}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="butt"
          pathLength={1}
          strokeDasharray="1"
          className="text-brand"
          style={{ strokeDashoffset: branchOffset, opacity: branchVisible }}
        />
        <SharedPage />
        <motion.g style={{ opacity: amberOpacity }}>
          <motion.path
            d={PATH_B}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1"
            className="text-amber-600 dark:text-amber-400"
            style={{ strokeDashoffset: branchOffset, opacity: branchVisible }}
          />
          <ProposalCard
            box={PROPOSAL_B}
            letter="B"
            from="Bob"
            to="Alice"
            tone="amber"
            mood={resolved ? "disappointed" : "neutral"}
          />
        </motion.g>
        <ProposalCard
          box={PROPOSAL_A}
          letter="A"
          from="Bob"
          to="Emma"
          tone="brand"
          mood={resolved ? "happy" : "neutral"}
          opacity={branchDraw}
        />
        <motion.path
          d={PATH_EXTEND}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="butt"
          pathLength={1}
          strokeDasharray="1"
          className="text-brand"
          style={{ strokeDashoffset: extendOffset, opacity: extendVisible }}
        />
        {CONFIRM_BLOCKS.map((block, index) => (
          <ConfirmBlock key={block} progress={progress} index={index} label={String(block)} />
        ))}
        <KeptMark opacity={selectedOpacity} />
        {MESSAGE_TRAVEL.map((travel) => (
          <TravelDot key={travel.name} progress={progress} travel={travel} />
        ))}
      </svg>
      <motion.div
        style={{ opacity: legendOpacity }}
        aria-hidden={split ? undefined : true}
        className="flex flex-col gap-1 caption sm:flex-row sm:flex-wrap sm:gap-x-4"
      >
        <LegendLine
          tone="brand"
          label="History A."
          proposal={PROPOSALS.A}
          status="Extended"
          resolved={resolved}
        />
        <LegendLine
          tone="amber"
          label="History B."
          proposal={PROPOSALS.B}
          status="Not extended"
          resolved={resolved}
        />
      </motion.div>
    </div>
  );
});

export function ParticipantBadge({
  progress,
  name,
  history,
}: {
  progress: MotionValue<number>;
  name: ParticipantName;
  history: HistoryId;
}) {
  const arrival = messageArrival(name);
  const arrivalUnit = unit(arrival);
  const [delivered, setDelivered] = useState(false);
  const sharedOpacity = useTransform(
    progress,
    [arrivalUnit, arrivalUnit + 0.012],
    [1, 0],
    { clamp: true },
  );
  const nextOpacity = useTransform(
    progress,
    [arrivalUnit, arrivalUnit + 0.012],
    [0, 1],
    { clamp: true },
  );
  const tone =
    history === "A"
      ? "text-brand-text"
      : "text-amber-700 dark:text-amber-300";

  useLayoutEffect(() => {
    const apply = (value: number) => {
      const next = value * TIMELINE.total >= arrival;
      setDelivered((current) => (current === next ? current : next));
    };
    apply(progress.get());
    return progress.on("change", apply);
  }, [arrival, progress]);

  return (
    <li className="min-w-0">
      <span className="block truncate font-medium text-foreground">{name}</span>
      <span className="relative mt-0.5 block h-4">
        <motion.span
          aria-hidden={delivered ? true : undefined}
          style={{ opacity: sharedOpacity }}
          className="caption absolute inset-x-0 truncate text-muted-foreground"
        >
          Block 100
        </motion.span>
        <motion.span
          aria-hidden={delivered ? undefined : true}
          style={{ opacity: nextOpacity }}
          className={cn("caption absolute inset-x-0 truncate", tone)}
        >
          History {history}
        </motion.span>
      </span>
    </li>
  );
}

export function ConfirmBlock({
  progress,
  index,
  label,
}: {
  progress: MotionValue<number>;
  index: number;
  label: string;
}) {
  const start = unit(TIMELINE.confirm.start + index * CONFIRM_STEP_MS);
  const opacity = useTransform(progress, [start, start + unit(280)], [0, 1], {
    clamp: true,
  });
  return (
    <ConfirmPage
      x={CONFIRM_X[index] ?? CONFIRM_X[0]}
      label={label}
      opacity={opacity}
    />
  );
}

export function TravelDot({
  progress,
  travel,
}: {
  progress: MotionValue<number>;
  travel: (typeof MESSAGE_TRAVEL)[number];
}) {
  const personIndex = PARTICIPANTS.findIndex((person) => person.name === travel.name);
  const targetX = PERSON_X[personIndex] ?? PERSON_X[0];
  const history = PARTICIPANTS[personIndex]?.history ?? "A";
  const from = history === "A" ? BRANCH_A : BRANCH_B;
  const bend = {
    x: (from.x + targetX) / 2,
    y: history === "A" ? 28 : 78,
  };
  const start = unit(TIMELINE.messages.start + travel.delay);
  const end = unit(TIMELINE.messages.start + travel.delay + travel.duration);
  const t = useTransform(progress, [start, end], [0, 1], { clamp: true });
  const cx = useTransform(() => {
    const v = t.get();
    const u = 1 - v;
    return u * u * from.x + 2 * u * v * bend.x + v * v * targetX;
  });
  const cy = useTransform(() => {
    const v = t.get();
    const u = 1 - v;
    return u * u * from.y + 2 * u * v * bend.y + v * v * 4;
  });
  const opacity = useTransform(progress, [start, start + 0.008, end - 0.008, end], [0, 1, 1, 0], {
    clamp: true,
  });

  return (
    <motion.circle
      r={4}
      cx={cx}
      cy={cy}
      fill="currentColor"
      className={
        history === "A" ? "text-brand" : "text-amber-600 dark:text-amber-400"
      }
      style={{ opacity }}
    />
  );
}

export function FaceMark({
  name,
  x,
  y,
  size,
  mood,
}: {
  name: string;
  x: number;
  y: number;
  size: number;
  mood: FaceMood;
}) {
  return (
    <foreignObject x={x} y={y} width={size} height={size}>
      <div
        {...({ xmlns: "http://www.w3.org/1999/xhtml" } as Record<string, string>)}
        className="size-full overflow-hidden rounded-full bg-surface-raised"
      >
        <LedgerPersonFace
          variant={faceFor(name)}
          mood={mood}
          className="size-full"
        />
      </div>
    </foreignObject>
  );
}

export function SharedPage() {
  const left = SHARED.x - SHARED.w / 2;
  const top = SHARED.y - SHARED.h / 2;
  const lines = [0.72, 0.48, 0.64];
  return (
    <g>
      <rect
        x={left + 4}
        y={top + 4}
        width={SHARED.w}
        height={SHARED.h}
        rx={7}
        fill="var(--muted)"
      />
      <rect
        x={left + 2}
        y={top + 2}
        width={SHARED.w}
        height={SHARED.h}
        rx={7}
        fill="var(--surface-raised)"
        stroke="currentColor"
        strokeWidth={1.2}
        opacity={0.45}
      />
      <rect
        x={left}
        y={top}
        width={SHARED.w}
        height={SHARED.h}
        rx={7}
        fill="var(--surface-raised)"
        stroke="currentColor"
        strokeWidth={1.75}
      />
      <rect
        x={left + 1.2}
        y={top + 6}
        width={3.2}
        height={SHARED.h - 12}
        rx={1.4}
        fill="currentColor"
        opacity={0.22}
      />
      {lines.map((span, index) => (
        <line
          key={span}
          x1={left + 10}
          x2={left + 10 + (SHARED.w - 18) * span}
          y1={top + 14 + index * 8}
          y2={top + 14 + index * 8}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.4}
        />
      ))}
      <text
        x={left + SHARED.w - 7}
        y={top + SHARED.h - 7}
        textAnchor="end"
        fontSize={9}
        fontWeight={700}
        fill="currentColor"
      >
        100
      </text>
    </g>
  );
}

export function ProposalCard({
  box,
  letter,
  from,
  to,
  tone,
  mood,
  opacity,
}: {
  box: Box;
  letter: string;
  from: string;
  to: string;
  tone: "brand" | "amber";
  mood: FaceMood;
  opacity?: MotionValue<number>;
}) {
  const left = box.x - box.w / 2;
  const top = box.y - box.h / 2;
  const stroke = tone === "brand" ? "var(--brand)" : "currentColor";
  const face = 16;
  const fromX = left + 20;
  const toX = left + box.w - 7 - face;
  const arrowX1 = fromX + face + 3;
  const arrowX2 = toX - 3;
  const arrowY = box.y + 5;

  return (
    <motion.g
      style={opacity ? { opacity } : undefined}
      className={tone === "amber" ? "text-amber-600 dark:text-amber-400" : undefined}
    >
      <rect
        x={left}
        y={top}
        width={box.w}
        height={box.h}
        rx={8}
        fill="var(--surface-raised)"
        stroke={stroke}
        strokeWidth={1.75}
      />
      <text x={left + 7} y={box.y + 3.5} fontSize={10} fontWeight={700} fill={stroke}>
        {letter}
      </text>
      <FaceMark name={from} x={fromX} y={box.y - face / 2} size={face} mood={mood} />
      <text
        x={(arrowX1 + arrowX2) / 2}
        y={box.y - 2}
        textAnchor="middle"
        fontSize={8}
        fontWeight={700}
        fill="currentColor"
        className="text-foreground"
      >
        $15
      </text>
      <line
        x1={arrowX1}
        y1={arrowY}
        x2={arrowX2 - 3.5}
        y2={arrowY}
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        d={`M ${arrowX2 - 5.2} ${arrowY - 2.5} L ${arrowX2} ${arrowY} L ${arrowX2 - 5.2} ${arrowY + 2.5}`}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <FaceMark name={to} x={toX} y={box.y - face / 2} size={face} mood={mood} />
    </motion.g>
  );
}

export function KeptMark({ opacity }: { opacity: MotionValue<number> }) {
  const cx = PROPOSAL_A.x + PROPOSAL_A.w / 2 + 1;
  const cy = PROPOSAL_A.y - PROPOSAL_A.h / 2 - 1;
  return (
    <motion.g style={{ opacity }}>
      <circle cx={cx} cy={cy} r={6.5} fill="var(--brand)" />
      <path
        d={`M ${cx - 3.1} ${cy + 0.2} L ${cx - 1.1} ${cy + 2.3} L ${cx + 3.2} ${cy - 2.4}`}
        fill="none"
        stroke="var(--brand-foreground)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.g>
  );
}

export function ConfirmPage({
  x,
  label,
  opacity,
}: {
  x: number;
  label: string;
  opacity: MotionValue<number>;
}) {
  const left = x - CONFIRM_W / 2;
  const top = CONFIRM_Y - CONFIRM_H / 2;
  const lines = [0.78, 0.52, 0.66];
  return (
    <motion.g style={{ opacity }}>
      <rect
        x={left}
        y={top}
        width={CONFIRM_W}
        height={CONFIRM_H}
        rx={6}
        fill="var(--surface-raised)"
        stroke="var(--brand)"
        strokeWidth={1.6}
      />
      <rect x={left + 9} y={top - 2} width={16} height={5} rx={1.6} fill="var(--brand)" />
      {lines.map((span, index) => (
        <line
          key={span}
          x1={left + 6}
          x2={left + 6 + (CONFIRM_W - 12) * span}
          y1={top + 12 + index * 6.5}
          y2={top + 12 + index * 6.5}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.55}
        />
      ))}
      <text
        x={left + CONFIRM_W - 4}
        y={top + CONFIRM_H - 4.5}
        textAnchor="end"
        fontSize={7}
        fontWeight={700}
        fill="currentColor"
      >
        {label}
      </text>
    </motion.g>
  );
}
