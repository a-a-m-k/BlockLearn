"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon, CopyIcon, FingerprintIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

import { type OutputView } from "./lab-model";

export function HashResult({
  ready,
  matches,
  flipped,
  percent,
}: {
  ready: boolean;
  matches: boolean;
  flipped: number;
  percent: number;
}) {
  return (
    <span role={ready ? "status" : undefined}>
      {!ready
        ? "Calculating SHA-256."
        : matches
          ? "Same input, same SHA-256. The output is 64 hex characters."
          : `Result: this edit changed ${flipped} of 256 bits (${percent}%). The hash changed across the fingerprint, not only in one place.`}
    </span>
  );
}

export function OutputPanel({
  id,
  labelledBy,
  view,
  selected,
  tabIndex,
  compact = false,
  children,
}: {
  id: string;
  labelledBy: string;
  view: OutputView;
  selected: boolean;
  tabIndex?: number;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      role="tabpanel"
      aria-labelledby={labelledBy}
      data-view={view}
      tabIndex={tabIndex}
      {...({ hidden: selected ? undefined : "until-found" } as HTMLAttributes<HTMLDivElement>)}
      className="col-start-1 row-start-1 min-w-0"
    >
      <div className={cn("flex flex-col gap-1.5", compact ? "pt-2" : "gap-2 pt-3")}>{children}</div>
    </div>
  );
}

export function HashReadout({
  id,
  value,
  before,
  highlight = false,
  label,
  singleLine = false,
}: {
  id: string;
  value: string;
  before?: string;
  highlight?: boolean;
  label: string;
  singleLine?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-2.5 py-1.5">
      <p
        id={id}
        data-hash={value}
        tabIndex={singleLine ? 0 : undefined}
        role={singleLine ? "region" : undefined}
        aria-label={singleLine ? "SHA-256 hash" : undefined}
        className={cn(
          "min-w-0 flex-1 font-mono text-chrome text-foreground",
          singleLine
            ? "overflow-x-auto overscroll-x-contain whitespace-nowrap leading-normal"
            : "leading-relaxed wrap-anywhere",
        )}
      >
        {value ? (
          highlight && before ? <HashChars before={before} after={value} /> : value
        ) : (
          <span className="text-muted-foreground">…</span>
        )}
      </p>
      <CopyHashButton targetId={id} label={label} />
    </div>
  );
}

export function HashChars({ before, after }: { before: string; after: string }) {
  const parts: ReactNode[] = [];
  let index = 0;
  while (index < after.length) {
    const changed = after[index] !== before[index];
    let end = index + 1;
    while (end < after.length && (after[end] !== before[end]) === changed) end += 1;
    parts.push(
      <span key={index} className={changed ? "text-brand-text" : "text-muted-foreground"}>
        {after.slice(index, end)}
      </span>,
    );
    index = end;
  }
  return parts;
}

let lastCopyMessage = "";

export function hashText(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return "";
  // Wrapped lines show up in innerText as breaks. The fingerprint has to stay one string.
  return (target.dataset.hash ?? target.textContent ?? "").replace(/\s/g, "");
}

export function CopyHashButton({ targetId, label }: { targetId: string; label: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const [copied, setCopied] = useState(false);

  function report(ok: boolean) {
    const button = buttonRef.current;
    const tip = button?.nextElementSibling;
    if (!button || !(tip instanceof HTMLElement)) return;
    window.clearTimeout(timer.current);
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    let message = ok ? "Copied" : "Copy failed";
    if (message === lastCopyMessage) message += "\u00A0";
    lastCopyMessage = message;
    tip.textContent = "";
    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    setCopied(ok);
    requestAnimationFrame(() => {
      tip.textContent = message;
    });
    timer.current = window.setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
      setCopied(false);
    }, 2000);
  }

  async function copyFrom(button: HTMLButtonElement, target: EventTarget | null) {
    const text = hashText(target);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      report(true);
    } catch {
      report(false);
    }
  }

  const copyFromRef = useRef(copyFrom);
  copyFromRef.current = copyFrom;

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !("CommandEvent" in window)) return;
    const onCommand = (event: Event) => {
      const commandEvent = event as Event & { command?: string; source?: Element | null };
      if (commandEvent.source !== button || !commandEvent.command?.startsWith("--copy")) return;
      void copyFromRef.current(button, commandEvent.target);
    };
    document.addEventListener("command", onCommand, true);
    return () => document.removeEventListener("command", onCommand, true);
  }, []);

  return (
    <span className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }), "min-h-11 min-w-11")}
        aria-label={label}
        {...({ command: "--copy", commandfor: targetId } as ButtonHTMLAttributes<HTMLButtonElement>)}
        onClick={(event) => {
          if ("CommandEvent" in window || event.defaultPrevented) return;
          const id = event.currentTarget.getAttribute("commandfor");
          const target = id ? document.getElementById(id) : null;
          void copyFrom(event.currentTarget, target);
        }}
      >
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
      </button>
      <span
        role="status"
        className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 caption whitespace-nowrap text-background opacity-0 transition-opacity not-empty:opacity-100"
      />
    </span>
  );
}

export function Stage({
  number,
  title,
  note,
  compact = false,
  children,
}: {
  number: string;
  title: string;
  note?: string;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-border bg-background",
        compact ? "p-2.5" : "p-3",
      )}
    >
      <p className="caption flex items-center gap-2 text-muted-foreground">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-chrome leading-none font-semibold text-brand-foreground">
          {number}
        </span>
        <span
          className={cn(
            "font-semibold text-balance text-foreground",
            compact ? "text-chrome" : "text-body",
          )}
        >
          {title}
          {note ? <span className="caption font-medium text-muted-foreground"> ({note})</span> : null}
        </span>
      </p>
      <div className={cn("flex min-h-0 flex-1 flex-col", compact ? "mt-1.5" : "mt-2")}>{children}</div>
    </div>
  );
}

export function FlowArrow() {
  return (
    <div className="flex items-center justify-center py-0.5 text-brand-text" aria-hidden>
      <ArrowDownIcon className="size-icon-sm" />
    </div>
  );
}

export function DesktopArrow() {
  return (
    <div className="flex items-center justify-center text-brand-text" aria-hidden>
      <ArrowRightIcon className="size-icon" />
    </div>
  );
}

export function CompareRow({
  label,
  value,
  before,
  hash,
  highlight = false,
}: {
  label: string;
  value: string;
  before?: string;
  hash: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid gap-2 rounded-lg px-3 py-2 sm:grid-cols-[5.5rem_minmax(0,0.7fr)_minmax(0,1fr)] sm:items-center",
        highlight ? "bg-brand/10" : "bg-muted/40",
      )}
    >
      <p className="caption font-medium text-muted-foreground">{label}</p>
      <p className="truncate text-body text-foreground">
        {before && before !== value ? <MarkedEdit before={before} after={value} /> : value}
      </p>
      <p
        className={cn("truncate font-mono caption", highlight ? "text-brand-text" : "text-muted-foreground")}
        title={hash || undefined}
      >
        {hash ? `${hash.slice(0, 28)}…` : "…"}
      </p>
    </div>
  );
}

export function FingerprintPair({
  before,
  after,
  changed,
}: {
  before: string;
  after: string;
  changed: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden>
      <FingerprintStamp label={before} tone="brand" />
      <ArrowRightIcon className="size-icon text-muted-foreground" />
      <FingerprintStamp label={after} tone={changed ? "stake" : "brand"} />
    </div>
  );
}

export function FingerprintStamp({ label, tone }: { label: string; tone: "brand" | "stake" }) {
  return (
    <div className="flex w-16 flex-col items-center gap-1">
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-2xl border",
          tone === "stake"
            ? "border-stake/40 bg-stake/15 text-stake"
            : "border-brand/30 bg-brand/10 text-brand",
        )}
      >
        <FingerprintIcon className="size-7" />
      </span>
      <span className="max-w-full truncate caption font-semibold text-foreground">{label}</span>
    </div>
  );
}

export function MarkedEdit({ before, after }: { before: string; after: string }) {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let end = after.length;
  let endBefore = before.length;
  while (end > start && endBefore > start && after[end - 1] === before[endBefore - 1]) {
    end -= 1;
    endBefore -= 1;
  }
  const marked = after.slice(start, Math.max(end, start + 1));
  return (
    <>
      {after.slice(0, start)}
      <mark className="rounded-sm bg-stake/25 px-0.5 text-foreground">{marked}</mark>
      {after.slice(start + marked.length)}
    </>
  );
}

export function BitsMeter({
  flipped,
  percent,
  ready,
  className,
}: {
  flipped: number;
  percent: number;
  ready: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="caption text-muted-foreground">Bits changed</p>
        <p className="text-body font-semibold text-foreground">{flipped} / 256</p>
      </div>
      <div className="relative grid size-18 shrink-0 place-items-center">
        <progress
          className="hash-bits-ring"
          value={percent}
          max={100}
          aria-label="Share of hash bits that changed"
          aria-valuetext={ready ? `${flipped} of 256 bits` : "Calculating"}
          style={{ "--bits": percent } as CSSProperties}
        />
        <span className="pointer-events-none absolute caption font-semibold text-foreground" aria-hidden>
          {percent}%
        </span>
      </div>
    </div>
  );
}
