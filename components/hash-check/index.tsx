"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  CogIcon,
  CopyIcon,
  FingerprintIcon,
  FlaskConicalIcon,
  InfoIcon,
  LayersIcon,
  LockIcon,
  PencilIcon,
  RefreshCwIcon,
  ShieldIcon,
  ZapIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { sha256Hex } from "@/lib/sha256";
import { cn } from "@/lib/utils";

const ORIGINAL = "Alice pays Bob $22";
const HASH_MS = 700;

function bitsChanged(before: string, after: string) {
  let changed = 0;
  const length = Math.min(before.length, after.length);
  for (let index = 0; index < length; index += 1) {
    const xor = Number.parseInt(before[index] ?? "0", 16) ^ Number.parseInt(after[index] ?? "0", 16);
    changed += (xor & 1) + ((xor >> 1) & 1) + ((xor >> 2) & 1) + ((xor >> 3) & 1);
  }
  return changed;
}

function tweakOneCharacter(value: string) {
  const match = value.match(/^(.*?)(\d)(\D*)$/);
  if (!match) return `${value}!`;
  const digit = String((Number(match[2]) + 1) % 10);
  return `${match[1]}${digit}${match[3]}`;
}

function changeAmount(value: string) {
  if (!/\$\d+/.test(value)) return `${value} + $1`;
  return value.replace(/\$\d+/, (amount) => {
    const number = Number(amount.slice(1));
    return `$${number === 22 ? 220 : number + 10}`;
  });
}

function money(value: string) {
  return value.match(/\$[\d,.]+/)?.[0];
}

function clip(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "empty";
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 11)}…`;
}

/** Short labels under the two fingerprints: the amount, or the edited slice. */
function pairLabels(before: string, after: string): [string, string] {
  if (before === after) {
    const label = money(before) ?? clip(before);
    return [label, label];
  }
  const leftMoney = money(before);
  const rightMoney = money(after);
  if (leftMoney && rightMoney && leftMoney !== rightMoney) return [leftMoney, rightMoney];

  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let endBefore = before.length;
  let endAfter = after.length;
  while (endBefore > start && endAfter > start && before[endBefore - 1] === after[endAfter - 1]) {
    endBefore -= 1;
    endAfter -= 1;
  }
  const left = before.slice(Math.max(0, start - 1), endBefore + 1);
  const right = after.slice(Math.max(0, start - 1), endAfter + 1);
  return [clip(left), clip(right)];
}

const FACTS = [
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

export function HashCheckBlock() {
  const [text, setText] = useState(ORIGINAL);
  const [originalHash, setOriginalHash] = useState("");
  const [currentHash, setCurrentHash] = useState("");
  const [hashing, setHashing] = useState(false);
  const hashTimer = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void sha256Hex(ORIGINAL).then((hash) => {
      if (!cancelled) setOriginalHash(hash);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setHashing(true);
    window.clearTimeout(hashTimer.current);
    hashTimer.current = window.setTimeout(() => setHashing(false), HASH_MS);
    void sha256Hex(text).then((hash) => {
      if (!cancelled) setCurrentHash(hash);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(hashTimer.current);
    };
  }, [text]);

  const ready = originalHash.length === 64 && currentHash.length === 64;
  const matches = ready && currentHash === originalHash;
  const flipped = ready && !matches ? bitsChanged(originalHash, currentHash) : 0;
  const percent = Math.round((flipped / 256) * 100);
  const [beforeLabel, afterLabel] = pairLabels(ORIGINAL, text);

  return (
    <figure
      className="diagram-panel diagram-pad flex flex-col gap-5"
      aria-label="Edit text and compare SHA-256 hashes."
      aria-busy={hashing}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-text">
          <FlaskConicalIcon className="size-icon" aria-hidden />
        </span>
        <div>
          <h3 className="text-body font-semibold text-foreground">Hash laboratory</h3>
          <p className="text-body text-muted-foreground">
            A hash reads this whole message and writes a fingerprint: 64 letters and digits
            that stand in for the sentence. Edit the message and the fingerprint is rewritten.
            This line is not a real transaction encoding.
          </p>
        </div>
      </div>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.05fr)_auto_minmax(11rem,0.85fr)_auto_minmax(0,1.05fr)]">
        <Stage number="1" title="Input" note="editable">
          <input
            aria-label="Hash input"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-body text-foreground"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="mt-3 flex flex-col gap-2">
            <Button type="button" size="sm" variant="outline" icon={PencilIcon} onClick={() => setText(tweakOneCharacter)}>
              Change one character
            </Button>
            <Button type="button" size="sm" variant="outline" icon={LayersIcon} onClick={() => setText(changeAmount)}>
              Change amount
            </Button>
            <Button type="button" size="sm" variant="outline" icon={RefreshCwIcon} onClick={() => setText(ORIGINAL)}>
              Restore original
            </Button>
          </div>
        </Stage>
        <Arrow />
        <Stage number="2" title="Hash function">
          <HashMachine busy={hashing} />
        </Stage>
        <Arrow />
        <Stage number="3" title="Output" note="64 hex characters">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 overflow-x-auto font-mono caption text-brand-text">
              {currentHash ? (
                <>
                  <span className="block whitespace-nowrap">{currentHash.slice(0, 32)}</span>
                  <span className="block whitespace-nowrap">{currentHash.slice(32)}</span>
                </>
              ) : (
                "…"
              )}
            </p>
            <CopyHashButton value={currentHash} />
          </div>
          <p className="mt-3 flex items-center gap-2 rounded-md bg-success/10 px-2 py-1.5 caption text-success">
            <CheckIcon className="size-icon-sm" aria-hidden />
            256 bits (64 hexadecimal characters)
          </p>
        </Stage>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="flex items-start gap-2">
          <ZapIcon className="mt-0.5 size-icon shrink-0 text-brand-text" aria-hidden />
          <div>
            <h3 className="text-body font-semibold text-foreground">See the avalanche effect</h3>
            <p className="caption text-muted-foreground">Change just one character and compare the hashes.</p>
          </div>
        </div>
        <div className="grid items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="flex min-w-0 flex-col gap-2">
            <CompareRow label="Original" value={ORIGINAL} hash={originalHash} />
            <CompareRow
              label="Modified"
              value={text}
              before={ORIGINAL}
              hash={currentHash}
              highlight={!matches}
            />
          </div>
          <FingerprintPair before={beforeLabel} after={afterLabel} changed={!matches && ready} />
          <BitsMeter flipped={flipped} percent={ready ? percent : 0} ready={ready} />
        </div>
        <p className="flex items-start gap-2 rounded-lg bg-accent px-3 py-2 caption text-foreground">
          <InfoIcon className="mt-0.5 size-icon-sm shrink-0 text-brand-text" aria-hidden />
          <span role={ready ? "status" : undefined}>
            {!ready
              ? "Calculating SHA-256."
              : matches
                ? "Same input, same SHA-256. The output is 64 hex characters."
                : `Result: this edit changed ${flipped} of 256 bits (${percent}%). The hash changed across the fingerprint, not only in one place.`}
          </span>
        </p>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {FACTS.map((fact) => (
          <li
            key={fact.title}
            className={cn(
              "flex gap-2 rounded-xl border bg-background p-3",
              "key" in fact && fact.key === "avalanche" && flipped > 0
                ? "border-brand bg-brand/5"
                : "border-border",
            )}
          >
            <fact.icon className="mt-0.5 size-icon shrink-0 text-brand-text" aria-hidden />
            <span>
              <span className="block text-body font-semibold text-foreground">{fact.title}</span>
              <span className="caption text-muted-foreground">{fact.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function HashMachine({ busy }: { busy: boolean }) {
  return (
    <div
      className={cn("hash-machine relative flex min-h-40 flex-1 items-center justify-center", busy && "is-hashing")}
      aria-hidden
    >
      <div className="relative flex items-center">
      <div className="hash-machine-paper relative z-0 -mr-4 flex w-12 shrink-0 flex-col gap-1.5 rounded-sm border border-muted-foreground/40 bg-background py-2.5 pr-4 pl-1.5 shadow-sm">
        <span className="block h-px w-5 bg-border" />
        <span className="block h-px w-6 bg-border" />
        <span className="block h-px w-4 bg-border" />
      </div>
      <div className="relative z-10 flex w-36 flex-col items-center rounded-2xl bg-brand px-3 pt-5 pb-3 text-brand-foreground shadow-brand">
        <span className="absolute -top-2 flex gap-1.5">
          <span className="hash-machine-light size-3 rounded-full bg-background ring-2 ring-brand" />
          <span className="hash-machine-light size-3 rounded-full bg-success ring-2 ring-brand [animation-delay:120ms]" />
          <span className="hash-machine-light size-3 rounded-full bg-stake ring-2 ring-brand [animation-delay:240ms]" />
        </span>
        <p className="text-chrome font-semibold tracking-wide">SHA-256</p>
        <span className="mt-1.5 flex size-14 items-center justify-center rounded-xl bg-background text-brand">
          <FingerprintIcon className="size-8" />
        </span>
        <span className="mt-1.5 flex items-center gap-0.5 self-end text-brand-foreground/80">
          <CogIcon className="hash-machine-gear size-icon" />
          <CogIcon className="hash-machine-gear hash-machine-gear-reverse size-icon-sm" />
        </span>
        <span className={cn("absolute -right-1 top-4 flex flex-col gap-0.5 transition-opacity", busy ? "opacity-100" : "opacity-0")}>
          <span className="block h-0.5 w-2 rounded-full bg-brand-foreground" />
          <span className="block h-0.5 w-3 rounded-full bg-brand-foreground" />
          <span className="block h-0.5 w-2 rounded-full bg-brand-foreground" />
        </span>
      </div>
      </div>
    </div>
  );
}

function FingerprintPair({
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

function FingerprintStamp({ label, tone }: { label: string; tone: "brand" | "stake" }) {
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

let lastCopyMessage = "";

function CopyHashButton({ value }: { value: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");

  function report(ok: boolean) {
    const button = buttonRef.current;
    if (!button) return;
    window.clearTimeout(timer.current);
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    let message = ok ? "Copied" : "Copy failed";
    if (message === lastCopyMessage) message += "\u00A0";
    lastCopyMessage = message;
    setNotice("");
    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    setCopied(ok);
    requestAnimationFrame(() => setNotice(message));
    timer.current = window.setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      setNotice("");
      setCopied(false);
    }, 2000);
  }

  return (
    <span className="relative shrink-0">
      <Button
        ref={buttonRef}
        type="button"
        size="icon-sm"
        variant="outline"
        aria-label="Copy SHA-256 hash"
        onClick={() => {
          if (!value) return;
          void navigator.clipboard.writeText(value).then(
            () => report(true),
            () => report(false),
          );
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <span
        role="status"
        className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 caption whitespace-nowrap text-background opacity-0 transition-opacity not-empty:opacity-100"
      >
        {notice}
      </span>
    </span>
  );
}

function Stage({
  number,
  title,
  note,
  children,
}: {
  number: string;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-background p-3">
      <p className="caption text-muted-foreground">
        <span className="mr-1 inline-flex size-5 items-center justify-center rounded-full bg-brand text-chrome font-semibold text-brand-foreground">
          {number}
        </span>
        <span className="font-semibold text-foreground">{title}</span>
        {note ? <span> ({note})</span> : null}
      </p>
      <div className="mt-3 flex flex-1 flex-col">{children}</div>
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex items-center justify-center text-brand-text" aria-hidden>
      <ArrowRightIcon className="size-icon rotate-90 lg:rotate-0" />
    </div>
  );
}

function CompareRow({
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

function MarkedEdit({ before, after }: { before: string; after: string }) {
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

function BitsMeter({ flipped, percent, ready }: { flipped: number; percent: number; ready: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <div>
        <p className="caption text-muted-foreground">Bits changed</p>
        <p className="text-body font-semibold text-foreground">
          {flipped} / 256
        </p>
      </div>
      <div className="relative grid size-18 place-items-center">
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
