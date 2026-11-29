"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

export const REVEAL_WAIT_MS = 2200;
/** How often each miner tries a new hash during the PoW race. */
export const HASH_TICK_MS = 55;

/** Waits, then stays revealed. A later play starts only when `run` changes. */
export function useRevealCycle(enabled = true, run = 0) {
  const shouldReduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(!enabled);

  useEffect(() => {
    if (!enabled || shouldReduceMotion) {
      setRevealed(true);
      return;
    }

    setRevealed(false);
    const waitId = window.setTimeout(() => setRevealed(true), REVEAL_WAIT_MS);

    return () => window.clearTimeout(waitId);
  }, [enabled, run, shouldReduceMotion]);

  return {
    revealed,
    pending: enabled && !revealed && !shouldReduceMotion,
  };
}
