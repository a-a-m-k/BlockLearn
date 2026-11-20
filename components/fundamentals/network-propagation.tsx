"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

import { faceFor } from "@/components/ledger/characters";
import {
  FACE_CHROME_CLASS,
  FACE_INSET_CLASS,
  LedgerPersonFace,
} from "@/components/ledger/person-face";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { DiagramFrame } from "./shell";

const NODES = [
  { id: "alice", label: "Alice", x: 22, y: 50, name: "left" },
  { id: "bob", label: "Bob", x: 50, y: 22, name: "top" },
  { id: "emma", label: "Emma", x: 50, y: 78, name: "bottom" },
  { id: "alex", label: "Alex", x: 78, y: 50, name: "right" },
] as const;

const EDGES = [
  ["alice", "bob"],
  ["alice", "emma"],
  ["bob", "alex"],
  ["emma", "alex"],
] as const;

const WAVES = [["alice"], ["bob", "emma"], ["alex"]] as const;

function trim(
  from: { x: number; y: number },
  to: { x: number; y: number },
  gap: number,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  return {
    x1: from.x + ux * gap,
    y1: from.y + uy * gap,
    x2: to.x - ux * gap,
    y2: to.y - uy * gap,
  };
}

function nodeById(id: string) {
  const node = NODES.find((item) => item.id === id);
  if (!node) throw new Error(id);
  return node;
}

export function NetworkPropagation() {
  const reduced = useReducedMotion();
  const [wave, setWave] = useState(reduced ? WAVES.length - 1 : -1);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || reduced) return;
    if (wave >= WAVES.length - 1) return;
    const timer = window.setTimeout(() => setWave((current) => current + 1), 700);
    return () => window.clearTimeout(timer);
  }, [running, wave, reduced]);

  const reached = new Set(WAVES.slice(0, Math.max(wave, -1) + 1).flat());

  function send() {
    if (reduced) {
      setWave(WAVES.length - 1);
      return;
    }
    setWave(0);
    setRunning(true);
  }

  const caption =
    wave < 0
      ? "Alice has an update. Nothing has been sent."
      : wave >= WAVES.length - 1
        ? "Every peer has the update. Each person heard it from a neighbor, not from a central server."
        : `Hop ${wave}: ${WAVES[wave]!.map((id) => nodeById(id).label).join(" and ")} ${wave === 0 ? "holds" : "receive"} the update.`;

  return (
    <DiagramFrame
      label="Peer-to-peer propagation"
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" onClick={send}>
            {wave < 0 ? "Send Alice’s update" : "Send again"}
          </Button>
          <p className="caption text-muted-foreground" role="status">
            {reduced && wave >= 0
              ? "Animation is off, so this shows the finished result."
              : caption}
          </p>
        </div>
      }
    >
      <div className="relative mx-auto aspect-square w-full max-w-md">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          aria-hidden
        >
          {EDGES.map(([from, to]) => {
            const a = nodeById(from);
            const b = nodeById(to);
            const live = reached.has(from) && reached.has(to);
            const line = trim(a, b, 9);
            return (
              <line
                key={`${from}-${to}`}
                {...line}
                stroke="currentColor"
                strokeWidth={live ? 2.25 : 1.25}
                strokeDasharray={live ? undefined : "1.4 1.1"}
                vectorEffect="non-scaling-stroke"
                className={live ? "text-brand" : "text-border"}
              />
            );
          })}
        </svg>
        {NODES.map((node) => {
          const on = reached.has(node.id);
          return (
            <div
              key={node.id}
              className="absolute z-10"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <div className="relative">
                <div
                  className={cn(
                    FACE_CHROME_CLASS,
                    "size-12 ring-2 sm:size-14",
                    on ? "ring-brand" : "ring-border",
                  )}
                >
                  <LedgerPersonFace
                    variant={faceFor(node.label)}
                    mood={on ? "happy" : "neutral"}
                    className={FACE_INSET_CLASS}
                  />
                </div>
                <span
                  className={cn(
                    "caption absolute font-medium whitespace-nowrap text-muted-foreground",
                    node.name === "left" &&
                      "top-1/2 right-full mr-1.5 -translate-y-1/2",
                    node.name === "right" &&
                      "top-1/2 left-full ml-1.5 -translate-y-1/2",
                    node.name === "top" &&
                      "bottom-full left-1/2 mb-1 -translate-x-1/2",
                    node.name === "bottom" &&
                      "top-full left-1/2 mt-1 -translate-x-1/2",
                  )}
                >
                  {node.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </DiagramFrame>
  );
}
