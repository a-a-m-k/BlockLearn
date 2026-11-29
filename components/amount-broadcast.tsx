"use client";

import { useId, useState, type ReactNode } from "react";
import { RadioIcon, RefreshCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AmountBroadcastProps = {
  /** Who is paying whom, such as "Alice pays Bob". */
  subject: string;
  leading?: ReactNode;
  value: number;
  original: number;
  /** Amount broadcast when the field is left unchanged. */
  preset: number;
  onChange: (amount: number) => void;
  onReset?: () => void;
  align?: "start" | "center";
  /**
   * `panel` is the stacked amount row from the Merkle explorer.
   * It stays stacked until an ancestor `@container/explorer` is at least 48rem.
   */
  layout?: "inline" | "panel" | "chain";
};

export function AmountBroadcast({
  subject,
  leading,
  value,
  original,
  preset,
  onChange,
  onReset,
  align = "start",
  layout = "inline",
}: AmountBroadcastProps) {
  const fieldId = useId();
  const [draft, setDraft] = useState(String(value));
  const trimmed = draft.trim();
  const typed = Number(trimmed);
  const pendingCustom = trimmed !== "" && Number.isFinite(typed) && typed >= 0 && typed !== value;
  const next = pendingCustom ? typed : preset;
  const canBroadcast = next !== value;
  const dirty = value !== original || draft !== String(value);
  const panel = layout === "panel";
  const chain = layout === "chain";
  const chainReset = chain && dirty && !canBroadcast;

  function broadcast() {
    if (!canBroadcast) return;
    setDraft(String(next));
    onChange(next);
  }

  function reset() {
    setDraft(String(original));
    onChange(original);
    onReset?.();
  }

  return (
    <form
      className={cn(
        "flex flex-wrap items-center gap-3",
        align === "center" && !panel && !chain && "justify-center",
        panel &&
          "flex-col items-stretch gap-2 @min-[48rem]/explorer:flex-row @min-[48rem]/explorer:items-center @min-[48rem]/explorer:gap-3",
        chain &&
          "flex flex-nowrap items-center gap-1 rounded-xl border border-border bg-muted/35 p-1 shadow-sm @min-[60rem]/chain:flex-wrap @min-[60rem]/chain:justify-center @min-[60rem]/chain:gap-3 @min-[60rem]/chain:rounded-none @min-[60rem]/chain:border-0 @min-[60rem]/chain:bg-transparent @min-[60rem]/chain:p-0 @min-[60rem]/chain:shadow-none",
      )}
      onSubmit={(event) => {
        event.preventDefault();
        broadcast();
      }}
    >
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 shadow-sm",
          panel &&
            "min-h-11 w-full gap-2 rounded-xl shadow-none @min-[48rem]/explorer:min-h-0 @min-[48rem]/explorer:w-auto @min-[48rem]/explorer:gap-2 @min-[48rem]/explorer:rounded-full @min-[48rem]/explorer:shadow-sm",
          chain &&
            "min-h-9 min-w-0 flex-1 gap-1.5 rounded-lg px-1.5 py-1 shadow-none pointer-coarse:min-h-10 @min-[60rem]/chain:min-h-0 @min-[60rem]/chain:w-auto @min-[60rem]/chain:flex-none @min-[60rem]/chain:gap-2 @min-[60rem]/chain:rounded-full @min-[60rem]/chain:px-3 @min-[60rem]/chain:py-1.5 @min-[60rem]/chain:shadow-sm",
        )}
      >
        {leading}
        <label htmlFor={fieldId} className="text-body text-foreground">
          {/* Chain mobile: face + amount only; subject stays available to AT. */}
          <span className={cn(chain && "sr-only")}>{subject}</span>
          {chain ? (
            <span aria-hidden className="hidden @min-[60rem]/chain:inline">
              {subject}
            </span>
          ) : null}
          <span className="sr-only">, in dollars</span>
        </label>
        <span
          className={cn(
            "flex h-9 items-center gap-0.5 rounded-md border border-input bg-card px-1.5 py-0.5 text-foreground has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40",
            panel && "ms-auto min-h-11 @min-[48rem]/explorer:ms-0 @min-[48rem]/explorer:min-h-0",
            chain && "ms-auto h-8 shrink-0 px-1.25 @min-[60rem]/chain:ms-0 @min-[60rem]/chain:h-9 @min-[60rem]/chain:px-1.5",
          )}
        >
          <span className="text-[length:max(1rem,1em)] font-semibold" aria-hidden>
            $
          </span>
          <input
            id={fieldId}
            inputMode="numeric"
            enterKeyHint="done"
            value={draft}
            onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, "").slice(0, 4))}
            className="w-10 bg-transparent text-center text-[length:max(1rem,1em)] font-semibold tabular-nums text-foreground outline-none"
          />
        </span>
      </div>
      {chain ? (
        <>
          <Button
            type="button"
            size="sm"
            icon={chainReset ? RefreshCwIcon : RadioIcon}
            disabled={!canBroadcast && !dirty}
            className="h-9 min-w-[8.5rem] shrink-0 justify-center rounded-lg px-2.5 pointer-coarse:h-10 @min-[60rem]/chain:hidden"
            onClick={() => {
              if (chainReset) reset();
              else broadcast();
            }}
          >
            {chainReset ? "Reset" : `Broadcast $${next}`}
          </Button>
          <div className="hidden @min-[60rem]/chain:contents">
            <Button type="submit" size="sm" icon={RadioIcon} disabled={!canBroadcast}>
              Broadcast ${next}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={RefreshCwIcon}
              disabled={!dirty}
              onClick={reset}
            >
              Reset
            </Button>
          </div>
        </>
      ) : (
        <div className={cn("contents", panel && "flex flex-wrap gap-2 @min-[48rem]/explorer:contents")}>
          <Button
            type="submit"
            size="sm"
            icon={RadioIcon}
            disabled={!canBroadcast}
            className={cn(
              panel &&
                "min-h-11 min-w-0 shrink flex-1 basis-48 rounded-lg shadow-none pointer-coarse:min-h-12 @min-[48rem]/explorer:min-h-0 @min-[48rem]/explorer:flex-none @min-[48rem]/explorer:basis-auto @min-[48rem]/explorer:rounded-md",
            )}
          >
            Broadcast ${next}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={RefreshCwIcon}
            disabled={!dirty}
            className={cn(
              panel &&
                "min-h-11 min-w-0 shrink flex-1 basis-28 rounded-lg shadow-none pointer-coarse:min-h-12 @min-[48rem]/explorer:min-h-0 @min-[48rem]/explorer:flex-none @min-[48rem]/explorer:basis-auto @min-[48rem]/explorer:rounded-md",
            )}
            onClick={reset}
          >
            Reset
          </Button>
        </div>
      )}
    </form>
  );
}
