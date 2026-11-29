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
