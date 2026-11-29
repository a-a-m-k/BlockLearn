"use client";

import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type RadioOptionProps = {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail?: string;
  icon?: LucideIcon;
  meta?: string;
  className?: string;
};

export function RadioOption({
  name,
  value,
  checked,
  onSelect,
  title,
  detail,
  icon: Icon,
  meta,
  className,
}: RadioOptionProps) {
  return (
    <label
      className={cn(
        "flex min-h-14 min-w-0 cursor-pointer items-start gap-2.5 rounded-lg border bg-card p-2.5 text-left has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 sm:min-h-16 sm:gap-3 sm:p-3.5",
        checked ? "border-brand bg-accent" : "border-border hover:border-brand/40",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="mt-0.5 size-4 shrink-0 accent-brand"
      />
      {Icon ? (
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-background/70 text-brand-text sm:size-9">
          <Icon className="size-4 sm:size-5" aria-hidden />
        </span>
      ) : null}
      <span className="min-w-0">
        {meta ? (
          <span className="caption block font-medium tracking-[0.14em] text-brand-text uppercase">
            {meta}
          </span>
        ) : null}
        <span className="block text-sm font-medium text-pretty text-foreground sm:text-[length:inherit]">
          {title}
        </span>
        {detail ? (
          <span className="mt-0.5 caption text-pretty text-muted-foreground max-sm:sr-only sm:block">
            {detail}
          </span>
        ) : null}
      </span>
    </label>
  );
}
