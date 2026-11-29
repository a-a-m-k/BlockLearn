import { cn } from "@/lib/utils";

/** Waiting-state mark — Lucide-weight hourglass with sand detail. */
export function WaitingHourglass({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(animated && "compare-wait-hourglass", className)}
      aria-hidden
    >
      {/* Caps */}
      <path d="M5 2h14" />
      <path d="M5 22h14" />

      {/* Glass */}
      <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
      <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />

      {/* Upper sand surface */}
      <path d="M8.4 5.6h7.2" opacity="0.55" />
      {/* Falling stream */}
      <path d="M12 8.2v3.8" opacity="0.45" />
      {/* Lower sand mound */}
      <path
        d="M8.75 19.4c.7-1.35 1.85-2.15 3.25-2.15s2.55.8 3.25 2.15"
        opacity="0.7"
      />
      <path
        d="M9.6 18.15c.55-.55 1.35-.85 2.4-.85s1.85.3 2.4.85"
        opacity="0.4"
      />
    </svg>
  );
}
