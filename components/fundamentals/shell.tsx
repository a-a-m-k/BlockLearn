import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Default vertical rhythm for diagram stacks. Keep as Tailwind so callers can override via twMerge. */
export const DIAGRAM_STACK_GAP = "gap-2.5 sm:gap-4";

export function DiagramFrame({
  label,
  children,
  controls,
  className,
}: {
  label: string;
  children: ReactNode;
  controls?: ReactNode;
  className?: string;
}) {
  return (
    <figure
      aria-label={label}
      className={cn("diagram-stack", DIAGRAM_STACK_GAP, className)}
    >
      {controls}
      {children}
    </figure>
  );
}

/**
 * Keeps layout height fixed while live content swaps (status lines, button
 * labels, captions). Pass every string/node that can appear as `samples`;
 * the tallest sample wins. Live `children` sit out of flow on top.
 *
 * Use for Send/Play/step diagrams and any other copy that changes mid-interaction.
 */
export function StableHeight({
  samples,
  children,
  className,
  contentClassName,
}: {
  samples: readonly ReactNode[];
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <div className="grid min-w-0" aria-hidden>
        {samples.map((sample, index) => (
          <div
            key={index}
            inert
            className="invisible col-start-1 row-start-1 min-w-0"
          >
            {sample}
          </div>
        ))}
      </div>
      <div className={cn("absolute inset-0 min-w-0", contentClassName)}>{children}</div>
    </div>
  );
}

/** Bordered diagram footer that does not reflow when status/summary copy changes. */
export function DiagramFooter({
  samples,
  children,
  className,
}: {
  samples: readonly ReactNode[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <footer className={cn("border-t border-border pt-3", className)}>
      <StableHeight samples={samples} contentClassName="flex min-w-0 items-center">
        {children}
      </StableHeight>
    </footer>
  );
}

export function ChoiceRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {children}
    </div>
  );
}
