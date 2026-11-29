import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONE = {
  brand: {
    shell: "rounded-lg border-brand/40 bg-surface",
    icon: "text-brand-text",
    title: "text-foreground",
  },
  destructive: {
    shell: "border-destructive/40 bg-destructive/10",
    icon: "text-destructive",
    title: "text-foreground",
  },
  notice: {
    shell: "rounded-lg border-foreground/15 bg-accent",
    icon: "text-brand-text",
    title: "text-foreground",
  },
  pow: {
    shell: "border-pow/30 bg-pow/10",
    icon: "text-pow",
    title: "text-pow",
  },
  stake: {
    shell: "border-stake/30 bg-stake/10",
    icon: "text-stake",
    title: "text-stake",
  },
} as const;

type CalloutTone = keyof typeof TONE;

type CalloutProps = {
  tone?: CalloutTone;
  icon?: LucideIcon;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Callout({
  tone = "brand",
  icon: Icon,
  title,
  children,
  className,
}: CalloutProps) {
  const styles = TONE[tone];
  const titleLabel =
    typeof title === "string" && !/[.:…!?]$/.test(title.trim())
      ? `${title}:`
      : title;

  return (
    <aside
      role="note"
      className={cn("callout flex w-full items-start", styles.shell, className)}
    >
      {Icon ? (
        <span className="inline-flex h-[1lh] shrink-0 items-center">
          <Icon className={cn("size-icon", styles.icon)} aria-hidden />
        </span>
      ) : null}
      <p className="min-w-0 text-pretty text-foreground/90">
        {titleLabel ? (
          <span className={cn("font-semibold", styles.title)}>
            {titleLabel}{" "}
          </span>
        ) : null}
        {children}
      </p>
    </aside>
  );
}
