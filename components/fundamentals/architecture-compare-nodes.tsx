"use client";

import { memo, useEffect, useRef, type ReactNode } from "react";
import { FileTextIcon, NetworkIcon, ServerIcon, ServerOffIcon } from "lucide-react";
import {
  EdgeLabelRenderer,
  type EdgeProps,
  type EdgeTypes,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";

import { CenterHandles } from "@/components/diagrams/static-flow";
import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { cn } from "@/lib/utils";

import {
  ICON_STROKE,
  type AuthorityNode,
  type OrgNode,
  type PacketEdge,
  type PersonNode,
  type ServerNode,
} from "./architecture-compare-model";

export function Badge({
  children,
  live,
  className,
}: {
  children: ReactNode;
  live: boolean;
  className?: string;
}) {
  return (
    <motion.span
      className={cn(
        "flex items-center justify-center rounded-md border bg-card text-brand-text",
        className,
      )}
      initial={live ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.span>
  );
}

export function MachineCopy({ synced, down }: { synced: boolean; down: boolean }) {
  return (
    <svg viewBox="0 0 96 70" className="h-full w-full" aria-hidden>
      <rect x="14" y="4" width="68" height="46" rx="7" fill="var(--background)" />
      <rect
        x="14"
        y="4"
        width="68"
        height="46"
        rx="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        opacity={down ? 0.35 : 0.9}
      />
      <rect x="20" y="10" width="56" height="30" rx="3.5" fill="var(--muted)" />
      <g
        style={{ opacity: synced ? 0 : 1 }}
        className="transition-opacity duration-300 motion-reduce:transition-none"
      >
        <rect x="26" y="18" width="32" height="3.5" rx="1.5" fill="var(--muted-foreground)" opacity="0.35" />
        <rect x="26" y="25" width="24" height="3.5" rx="1.5" fill="var(--muted-foreground)" opacity="0.25" />
        <rect x="26" y="32" width="16" height="3.5" rx="1.5" fill="var(--muted-foreground)" opacity="0.18" />
      </g>
      <g
        style={{ opacity: synced ? 1 : 0 }}
        className="transition-opacity duration-300 motion-reduce:transition-none"
      >
        <rect x="26" y="18" width="32" height="3.5" rx="1.5" fill="var(--brand)" />
        <rect x="26" y="25" width="24" height="3.5" rx="1.5" fill="var(--brand)" opacity="0.72" />
        <rect x="26" y="32" width="16" height="3.5" rx="1.5" fill="var(--brand)" opacity="0.45" />
      </g>
      <circle
        cx="66"
        cy="18"
        r="3"
        fill={down ? "var(--muted-foreground)" : synced ? "var(--success)" : "var(--border)"}
      />
      <rect x="42" y="50" width="12" height="6" rx="1" fill="currentColor" opacity="0.35" />
      <rect x="32" y="56" width="32" height="4.5" rx="2" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export const PersonCard = memo(function PersonCard({ data }: NodeProps<PersonNode>) {
  const reduced = useReducedMotion() === true;
  const lit = data.received || data.updated;

  if (data.copy) {
    const status = data.updated
      ? "Alex → Alice"
      : data.received
        ? "Received"
        : data.highlight
          ? "Sending"
          : "Waiting";
    return (
      <div
        className={cn(
          "relative flex h-full w-full flex-col items-center rounded-2xl border bg-card text-brand-text transition-colors duration-300 motion-reduce:transition-none",
          data.compact ? "gap-0.5 px-1.5 py-1" : "gap-1 px-2 py-1.5",
          data.updated && "border-brand",
          !data.updated && (data.highlight || data.received) && "border-brand/55",
          !data.updated && !data.highlight && !data.received && "border-border",
        )}
      >
        <CenterHandles />
        <div className={cn("flex w-full min-w-0 items-center", data.compact ? "gap-1" : "gap-1.5")}>
          <PersonAvatar
            name={data.name}
            variant={faceFor(data.name)}
            mood="neutral"
            showName={false}
            faceClassName={cn(
              "shrink-0 ring-2 ring-border",
              data.compact ? "size-7" : "size-9",
            )}
          />
          <span
            className={cn(
              "min-w-0 truncate font-medium text-foreground",
              data.compact ? "text-[0.625rem] leading-tight" : "caption",
            )}
          >
            {data.name}
          </span>
        </div>
        <div className="w-full min-h-0 flex-1">
          <MachineCopy synced={data.updated} down={false} />
        </div>
        <span
          className={cn(
            "max-w-full truncate text-center font-medium leading-tight",
            data.compact ? "text-[0.625rem]" : "caption",
            data.updated ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {status}
        </span>
        <span className="sr-only">
          {data.updated
            ? "Local ledger copy shows Alex pays Alice"
            : data.received
              ? "Update received; ledger copy not yet accepted"
              : "Local ledger copy is still empty"}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-col items-center rounded-2xl bg-background",
        data.compact ? "gap-1 px-1 py-0.5" : "gap-1.5 px-1.5 py-1",
      )}
    >
      <div className="relative">
        <CenterHandles />
        <PersonAvatar
          name={data.name}
          variant={faceFor(data.name)}
          mood="neutral"
          showName={false}
          faceClassName={cn(
            "ring-2 transition-[box-shadow,ring-color] duration-300 motion-reduce:transition-none",
            data.compact ? "size-11" : "size-16",
            data.quiet && "ring-border",
            !data.quiet && lit && "ring-brand",
            !data.quiet && !lit && "ring-brand/35",
          )}
        />
        <AnimatePresence>
          {data.proposing ? (
            <Badge
              key="proposal"
              live={!reduced}
              className={cn("absolute -top-1 -right-1", data.compact ? "size-5" : "size-7")}
            >
              <FileTextIcon aria-hidden className="size-icon-sm" strokeWidth={ICON_STROKE} />
            </Badge>
          ) : null}
        </AnimatePresence>
      </div>
      <span
        className={cn(
          "caption font-medium whitespace-nowrap",
          data.quiet ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {data.name}
      </span>
    </div>
  );
});

export const AuthorityCard = memo(function AuthorityCard({ data }: NodeProps<AuthorityNode>) {
  const synced = data.updated;
  const status = synced ? "Alice → Bob" : data.processing ? "Processing" : "Waiting";
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center rounded-2xl border bg-card text-brand-text transition-colors duration-300 motion-reduce:transition-none",
        data.compact ? "gap-0.5 px-1.5 py-1" : "gap-1 px-2 py-1.5",
        synced && "border-brand",
        data.processing && !synced && "border-brand/55",
        !synced && !data.processing && "border-border",
      )}
    >
      <CenterHandles />
      <div className="w-full min-h-0 flex-1">
        <MachineCopy synced={synced} down={false} />
      </div>
      <span
        className={cn(
          "max-w-full truncate text-center font-medium leading-tight",
          data.compact ? "text-[0.625rem]" : "caption",
          synced ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {status}
      </span>
      <span
        className={cn(
          "caption font-medium whitespace-nowrap text-foreground",
          data.compact && "text-[0.625rem] leading-tight",
        )}
      >
        Authority
      </span>
      <span className="sr-only">
        {synced
          ? "Official ledger shows Alice pays Bob"
          : data.processing
            ? "Authority is processing the request"
            : "Official ledger is still empty"}
      </span>
    </div>
  );
});

export const ServerCard = memo(function ServerCard({ data }: NodeProps<ServerNode>) {
  const synced = data.updated && !data.down;
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center rounded-2xl border bg-card text-brand-text transition-colors duration-300 motion-reduce:transition-none",
        data.compact ? "gap-0.5 px-1.5 py-1" : "gap-1 px-2 py-1.5",
        data.down && "border-border bg-muted/40 text-muted-foreground",
        synced && "border-brand",
        !data.down && !synced && "border-border",
      )}
    >
      <CenterHandles />
      <div className={cn("w-full min-h-0 flex-1", data.down && "opacity-60")}>
        {data.down ? (
          <div className="flex h-full items-center justify-center">
            <ServerOffIcon
              aria-hidden
              className={data.compact ? "size-icon" : "size-[var(--size-control)]"}
              strokeWidth={ICON_STROKE}
            />
          </div>
        ) : (
          <MachineCopy synced={synced} down={data.down} />
        )}
      </div>
      <span
        className={cn(
          "max-w-full truncate text-center font-medium leading-tight",
          data.compact ? "text-[0.625rem]" : "caption",
          synced ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {data.down ? "Unavailable" : synced ? "Alice → Bob" : "Waiting"}
      </span>
      <span
        className={cn(
          "caption font-medium whitespace-nowrap",
          data.compact && "text-[0.625rem] leading-tight",
          data.down ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {data.label}
      </span>
      <span className="sr-only">
        {data.down
          ? "This server is unavailable. Other copies still hold the record."
          : synced
            ? "Database copy shows Alice pays Bob"
            : "Database copy is still empty"}
      </span>
    </div>
  );
});

export const OrgFrame = memo(function OrgFrame({ data }: NodeProps<OrgNode>) {
  return (
    <div
      className={cn(
        "pointer-events-none relative h-full w-full border border-dashed border-brand/45 bg-card",
        data.compact ? "rounded-2xl" : "rounded-3xl",
      )}
    >
      <CenterHandles />
      <span
        className={cn(
          "absolute top-0 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border border-border bg-card font-medium whitespace-nowrap text-foreground",
          data.compact ? "px-2 py-0.5 caption" : "px-2.5 py-1 caption",
        )}
      >
        {data.label === "Central authority" ? (
          <ServerIcon aria-hidden className="size-icon" strokeWidth={ICON_STROKE} />
        ) : (
          <NetworkIcon aria-hidden className="size-icon" strokeWidth={ICON_STROKE} />
        )}
        {data.label}
      </span>
    </div>
  );
});

export function trimEnds(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  sourceGap: number,
  targetGap: number,
) {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const length = Math.hypot(dx, dy) || 1;
  if (length <= sourceGap + targetGap + 12) {
    return { x1: sourceX, y1: sourceY, x2: targetX, y2: targetY };
  }
  const ux = dx / length;
  const uy = dy / length;
  return {
    x1: sourceX + ux * sourceGap,
    y1: sourceY + uy * sourceGap,
    x2: targetX - ux * targetGap,
    y2: targetY - uy * targetGap,
  };
}

export function Packet({
  x1,
  y1,
  x2,
  y2,
  duration,
  paused,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  duration: number;
  paused: boolean;
}) {
  const progress = useMotionValue(0);
  const x = useTransform(progress, [0, 1], [x1, x2]);
  const y = useTransform(progress, [0, 1], [y1, y2]);
  const transform = useMotionTemplate`translate(-50%, -50%) translate(${x}px, ${y}px)`;
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const pausedRef = useRef(paused);
  const pausedBefore = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      duration: duration / 1000,
      ease: [0.22, 1, 0.36, 1],
    });
    if (pausedRef.current) controls.pause();
    controlsRef.current = controls;
    return () => controls.stop();
  }, [duration, progress, x1, x2, y1, y2]);

  useEffect(() => {
    if (pausedBefore.current === paused) return;
    pausedBefore.current = paused;
    if (paused) controlsRef.current?.pause();
    else controlsRef.current?.play();
  }, [paused]);

  return (
    <EdgeLabelRenderer>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 flex size-7 items-center justify-center rounded-md border border-border bg-card text-brand-text"
        style={{ transform }}
      >
        <FileTextIcon className="size-icon" strokeWidth={ICON_STROKE} />
      </motion.div>
    </EdgeLabelRenderer>
  );
}

export const PacketConnection = memo(function PacketConnection({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps<PacketEdge>) {
  const sourceGap = data?.sourceGap ?? 48;
  const targetGap = data?.targetGap ?? 48;
  const ends = trimEnds(sourceX, sourceY, targetX, targetY, sourceGap, targetGap);
  const path = `M${ends.x1},${ends.y1} L${ends.x2},${ends.y2}`;
  const travel = data?.travel === true;
  const hot = data?.hot === true;
  const secondary = data?.secondary === true;
  const emphasized = !secondary && (travel || hot);
  const from = data?.reverse ? { x: ends.x2, y: ends.y2 } : { x: ends.x1, y: ends.y1 };
  const to = data?.reverse ? { x: ends.x1, y: ends.y1 } : { x: ends.x2, y: ends.y2 };

  return (
    <>
      <path
        id={id}
        d={path}
        fill="none"
        stroke={
          data?.muted
            ? "var(--border)"
            : secondary
              ? "color-mix(in oklab, var(--brand) 28%, var(--border))"
              : emphasized
                ? "var(--brand)"
                : "color-mix(in oklab, var(--brand) 58%, var(--border))"
        }
        strokeWidth={data?.muted ? 1.5 : secondary ? 1.25 : emphasized ? 2.5 : 1.75}
        strokeDasharray={data?.dash ? "6 5" : undefined}
        strokeLinecap="round"
      />
      {travel ? (
        <Packet
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          duration={data?.travelMs ?? 1100}
          paused={data?.paused === true}
        />
      ) : null}
    </>
  );
});

export const nodeTypes = {
  person: PersonCard,
  authority: AuthorityCard,
  server: ServerCard,
  org: OrgFrame,
} as NodeTypes;
export const edgeTypes = { packet: PacketConnection } as EdgeTypes;
