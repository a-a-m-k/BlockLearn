import type { ReactNode } from "react";

export function DiagramFrame({
  label,
  children,
  controls,
}: {
  label: string;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <figure
      aria-label={label}
      className="diagram-panel flex min-w-0 flex-col gap-4 p-4 sm:p-5"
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
