import type { ReactNode } from "react";
import { FlowArrow } from "@/components/flow-arrow";
import { cn } from "@/lib/utils";

import type { CompareAccent } from "./types";

export const COMPARE_CARD_SHELL =
  "@container/stage flex size-full min-w-0 flex-col gap-2 rounded-lg border border-border bg-background/80 px-3 py-2.5 @[28rem]/stage:gap-3 @[28rem]/stage:px-4 @[28rem]/stage:py-4";

export const COMPARE_SPLIT =
  "flex min-w-0 flex-col gap-3 @[40rem]/compare:grid @[40rem]/compare:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @[40rem]/compare:items-stretch";

/** Name, visual, label, data, footer — shared by miners and the result card. */
export const COMPARE_STAGE_ROWS =
  "grid-rows-[minmax(1.25rem,auto)_auto_minmax(1.25rem,auto)_minmax(2.75rem,auto)_minmax(1.5rem,auto)] @[28rem]/stage:grid-rows-[minmax(1.5rem,auto)_auto_minmax(1.5rem,auto)_3rem_minmax(3rem,auto)]";

export const COMPARE_VISUAL_SLOT =
  "flex h-10 items-center justify-center md:h-12 lg:h-16 lg:@[32rem]/stage:h-20";

export const COMPARE_STAGE_LABEL =
  "flex max-w-full min-w-0 items-center truncate px-0.5 caption";

export function accentText(accent: CompareAccent) {
  return accent === "pow" ? "text-pow" : "text-stake";
}

export function accentBorder(accent: CompareAccent) {
  return accent === "pow" ? "border-pow" : "border-stake";
}

export function accentBgSoft(accent: CompareAccent) {
  return accent === "pow" ? "bg-pow/10" : "bg-stake/10";
}

export function accentFill(accent: CompareAccent) {
  return accent === "pow"
    ? "bg-pow text-pow-foreground"
    : "bg-stake text-stake-foreground";
}

export function CompareSplit({
  start,
  end,
  align = "stretch",
}: {
  start?: ReactNode;
  end: ReactNode;
  align?: "stretch" | "center";
}) {
  return (
    <div
      className={cn(
        COMPARE_SPLIT,
        align === "center" && "@[40rem]/compare:items-center",
      )}
    >
      {start ?? <div className="hidden @[40rem]/compare:block" aria-hidden />}
      <FlowArrow match="compare" />
      {end}
    </div>
  );
}
