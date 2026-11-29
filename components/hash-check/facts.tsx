"use client";

import {
  LayersIcon,
  LockIcon,
  RefreshCwIcon,
  ShieldIcon,
  ZapIcon,
} from "lucide-react";

export const FACTS = [
  {
    icon: RefreshCwIcon,
    title: "Same every time",
    text: "Hash the same sentence twice and the fingerprint is identical.",
  },
  {
    icon: LayersIcon,
    title: "Fixed length",
    text: "A short payment and a long list both come out 64 characters.",
  },
  {
    icon: ZapIcon,
    title: "Avalanche effect",
    text: "Change one digit and the fingerprint jumps all over, not in one spot.",
    key: "avalanche",
  },
  {
    icon: ShieldIcon,
    title: "Hard to fake",
    text: "Two different messages almost never share one fingerprint.",
  },
  {
    icon: LockIcon,
    title: "One-way",
    text: "The fingerprint cannot be turned back into the original sentence.",
  },
] as const;
