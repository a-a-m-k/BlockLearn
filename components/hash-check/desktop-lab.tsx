"use client";

import {
  CheckIcon,
  CpuIcon,
  FlaskConicalIcon,
  InfoIcon,
  PencilIcon,
  RefreshCwIcon,
  ZapIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { FACTS } from "./facts";
import {
  ORIGINAL,
  tweakOneCharacter,
  type LabState,
} from "./lab-model";
import { BitsMeter, CompareRow, DesktopArrow, FingerprintPair, HashReadout, HashResult, Stage } from "./hash-atoms";

export function DesktopLab({
  lab,
  reactId,
  factsId,
}: {
  lab: LabState;
  reactId: string;
  factsId: string;
}) {
  const {
    text,
    setText,
    originalHash,
    currentHash,
    hashing,
    ready,
    matches,
    flipped,
    percent,
    beforeLabel,
    afterLabel,
  } = lab;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-text">
          <FlaskConicalIcon className="size-icon" aria-hidden />
        </span>
        <div>
          <h3 className="text-body font-semibold text-balance text-foreground">Hash laboratory</h3>
          <p className="text-body text-pretty text-muted-foreground">
            A hash reads this whole message and writes a fingerprint: 64 letters and digits that stand
            in for the sentence. Edit the message and the fingerprint is rewritten. This line is not a
            real transaction encoding.
          </p>
        </div>
      </div>

      <div className="grid items-stretch gap-3 @min-[48rem]/lab:grid-cols-[minmax(0,1.05fr)_auto_minmax(11rem,0.85fr)_auto_minmax(0,1.05fr)]">
        <Stage number="1" title="Input" note="editable">
          <input
            aria-label="Hash input"
            className="hash-lab-field w-full rounded-lg border border-input bg-background px-3 text-foreground"
            value={text}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="mt-3 flex flex-col gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={PencilIcon}
              onClick={() => setText(tweakOneCharacter)}
            >
              Change one character
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={RefreshCwIcon}
              onClick={() => setText(ORIGINAL)}
            >
              Restore original
            </Button>
          </div>
        </Stage>

        <DesktopArrow />

        <Stage number="2" title="Hash function">
          <div className="flex min-h-12 flex-1 items-center gap-3 rounded-lg border border-input bg-background px-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand-text">
              <CpuIcon className="size-icon" aria-hidden />
            </span>
            <p className="min-w-0 flex-1 font-semibold text-foreground">SHA-256</p>
            <span className={cn("flex items-center gap-1", hashing && "hash-lab-busy")} aria-hidden>
              <span className="size-1.5 rounded-full bg-brand" />
              <span className="size-1.5 rounded-full bg-brand [animation-delay:120ms]" />
              <span className="size-1.5 rounded-full bg-brand [animation-delay:240ms]" />
            </span>
          </div>
        </Stage>

        <DesktopArrow />

        <Stage number="3" title="Output" note="64 hex characters">
          <HashReadout
            id={`${reactId}-desktop-hash`}
            value={currentHash}
            before={originalHash}
            highlight={!matches && ready}
            label="Copy SHA-256 hash"
          />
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
            <p className="caption text-muted-foreground">
              Change just one character and compare the hashes.
            </p>
          </div>
        </div>
        <div className="grid items-center gap-3 @min-[48rem]/lab:grid-cols-[minmax(0,1fr)_auto_auto]">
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
          <HashResult ready={ready} matches={matches} flipped={flipped} percent={percent} />
        </p>
      </div>

      <section aria-labelledby={factsId}>
        <h3 id={factsId} className="sr-only">
          Hash properties
        </h3>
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
              <span className="caption text-pretty text-muted-foreground">{fact.text}</span>
            </span>
          </li>
        ))}
        </ul>
      </section>
    </div>
  );
}
