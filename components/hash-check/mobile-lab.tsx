"use client";

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  RefObject,
} from "react";
import {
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
  OUTPUT_TABS,
  tweakOneCharacter,
  type LabState,
  type OutputView,
} from "./lab-model";
import { BitsMeter, FlowArrow, HashReadout, HashResult, MarkedEdit, OutputPanel, Stage } from "./hash-atoms";

export function MobileLab({
  lab,
  reactId,
  factsId,
  view,
  selectTab,
  tablistRef,
}: {
  lab: LabState;
  reactId: string;
  factsId: string;
  view: OutputView;
  selectTab: (next: OutputView) => void;
  tablistRef: RefObject<HTMLDivElement | null>;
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
    charsChanged,
    charPercent,
  } = lab;

  return (
    <div className="hash-lab-mobile flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-text">
          <FlaskConicalIcon className="size-icon-sm" aria-hidden />
        </span>
        <h3 className="text-body font-semibold text-balance text-foreground">Hash laboratory</h3>
      </div>

      <Stage number="1" title="Input" compact>
        <input
          aria-label="Hash input"
          className="hash-lab-field w-full rounded-lg border border-input bg-background px-3 text-foreground"
          value={text}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          onChange={(event) => setText(event.target.value)}
        />
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={PencilIcon}
            className="h-auto min-h-11 w-full whitespace-normal px-2"
            onClick={() => setText(tweakOneCharacter)}
          >
            Change one character
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            icon={RefreshCwIcon}
            className="h-auto min-h-11 w-full whitespace-normal px-2"
            onClick={() => setText(ORIGINAL)}
          >
            Reset
          </Button>
        </div>
      </Stage>

      <FlowArrow />

      <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
        <span
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-chrome leading-none font-semibold text-brand-foreground"
          aria-hidden
        >
          2
        </span>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand-text">
          <CpuIcon className="size-icon-sm" aria-hidden />
        </span>
        <p className="min-w-0 flex-1 text-chrome font-semibold text-foreground">
          Hash function · SHA-256
        </p>
        <span className={cn("flex items-center gap-1", hashing && "hash-lab-busy")} aria-hidden>
          <span className="size-1.5 rounded-full bg-brand" />
          <span className="size-1.5 rounded-full bg-brand [animation-delay:120ms]" />
          <span className="size-1.5 rounded-full bg-brand [animation-delay:240ms]" />
        </span>
      </div>

      <FlowArrow />

      <Stage number="3" title="Output" note="64 hex" compact>
        <div
          ref={tablistRef}
          className="hash-lab-tabs flex gap-1 overflow-x-auto rounded-lg bg-muted/60 p-0.5"
          role="tablist"
          aria-label="Hash output"
          {...({ focusgroup: "tablist nomemory" } as HTMLAttributes<HTMLDivElement>)}
        >
          {OUTPUT_TABS.map((tab) => {
            const selected = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                id={`${reactId}-tab-${tab.id}`}
                role="tab"
                data-view={tab.id}
                aria-selected={selected}
                className="relative min-h-11 min-w-fit flex-1 rounded-md px-2 py-1.5 text-center text-chrome font-semibold whitespace-nowrap text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none aria-selected:bg-brand/15 aria-selected:text-brand-text"
                onClick={() => selectTab(tab.id)}
                {...(selected ? ({ focusgroupstart: "" } as ButtonHTMLAttributes<HTMLButtonElement>) : {})}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid">
          <OutputPanel
            id={`${reactId}-panel-hash`}
            labelledBy={`${reactId}-tab-hash`}
            view="hash"
            selected={view === "hash"}
            compact
          >
            <HashReadout
              id={`${reactId}-hash-current`}
              value={currentHash}
              before={originalHash}
              highlight={!matches && ready}
              label="Copy SHA-256 hash"
              singleLine
            />
            {charsChanged > 0 ? (
              <p className="flex items-center gap-2 rounded-lg bg-destructive/10 px-2 py-1.5 caption font-semibold text-destructive">
                <ZapIcon className="size-icon-sm shrink-0" aria-hidden />
                {charsChanged} of 64 chars changed (≈ {charPercent}%)
              </p>
            ) : null}
            <p className="caption text-pretty text-foreground">
              <HashResult ready={ready} matches={matches} flipped={flipped} percent={percent} />
            </p>
          </OutputPanel>

          <OutputPanel
            id={`${reactId}-panel-details`}
            labelledBy={`${reactId}-tab-details`}
            view="details"
            selected={view === "details"}
            tabIndex={view === "details" ? 0 : undefined}
            compact
          >
            <div className="grid grid-cols-1 gap-1.5 @[26rem]/lab:grid-cols-2">
              <BitsMeter
                className="min-w-0"
                flipped={flipped}
                percent={ready ? percent : 0}
                ready={ready}
              />
              <div className="flex min-w-0 flex-col justify-center rounded-xl border border-border bg-background px-3 py-2">
                <p className="caption text-muted-foreground">Hex characters changed</p>
                <p className="text-body font-semibold text-foreground">
                  {charsChanged} / 64
                  {ready && !matches ? (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      (≈ {charPercent}%)
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <p className="caption text-muted-foreground">Original</p>
              <p className="text-chrome break-words text-foreground">{ORIGINAL}</p>
              <p className="caption text-muted-foreground">Current</p>
              <p className="text-chrome break-words text-foreground">
                {text ? (
                  text !== ORIGINAL ? <MarkedEdit before={ORIGINAL} after={text} /> : text
                ) : (
                  <span className="text-muted-foreground">Empty message</span>
                )}
              </p>
            </div>
          </OutputPanel>
        </div>
      </Stage>

      <section className="hash-lab-facts" aria-labelledby={factsId}>
        <h3 id={factsId} className="sr-only">
          Hash properties
        </h3>
        <details className="rounded-xl border border-border bg-background">
          <summary className="px-3 py-2 text-chrome font-semibold text-foreground">
            <InfoIcon className="size-icon-sm shrink-0 text-brand-text" aria-hidden />
            <span className="text-balance">Hash properties</span>
          </summary>
          <div className="flex flex-col gap-1.5 border-t border-border px-2 py-2">
            {FACTS.map((fact) => (
              <details
                key={fact.title}
                className={cn(
                  "rounded-lg border bg-background",
                  "key" in fact && fact.key === "avalanche" && flipped > 0
                    ? "border-brand bg-brand/5"
                    : "border-border",
                )}
              >
                <summary className="px-2.5 py-1.5 text-chrome font-semibold text-foreground">
                  <fact.icon className="size-icon-sm shrink-0 text-brand-text" aria-hidden />
                  <span className="text-balance">{fact.title}</span>
                </summary>
                <p className="px-2.5 pb-2 caption text-pretty text-muted-foreground">{fact.text}</p>
              </details>
            ))}
          </div>
        </details>
      </section>
    </div>
  );
}
