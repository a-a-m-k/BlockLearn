"use client";

import { motion, useReducedMotion } from "motion/react";
import { WireCube } from "@/components/hash-chain/visuals";
import { cn } from "@/lib/utils";

import { accentText } from "./compare-layout";
import { springPop } from "./motion";
import type { CompareAccent } from "./types";

function cubeMotion(hidden: boolean, reduced: boolean | null) {
  if (reduced) return { opacity: hidden ? 0 : 1 };
  return {
    opacity: hidden ? 0 : 1,
    transform: hidden
      ? "translateX(8px) scale(0.7)"
      : "translateX(0px) scale(1)",
  };
}

function GhostCube({
  accent,
  className,
}: {
  accent: CompareAccent;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn(
        "fill-transparent motion-safe:animate-pulse",
        accent === "pow" ? "text-pow/45" : "text-stake/45",
        className,
      )}
      stroke="currentColor"
      strokeDasharray="5 4"
      strokeLinejoin="round"
      strokeWidth="1.6"
      aria-hidden
    >
      <polygon points="50,6 88,28 50,50 12,28" />
      <polygon points="12,28 50,50 50,94 12,72" />
      <polygon points="88,28 50,50 50,94 88,72" />
    </svg>
  );
}

function ChainLink({
  index,
  pending,
  reduced,
  accent,
  cubeClass,
}: {
  index: number;
  pending: boolean;
  reduced: boolean | null;
  accent: CompareAccent;
  cubeClass: string;
}) {
  const incoming = index === 2;
  const hidden = incoming && pending;

  return (
    <div className="flex items-center">
      {index > 0 ? (
        <motion.div
          className={cn(
            "h-px w-2 origin-left",
            pending && incoming
              ? "bg-muted-foreground/30"
              : "bg-muted-foreground/50",
          )}
          initial={false}
          animate={{
            transform:
              hidden && !reduced ? "scaleX(0.35)" : "scaleX(1)",
            opacity: hidden ? 0.45 : 1,
          }}
          transition={springPop}
        />
      ) : null}
      <div className="relative flex size-8 shrink-0 items-center justify-center @[28rem]/stage:size-10">
        {incoming && pending ? (
          <GhostCube accent={accent} className="size-full" />
        ) : (
          <motion.div
            className="flex size-full items-center justify-center"
            initial={false}
            animate={cubeMotion(hidden, reduced)}
            transition={springPop}
          >
            <WireCube className={cubeClass} />
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function MiniChain({
  accent,
  pending = false,
}: {
  accent: CompareAccent;
  pending?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const cubeClass = cn("size-full", accentText(accent));

  return (
    <div
      className="flex h-8 w-[7rem] items-center @[28rem]/stage:h-10 @[28rem]/stage:w-[8.5rem]"
      aria-hidden
    >
      {[0, 1, 2].map((index) => (
        <ChainLink
          key={index}
          index={index}
          pending={pending}
          reduced={shouldReduceMotion}
          accent={accent}
          cubeClass={cubeClass}
        />
      ))}
    </div>
  );
}
