"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

import type { CreateTransactionContent } from "./types";

const EASE = [0.22, 1, 0.36, 1] as const;

const STATUS = [
  "Draft",
  "Authorized",
  "With peers",
  "Checked",
  "In an accepted block",
] as const;

export function LifecycleScene({
  block,
  step,
  reducedMotion,
}: {
  block: CreateTransactionContent;
  step: number;
  reducedMotion: boolean;
}) {
  const signed = step >= 1;
  const status = STATUS[step] ?? STATUS[0];

  return (
    <div className="grid min-w-0 items-stretch gap-2 sm:gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-md border border-muted-foreground/50 p-2.5 sm:p-3">
        <p className="font-mono caption text-brand-text">transaction</p>
        <dl className="mt-1.5 flex flex-col gap-1 sm:mt-2 sm:gap-1.5">
          <Row label="Asset" value={block.asset} />
          <Row label="Action" value={block.action} />
          <Row label="From" value={block.from} />
          <Row label="To" value={block.to} />
          <Row
            label="Authorization"
            value={signed ? block.signature : "—"}
            accent={signed}
          />
          <Row label="Status" value={status} accent={step === 4} />
        </dl>
      </div>
      <div className="relative min-h-32 min-w-0 overflow-hidden rounded-md border border-muted-foreground/40 bg-muted/40 sm:min-h-44">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className="absolute inset-0 flex items-center justify-center p-2 sm:p-3"
            initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0 : 0.32, ease: EASE }}
          >
            <StageArt step={step} signature={block.signature} reduce={reducedMotion} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-muted-foreground/25 pb-1">
      <dt className="caption text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "min-w-0 truncate font-mono caption",
          accent ? "text-brand-text" : "text-foreground",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function StageArt({
  step,
  signature,
  reduce,
}: {
  step: number;
  signature: string;
  reduce: boolean;
}) {
  if (step <= 0) return <CreatedArt reduce={reduce} />;
  if (step === 1) return <SignedArt signature={signature} reduce={reduce} />;
  if (step === 2) return <BroadcastArt reduce={reduce} />;
  if (step === 3) return <ValidatedArt reduce={reduce} />;
  return <IncludedArt reduce={reduce} />;
}

function CreatedArt({ reduce }: { reduce: boolean }) {
  return (
    <svg viewBox="0 0 220 140" className="h-28 w-full max-w-56 sm:h-36 sm:max-w-64" aria-hidden>
      <circle cx="38" cy="22" r="10" fill="var(--muted)" />
      <circle cx="198" cy="118" r="14" fill="var(--muted)" />
      <circle cx="204" cy="28" r="6" fill="var(--brand)" opacity="0.35" />

      <rect
        x="28"
        y="16"
        width="118"
        height="108"
        rx="12"
        fill="var(--muted)"
        stroke="var(--brand)"
        strokeWidth="2"
      />
      <rect
        x="36"
        y="24"
        width="72"
        height="10"
        rx="4"
        fill="var(--brand)"
      />
      <rect x="36" y="42" width="88" height="6" rx="3" fill="var(--brand)" opacity="0.55" />
      <rect x="36" y="54" width="76" height="6" rx="3" fill="var(--brand)" opacity="0.42" />
      <rect x="36" y="66" width="82" height="6" rx="3" fill="var(--brand)" opacity="0.32" />

      <g transform="translate(48 80)">
        <rect width="56" height="34" rx="6" fill="var(--stake)" stroke="var(--stake)" />
        <path
          d="M0 12h56M18 0v34M38 0v34"
          stroke="var(--stake-foreground)"
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />
        <text
          x="28"
          y="23"
          textAnchor="middle"
          fontSize="7"
          fontFamily="ui-monospace, monospace"
          fill="var(--stake-foreground)"
        >
          SH-2048
        </text>
      </g>

      <motion.g
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="176" cy="42" r="26" fill="var(--brand)" opacity="0.14" />
        <circle
          cx="176"
          cy="42"
          r="18"
          fill="var(--brand)"
          stroke="var(--brand-text)"
          strokeWidth="1.5"
        />
        <path
          d="M176 32v20M166 42h20"
          stroke="var(--brand-foreground)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </motion.g>

      <path
        d="M146 58c8 6 16 14 22 28"
        fill="none"
        stroke="var(--brand-text)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        opacity="0.7"
      />
    </svg>
  );
}

function SignedArt({ signature, reduce }: { signature: string; reduce: boolean }) {
  return (
    <svg viewBox="0 0 220 140" className="h-28 w-full max-w-56 sm:h-36 sm:max-w-64" aria-hidden>
      <rect
        x="34"
        y="22"
        width="100"
        height="96"
        rx="10"
        fill="var(--muted)"
        stroke="var(--brand)"
        strokeWidth="1.5"
      />
      <rect x="46" y="36" width="64" height="7" rx="3.5" fill="var(--brand)" opacity="0.35" />
      <rect x="46" y="50" width="52" height="6" rx="3" fill="var(--brand)" opacity="0.22" />
      <rect x="46" y="64" width="58" height="6" rx="3" fill="var(--brand)" opacity="0.18" />

      <motion.g
        animate={reduce ? undefined : { rotate: [0, -8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "168px 48px" }}
      >
        <circle cx="168" cy="48" r="28" fill="var(--stake)" opacity="0.2" />
        <circle
          cx="168"
          cy="48"
          r="16"
          fill="var(--brand)"
          stroke="var(--brand-text)"
          strokeWidth="1.4"
        />
        <circle cx="168" cy="48" r="5.5" fill="var(--brand-foreground)" />
        <rect
          x="166"
          y="62"
          width="4"
          height="28"
          rx="2"
          fill="var(--brand)"
        />
        <rect x="166" y="80" width="12" height="4" rx="2" fill="var(--brand)" />
        <rect x="166" y="88" width="9" height="4" rx="2" fill="var(--brand)" />
      </motion.g>

      <g transform="translate(64 88)">
        <circle cx="22" cy="14" r="18" fill="var(--stake)" opacity="0.2" />
        <circle
          cx="22"
          cy="14"
          r="13"
          fill="var(--stake)"
          stroke="var(--stake-foreground)"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M16 14l4 4 8-9"
          fill="none"
          stroke="var(--stake-foreground)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <rect
        x="118"
        y="108"
        width="78"
        height="18"
        rx="6"
        fill="var(--brand)"
        fillOpacity="0.16"
        stroke="var(--brand)"
      />
      <text
        x="157"
        y="120"
        textAnchor="middle"
        fontSize="8"
        fontFamily="ui-monospace, monospace"
        fill="var(--brand-text)"
      >
        {signature}
      </text>
    </svg>
  );
}

function BroadcastArt({ reduce }: { reduce: boolean }) {
  const peers = [
    { x: 42, y: 34, fill: "var(--stake)", label: "2" },
    { x: 178, y: 30, fill: "var(--brand)", label: "1" },
    { x: 168, y: 108, fill: "var(--stake)", label: "1" },
    { x: 48, y: 108, fill: "var(--brand)", label: "3" },
  ];

  return (
    <svg viewBox="0 0 220 140" className="h-28 w-full max-w-56 sm:h-36 sm:max-w-64" aria-hidden>
      {[54, 40, 26].map((r, i) => (
        <motion.circle
          key={r}
          cx="110"
          cy="70"
          r={r}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="1.2"
          opacity={0.35 - i * 0.08}
          animate={
            reduce
              ? undefined
              : { r: [r, r + 10, r], opacity: [0.35 - i * 0.08, 0.08, 0.35 - i * 0.08] }
          }
          transition={{
            duration: 2.6,
            delay: i * 0.25,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
      ))}

      {peers.map((peer) => (
        <line
          key={`${peer.x}-${peer.y}`}
          x1="110"
          y1="70"
          x2={peer.x}
          y2={peer.y}
          stroke="var(--muted-foreground)"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          opacity="0.7"
        />
      ))}

      <circle cx="110" cy="70" r="34" fill="var(--brand)" opacity="0.12" />
      <motion.g
        animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "110px 70px" }}
      >
        <rect
          x="90"
          y="54"
          width="40"
          height="32"
          rx="10"
          fill="var(--brand)"
          stroke="var(--brand-text)"
          strokeWidth="1.5"
        />
        <text
          x="110"
          y="74"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="var(--brand-foreground)"
        >
          tx
        </text>
      </motion.g>

      {peers.map((peer) => (
        <g key={`node-${peer.x}`}>
          <circle
            cx={peer.x}
            cy={peer.y}
            r="12"
            fill={peer.fill}
            stroke="var(--muted-foreground)"
            strokeWidth="1.2"
          />
          <text
            x={peer.x}
            y={peer.y + 3.5}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="var(--brand-foreground)"
          >
            {peer.label}
          </text>
          <text
            x={peer.x}
            y={peer.y + 24}
            textAnchor="middle"
            fontSize="7"
            fill="var(--muted-foreground)"
          >
            pending
          </text>
        </g>
      ))}
    </svg>
  );
}

function ValidatedArt({ reduce }: { reduce: boolean }) {
  const checks = [
    { label: "Authorization", y: 28, delay: 0 },
    { label: "Format", y: 62, delay: 0.15 },
    { label: "Custody rule", y: 96, delay: 0.3 },
  ];

  return (
    <svg viewBox="0 0 220 140" className="h-28 w-full max-w-56 sm:h-36 sm:max-w-64" aria-hidden>
      <motion.g
        animate={reduce ? undefined : { y: [0, -2, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M186 22l18 8v18c0 14-8 24-18 30-10-6-18-16-18-30V30l18-8z"
          fill="var(--success)"
          stroke="var(--success)"
          strokeWidth="1.4"
        />
        <path
          d="M178 48l6 6 12-12"
          fill="none"
          stroke="var(--brand-foreground)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>

      {checks.map((row) => (
        <motion.g
          key={row.label}
          initial={reduce ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: reduce ? 0 : row.delay, ease: EASE }}
        >
          <rect
            x="18"
            y={row.y}
            width="148"
            height="28"
            rx="8"
            fill="var(--success)"
            fillOpacity="0.16"
            stroke="var(--success)"
            strokeWidth="1.3"
          />
          <text
            x="30"
            y={row.y + 18}
            fontSize="10"
            fontWeight="600"
            fill="var(--foreground)"
          >
            {row.label}
          </text>
          <circle
            cx="148"
            cy={row.y + 14}
            r="9"
            fill="var(--success)"
          />
          <path
            d="M143 14l3.5 3.5 7-7"
            transform={`translate(0 ${row.y})`}
            fill="none"
            stroke="var(--brand-foreground)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      ))}
    </svg>
  );
}

function IncludedArt({ reduce }: { reduce: boolean }) {
  return (
    <svg viewBox="0 0 220 140" className="h-28 w-full max-w-56 sm:h-36 sm:max-w-72" aria-hidden>
      {/* Flat chain: earlier block → accepted block with shipment → next block */}
      <FlatBlock x={16} y={48} w={44} h={44} fill="var(--muted)" stroke="var(--muted-foreground)" />
      <path
        d="M64 70h16"
        stroke="var(--brand)"
        strokeWidth="2"
        strokeDasharray="3 3"
        opacity="0.7"
      />

      <motion.g
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <FlatBlock
          x={84}
          y={36}
          w={60}
          h={60}
          fill="var(--brand)"
          stroke="var(--brand-text)"
        />
        <rect
          x="98"
          y="52"
          width="32"
          height="22"
          rx="4"
          fill="var(--stake)"
          stroke="var(--stake)"
        />
        <path
          d="M98 62h32M108 52v22M120 52v22"
          stroke="var(--stake-foreground)"
          strokeOpacity="0.4"
          strokeWidth="1.1"
        />
        <text
          x="114"
          y="66"
          textAnchor="middle"
          fontSize="6"
          fontFamily="ui-monospace, monospace"
          fill="var(--stake-foreground)"
        >
          SH-2048
        </text>
        <circle cx="130" cy="46" r="7" fill="var(--success)" />
        <path
          d="M126.5 46l2.5 2.5 5-5"
          fill="none"
          stroke="var(--brand-foreground)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>

      <path
        d="M148 70h16"
        stroke="var(--brand)"
        strokeWidth="2"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <FlatBlock
        x={168}
        y={52}
        w={38}
        h={38}
        fill="var(--muted)"
        stroke="var(--muted-foreground)"
      />

      <text
        x="110"
        y="128"
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        fill="var(--brand-text)"
      >
        SH-2048 inside the accepted block
      </text>
    </svg>
  );
}

function FlatBlock({
  x,
  y,
  w,
  h,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  stroke: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <rect
        x={x + 6}
        y={y + 6}
        width={w - 12}
        height={5}
        rx="2.5"
        fill="var(--background)"
        fillOpacity="0.55"
      />
      <rect
        x={x + 6}
        y={y + 14}
        width={w * 0.45}
        height={4}
        rx="2"
        fill="var(--background)"
        fillOpacity="0.35"
      />
    </g>
  );
}
