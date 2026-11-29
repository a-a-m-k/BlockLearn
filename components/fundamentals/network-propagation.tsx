"use client";

import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { CheckIcon, PlayIcon, RadioIcon } from "lucide-react";
import {
  EdgeLabelRenderer,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

import { CenterHandles, StaticFlow } from "@/components/diagrams/static-flow";
import { faceIfKnown } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
  type FaceVariant,
} from "@/components/ledger/person-face";
import { ActionControl } from "@/components/lab-controls";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { DiagramFooter, DiagramFrame } from "./shell";

const ICON_STROKE = 1.75;
const PEER_GAP = 34;

/**
 * Phone and small-tablet grid. The last number, when set, bows that hop
 * around the peer sitting between its ends.
 */
const MOBILE_LINKS: readonly (readonly [string, string, number?])[] = [
  ["nina", "bob"],
  ["charlie", "bob"],
  ["nina", "alice"],
  ["alice", "liam"],
  ["liam", "david"],
  ["emma", "david"],
  ["alex", "charlie"],
  ["alex", "emma"],
  ["bob", "david"],
  ["alice", "alex"],
  ["charlie", "nina", 52],
  ["emma", "liam", -52],
  ["bob", "alice"],
];

function mobileLayout(wide: boolean) {
  const col = wide ? 168 : 112;
  const row = wide ? 108 : 100;
  const x0 = 72;
  const y0 = 44;
  const at = (column: number, line: number) => ({ x: x0 + col * column, y: y0 + row * line });
  return {
    positions: {
      nina: at(0, 0),
      bob: at(1, 0),
      charlie: at(2, 0),
      alice: at(0, 1),
      alex: at(2, 1),
      liam: at(0, 2),
      david: at(1, 2),
      emma: at(2, 2),
    } as Record<string, { x: number; y: number }>,
    tx: at(1, 1),
    bendScale: wide ? 1.4 : 1,
  };
}

const PEERS: {
  id: string;
  name: string;
  variant: FaceVariant;
  position: { x: number; y: number };
}[] = [
  { id: "nina", name: "Nina", variant: "bun", position: { x: 96, y: 8 } },
  { id: "bob", name: "Bob", variant: "mustache", position: { x: 230, y: 0 } },
  { id: "charlie", name: "Chloe", variant: "curly", position: { x: 364, y: 36 } },
  { id: "alice", name: "Alice", variant: "short", position: { x: 0, y: 168 } },
  { id: "alex", name: "Alex", variant: "beard", position: { x: 430, y: 176 } },
  { id: "liam", name: "Liam", variant: "buzz", position: { x: 48, y: 320 } },
  { id: "david", name: "Dana", variant: "long", position: { x: 214, y: 348 } },
  { id: "emma", name: "Emma", variant: "spiky", position: { x: 360, y: 292 } },
];

/** Peer links. This broadcast travels along only some of them. */
const LINKS = [
  ["alex", "emma"],
  ["alex", "charlie"],
  ["alex", "david"],
  ["emma", "charlie"],
  ["emma", "liam"],
  ["emma", "david"],
  ["charlie", "nina"],
  ["charlie", "bob"],
  ["nina", "bob"],
  ["nina", "alice"],
  ["bob", "alice"],
  ["bob", "david"],
  ["alice", "liam"],
  ["liam", "david"],
] as const;

const STEPS = [
  "Alex broadcasts",
  "Neighbors receive",
  "They relay it",
  "Everyone has it",
] as const;

type Beat = {
  ms: number;
  step: 0 | 1 | 2 | 3;
  holders: readonly string[];
  travel: string | null;
  status: string;
};

const ALL = PEERS.map((peer) => peer.id);

const BEATS: readonly Beat[] = [
  {
    ms: 520,
    step: 0,
    holders: ["alex"],
    travel: null,
    status: "Alex has the update and picks one neighbor to tell first.",
  },
  {
    ms: 820,
    step: 0,
    holders: ["alex"],
    travel: "alex-emma",
    status: "The message travels from Alex to Emma.",
  },
  {
    ms: 420,
    step: 1,
    holders: ["alex", "emma"],
    travel: null,
    status: "Emma receives the update from Alex.",
  },
  {
    ms: 820,
    step: 1,
    holders: ["alex", "emma"],
    travel: "alex-charlie",
    status: "Alex also sends it to Chloe, another neighbor.",
  },
  {
    ms: 480,
    step: 1,
    holders: ["alex", "emma", "charlie"],
    travel: null,
    status: "Emma and Chloe now both hold Alex's update.",
  },
  {
    ms: 760,
    step: 2,
    holders: ["alex", "emma", "charlie"],
    travel: "emma-liam",
    status: "Emma relays the update onward to Liam.",
  },
  {
    ms: 760,
    step: 2,
    holders: ["alex", "emma", "charlie", "liam"],
    travel: "emma-david",
    status: "Emma relays the same update to Dana.",
  },
  {
    ms: 760,
    step: 2,
    holders: ["alex", "emma", "charlie", "liam", "david"],
    travel: "charlie-nina",
    status: "Chloe relays that update to Nina.",
  },
  {
    ms: 760,
    step: 2,
    holders: ["alex", "emma", "charlie", "liam", "david", "nina"],
    travel: "charlie-bob",
    status: "Chloe relays that update to Bob.",
  },
  {
    ms: 760,
    step: 2,
    holders: ["alex", "emma", "charlie", "liam", "david", "nina", "bob"],
    travel: "bob-alice",
    status: "Bob relays the update to Alice.",
  },
  {
    ms: 760,
    step: 2,
    holders: ALL,
    travel: "nina-alice",
    status: "Nina also passes it to Alice; peers can hear the same update more than once.",
  },
  {
    ms: 0,
    step: 3,
    holders: ALL,
    travel: null,
    status: "Every peer has received it from neighbors. Receiving it is not acceptance.",
  },
];

/** Every status that can appear — DiagramFooter sizes to the tallest. */
const STATUS_SAMPLES = [
  "Alex has an update. Nothing has been sent.",
  ...BEATS.map((beat) => beat.status),
  `Animation is off, so this shows the finished result. ${BEATS[BEATS.length - 1]!.status}`,
].map((text) => (
  <p key={text} className="caption text-pretty text-center">
    {text}
  </p>
));

type PeerData = {
  label: string;
  variant: FaceVariant;
  holding: boolean;
  /** True only on the beat this peer first receives the update. */
  pulse: boolean;
  compact: boolean;
};
type TxData = { live: boolean; broadcasting: boolean };
type SignalData = {
  travel: boolean;
  hot: boolean;
  travelMs: number;
  run: number;
  /** Pull the line off a straight chord so it misses the peer in between. */
  bend?: number;
  gap?: number;
};
type PeerNode = Node<PeerData, "peer">;
type TxNode = Node<TxData, "tx">;
type SignalEdge = Edge<SignalData, "signal">;

const PeerCard = memo(function PeerCard({ data }: NodeProps<PeerNode>) {
  const reduced = useReducedMotion() === true;
  return (
    <div className="flex flex-col items-center gap-1">
      <motion.div
        className={cn(
          "relative",
          data.compact ? "size-11" : "size-12 sm:size-14",
        )}
        animate={
          reduced
            ? undefined
            : data.pulse
              ? { transform: ["scale(1)", "scale(1.1)", "scale(1)"] }
              : { transform: "scale(1)" }
        }
        transition={
          data.pulse
            ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.2, ease: "easeOut" }
        }
      >
        <CenterHandles />
        {data.pulse && !reduced ? (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand"
            initial={{ opacity: 0.65, transform: "scale(1)" }}
            animate={{ opacity: 0, transform: "scale(1.7)" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ) : null}
        <div
          className={cn(
            FACE_CHROME_CLASS,
            "size-full ring-2",
            data.holding ? "ring-brand" : "ring-border",
            data.holding &&
              "shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_22%,transparent),0_0_18px_-4px_color-mix(in_oklab,var(--brand)_55%,transparent)]",
          )}
        >
          <LedgerPersonFace
            variant={data.variant}
            mood={data.holding ? "happy" : "neutral"}
            className={FACE_INSET_CLASS}
          />
        </div>
        {data.holding ? (
          <motion.span
            className="absolute -top-0.5 -right-0.5 z-10 flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground"
            initial={reduced ? false : { opacity: 0, transform: "scale(0.6)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            transition={{ type: "spring", bounce: 0.35, visualDuration: 0.35 }}
          >
            <CheckIcon aria-hidden className="size-3" strokeWidth={2} />
          </motion.span>
        ) : null}
      </motion.div>
      <span
        className={cn(
          "caption max-w-16 text-center font-medium text-balance text-muted-foreground",
          data.holding && "text-foreground",
          data.compact &&
            "max-w-14 rounded-md border border-border bg-card px-1.5 py-px text-[0.6875rem] leading-4 text-foreground",
        )}
      >
        {data.label}
      </span>
    </div>
  );
});

const TxCard = memo(function TxCard({ data }: NodeProps<TxNode>) {
  const reduced = useReducedMotion() === true;
  return (
    <div className="relative flex items-center justify-center">
      {data.broadcasting && !reduced
        ? [0, 1].map((ring) => (
            <motion.span
              key={ring}
              aria-hidden
              className="pointer-events-none absolute size-16 rounded-full border border-brand/50 sm:size-20"
              initial={{ opacity: 0.45, transform: "scale(0.55)" }}
              animate={{ opacity: 0, transform: "scale(1.35)" }}
              transition={{
                duration: 1.1,
                ease: "easeOut",
                repeat: Infinity,
                delay: ring * 0.45,
              }}
            />
          ))
        : null}
      <motion.div
        className={cn(
          "relative z-10 flex items-center gap-1.5 rounded-lg border bg-card px-2.5 py-1.5",
          data.live
            ? "border-brand/55 shadow-[0_0_22px_-10px_color-mix(in_oklab,var(--brand)_70%,transparent)]"
            : "border-brand/40",
        )}
        animate={
          reduced || !data.broadcasting
            ? { transform: "scale(1)" }
            : { transform: ["scale(1)", "scale(1.04)", "scale(1)"] }
        }
        transition={
          data.broadcasting
            ? { duration: 1.1, ease: "easeInOut", repeat: Infinity }
            : { duration: 0.2 }
        }
      >
        <RadioIcon
          aria-hidden
          className={cn(
            "size-icon-sm shrink-0 text-brand-text",
            data.broadcasting && !reduced && "motion-safe:animate-pulse",
          )}
          strokeWidth={ICON_STROKE}
        />
        <span className="caption font-medium text-foreground">
          <span className="@[28rem]/prop:hidden">$8</span>
          <span className="hidden @[28rem]/prop:inline">Alex → Alice $8</span>
        </span>
      </motion.div>
    </div>
  );
});

function trimEnds(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  gap: number,
) {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const length = Math.hypot(dx, dy) || 1;
  if (length <= gap * 2 + 12) {
    return { x1: sourceX, y1: sourceY, x2: targetX, y2: targetY };
  }
  const ux = dx / length;
  const uy = dy / length;
  return {
    x1: sourceX + ux * gap,
    y1: sourceY + uy * gap,
    x2: targetX - ux * gap,
    y2: targetY - uy * gap,
  };
}

function controlPoint(x1: number, y1: number, x2: number, y2: number, bend: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  return {
    cx: (x1 + x2) / 2 + (-dy / length) * bend,
    cy: (y1 + y2) / 2 + (dx / length) * bend,
  };
}

function alongPath(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx?: number,
  cy?: number,
) {
  if (cx == null || cy == null) {
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
  }
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * cx + t * t * x2,
    y: u * u * y1 + 2 * u * t * cy + t * t * y2,
  };
}

function SignalPacket({
  x1,
  y1,
  x2,
  y2,
  cx,
  cy,
  duration,
  run,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx?: number;
  cy?: number;
  duration: number;
  run: number;
}) {
  const progress = useMotionValue(0);
  const x = useTransform(progress, (t) => alongPath(t, x1, y1, x2, y2, cx, cy).x);
  const y = useTransform(progress, (t) => alongPath(t, x1, y1, x2, y2, cx, cy).y);
  const trailX = useTransform(progress, (t) => alongPath(Math.max(0, t - 0.12), x1, y1, x2, y2, cx, cy).x);
  const trailY = useTransform(progress, (t) => alongPath(Math.max(0, t - 0.12), x1, y1, x2, y2, cx, cy).y);
  const transform = useMotionTemplate`translate(-50%, -50%) translate(${x}px, ${y}px)`;
  const trailTransform = useMotionTemplate`translate(-50%, -50%) translate(${trailX}px, ${trailY}px)`;

  useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      duration: duration / 1000,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [cx, cy, duration, progress, run, x1, x2, y1, y2]);

  return (
    <EdgeLabelRenderer>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 size-2 rounded-full bg-brand/45"
        style={{ transform: trailTransform }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 flex size-6 items-center justify-center rounded-full border border-brand/60 bg-card text-[0.625rem] font-semibold leading-none text-brand-text shadow-[0_0_14px_-2px_color-mix(in_oklab,var(--brand)_75%,transparent)]"
        style={{ transform }}
      >
        $8
      </motion.span>
    </EdgeLabelRenderer>
  );
}

const SignalConnection = memo(function SignalConnection({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps<SignalEdge>) {
  const reduced = useReducedMotion() === true;
  const ends = trimEnds(sourceX, sourceY, targetX, targetY, data?.gap ?? PEER_GAP);
  const travel = data?.travel === true;
  const hot = data?.hot === true;
  const bend = data?.bend ?? 0;
  const ctrl = bend === 0 ? null : controlPoint(ends.x1, ends.y1, ends.x2, ends.y2, bend);
  const d = ctrl
    ? `M${ends.x1},${ends.y1} Q${ctrl.cx},${ctrl.cy} ${ends.x2},${ends.y2}`
    : `M${ends.x1},${ends.y1} L${ends.x2},${ends.y2}`;
  const active = travel || hot;

  return (
    <>
      {active ? (
        <path
          d={d}
          fill="none"
          stroke="color-mix(in oklab, var(--brand) 28%, transparent)"
          strokeWidth={travel ? 7 : 5}
          strokeLinecap="round"
        />
      ) : null}
      <motion.path
        id={id}
        d={d}
        fill="none"
        stroke={
          travel
            ? "var(--brand)"
            : hot
              ? "color-mix(in oklab, var(--brand) 78%, var(--border))"
              : "color-mix(in oklab, var(--brand) 32%, var(--border))"
        }
        strokeWidth={travel ? 2.5 : hot ? 2 : 1.35}
        strokeLinecap="round"
        strokeDasharray={travel ? "5 7" : hot ? "1 0" : undefined}
        animate={
          travel && !reduced ? { strokeDashoffset: [0, -24] } : { strokeDashoffset: 0 }
        }
        transition={
          travel && !reduced
            ? { duration: 0.55, ease: "linear", repeat: Infinity }
            : { duration: 0.2 }
        }
      />
      {travel ? (
        <SignalPacket
          x1={ends.x1}
          y1={ends.y1}
          x2={ends.x2}
          y2={ends.y2}
          cx={ctrl?.cx}
          cy={ctrl?.cy}
          duration={data?.travelMs ?? 700}
          run={data?.run ?? 0}
        />
      ) : null}
    </>
  );
});

const nodeTypes = { peer: PeerCard, tx: TxCard };
const edgeTypes = { signal: SignalConnection };

type Spread = "square" | "compact" | "wide";

/** Follow the diagram width, not the viewport. Measured before paint to avoid height jumps. */
function useSpread(ref: RefObject<HTMLElement | null>) {
  const [spread, setSpread] = useState<Spread>("compact");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      setSpread(width >= 640 ? "wide" : width >= 448 ? "compact" : "square");
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return spread;
}

function usedEdges(index: number) {
  const used = new Set<string>();
  for (const beat of BEATS.slice(0, index + 1)) {
    if (beat.travel) used.add(beat.travel);
  }
  return used;
}

export function NetworkPropagation() {
  const reduced = useReducedMotion() === true;
  const spreadRef = useRef<HTMLDivElement>(null);
  const spread = useSpread(spreadRef);
  const [beatIndex, setBeatIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState(0);
  const beat = beatIndex >= 0 ? BEATS[beatIndex] : null;
  const holders = useMemo(() => new Set(beat?.holders ?? []), [beat]);
  const used = useMemo(() => (beat ? usedEdges(beatIndex) : new Set<string>()), [beat, beatIndex]);
  const newlyHolding = useMemo(() => {
    if (!beat) return new Set<string>();
    const previous =
      beatIndex > 0 ? new Set(BEATS[beatIndex - 1]!.holders) : new Set<string>();
    const next = new Set<string>();
    for (const id of holders) {
      if (!previous.has(id)) next.add(id);
    }
    return next;
  }, [beat, beatIndex, holders]);

  useEffect(() => {
    if (!running || reduced || !beat) return;
    if (beatIndex >= BEATS.length - 1) return;
    const timer = window.setTimeout(() => setBeatIndex((current) => current + 1), beat.ms);
    return () => window.clearTimeout(timer);
  }, [beat, beatIndex, reduced, running]);

  const nodes = useMemo<Array<PeerNode | TxNode>>(() => {
    const mobile = spread === "wide" ? null : mobileLayout(spread === "compact");
    const peers: PeerNode[] = PEERS.map((peer) => ({
      id: peer.id,
      type: "peer",
      position: mobile ? mobile.positions[peer.id]! : peer.position,
      data: {
        label: peer.name,
        variant: faceIfKnown(peer.name) ?? peer.variant,
        holding: holders.has(peer.id),
        pulse: newlyHolding.has(peer.id),
        compact: mobile != null,
      },
      draggable: false,
      selectable: false,
      zIndex: 1,
    }));
    const finished = beatIndex >= BEATS.length - 1;
    const tx: TxNode = {
      id: "tx",
      type: "tx",
      position: mobile ? mobile.tx : { x: 214, y: 176 },
      data: {
        live: beat != null,
        broadcasting: beat != null && !finished && (beat.step === 0 || beat.travel != null),
      },
      draggable: false,
      selectable: false,
      zIndex: 2,
    };
    return [...peers, tx];
  }, [beat, beatIndex, holders, newlyHolding, spread]);

  const edges = useMemo<SignalEdge[]>(() => {
    const mobile = spread === "wide" ? null : mobileLayout(spread === "compact");
    const links = mobile ? MOBILE_LINKS : LINKS;
    return links.map(([source, target, bend]) => {
      const id = `${source}-${target}`;
      const travel = beat?.travel === id;
      return {
        id,
        source,
        target,
        type: "signal",
        data: {
          travel,
          hot: travel || used.has(id),
          travelMs: Math.max(360, (beat?.ms ?? 700) - 60),
          run,
          bend: bend == null || !mobile ? undefined : bend * mobile.bendScale,
          gap: mobile ? 28 : undefined,
        },
      };
    });
  }, [beat, run, spread, used]);

  function send() {
    if (reduced) {
      setBeatIndex(BEATS.length - 1);
      setRunning(false);
      return;
    }
    setRun((current) => current + 1);
    setBeatIndex(0);
    setRunning(true);
  }

  const finished = beatIndex >= BEATS.length - 1;
  const status =
    beat == null
      ? "Alex has an update ready. Nothing has been sent yet."
      : reduced && finished
        ? `Animation is off, so this shows the finished result. ${beat.status}`
        : beat.status;

  const step = beat?.step ?? null;

  return (
    <DiagramFrame
      label="Peer-to-peer propagation"
      className="@container/np"
      controls={
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border/70 pb-2 sm:pb-2.5">
          <p className="caption font-medium tracking-wide text-muted-foreground uppercase">
            Peer-to-peer propagation
          </p>
          <ActionControl
            label={beatIndex < 0 ? "Send update" : "Send again"}
            icon={PlayIcon}
            onClick={send}
          />
        </div>
      }
    >
      <div ref={spreadRef} className="flex min-w-0 flex-col gap-3">
        <StaticFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          label="Peers passing an update to their neighbors"
          fitKey={spread}
          fitPadding={spread === "wide" ? 0.12 : 0.14}
          refit
          hideAttribution
          className="aspect-[3/2] h-auto w-full min-w-0 overflow-hidden bg-transparent @min-[40rem]/np:bg-background"
        />
        <ol
          aria-label="How this update spreads"
          className="grid min-h-11 min-w-0 grid-cols-4 items-start"
        >
          {STEPS.map((label, index) => {
            const outcome = step != null && index === STEPS.length - 1 && index === step;
            const state =
              step == null
                ? "waiting"
                : index < step || outcome
                  ? "done"
                  : index === step
                    ? "current"
                    : "waiting";
            return (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className="relative flex min-w-0 flex-col items-center gap-1 text-center"
              >
                {index > 0 ? (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-3 right-[calc(50%+0.75rem)] left-[calc(-50%+0.75rem)] h-px -translate-y-1/2",
                      step != null && index <= step ? "bg-brand/40" : "bg-border",
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    "relative z-10 flex size-6 items-center justify-center rounded-full caption font-medium",
                    state === "waiting" && "border border-border bg-card text-muted-foreground",
                    state === "current" && "bg-brand text-brand-foreground",
                    state === "done" && "bg-brand text-brand-foreground",
                  )}
                >
                  {state === "done" ? (
                    <CheckIcon aria-hidden className="size-3.5" strokeWidth={ICON_STROKE} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "caption min-h-8 text-balance text-[0.6875rem] leading-tight @min-[40rem]/np:text-xs",
                    state === "waiting" ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <DiagramFooter samples={STATUS_SAMPLES}>
        <p className="caption w-full text-pretty text-center text-muted-foreground" role="status">
          {status}
        </p>
      </DiagramFooter>
    </DiagramFrame>
  );
}
