"use client";

import {
  ArrowLeftRightIcon,
  BlocksIcon,
  CpuIcon,
  FileCodeIcon,
  PackageCheckIcon,
  ScaleIcon,
  SendIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useReducedMotion } from "motion/react";

import { StableHeight } from "@/components/fundamentals/shell";
import { cn } from "@/lib/utils";

import {
  FLOW_BANDS,
  FLOW_STEPS,
  flowFill,
  flowNodeState,
  flowStatus,
  type FlowBand,
  type FlowNodeState,
  type FlowStepId,
} from "./flow-model";
import { ScPanel } from "./shell";

const FLOW_DETAIL_CLASS =
  "text-sm leading-snug text-pretty text-muted-foreground sm:text-body sm:leading-[inherit]";

const FLOW_DETAIL_SAMPLES = FLOW_STEPS.map((item) => {
  const band = FLOW_BANDS.find((entry) => entry.id === item.band)?.label;
  return (
    <p key={item.id} className={FLOW_DETAIL_CLASS}>
      <span className="caption font-medium tracking-wide uppercase @[42rem]/flow:hidden">
        {band}.{" "}
      </span>
      {item.detail}
    </p>
  );
});

const ICONS: Record<FlowStepId, LucideIcon> = {
  create: ArrowLeftRightIcon,
  submit: SendIcon,
  invoke: FileCodeIcon,
  evaluate: ScaleIcon,
  record: PackageCheckIcon,
};

const BAND_ICONS: Record<FlowBand, LucideIcon> = {
  submission: WalletIcon,
  execution: CpuIcon,
  inclusion: BlocksIcon,
};

const NODE: Record<FlowNodeState, string> = {
  upcoming: "border-muted-foreground/40 text-muted-foreground",
  reached: "border-brand/50 text-foreground",
  current:
    "border-brand text-foreground ring-2 ring-brand/60 ring-offset-2 ring-offset-panel",
};

function FlowTrack({ fill }: { fill: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-5 right-[10%] left-[10%] hidden h-px @[42rem]/flow:block"
    >
      <span className="absolute inset-0 bg-border" />
      <span
        className="absolute inset-0 origin-left bg-brand"
        style={{ transform: `scaleX(${fill})` }}
      />
    </span>
  );
}

export function SmartContractFlow() {
  const reduced = useReducedMotion() === true;
  const last = FLOW_STEPS.length - 1;
  const [step, setStep] = useState(0);
  const fill = flowFill(step, reduced);
  const active = FLOW_STEPS[reduced ? last : step] ?? FLOW_STEPS[0];
  const detail = reduced
    ? "Submission, execution, and inclusion stay separate."
    : active.detail;

  return (
    <figure
      aria-label="How a swap goes from a signed transaction to a recorded outcome"
      className="@container/flow"
    >
      <ScPanel>
        <div className="hidden grid-cols-5 gap-2 @[42rem]/flow:grid">
          {FLOW_BANDS.map((band) => {
            const activeBand = !reduced && active.band === band.id;
            const BandIcon = BAND_ICONS[band.id];
            return (
              <p
                key={band.id}
                className={cn(
                  "flex items-center justify-center gap-1.5 caption font-medium tracking-wide uppercase",
                  band.span === 2 ? "col-span-2" : "col-span-1",
                  activeBand || reduced ? "text-brand-text" : "text-muted-foreground",
                )}
              >
                <BandIcon className="size-icon-sm" aria-hidden />
                {band.label}
              </p>
            );
          })}
        </div>

        <div className="relative">
          <FlowTrack fill={fill} />
          <ol className="relative flex flex-col gap-0.5 @[42rem]/flow:grid @[42rem]/flow:grid-cols-5 @[42rem]/flow:gap-3">
            <span
              aria-hidden
              className="absolute top-4 bottom-4 left-[1.125rem] w-px bg-border @[42rem]/flow:hidden"
            />
            <span
              aria-hidden
              className="absolute top-4 bottom-4 left-[1.125rem] w-px origin-top bg-brand @[42rem]/flow:hidden"
              style={{ transform: `scaleY(${fill})` }}
            />
            {FLOW_STEPS.map((item, index) => {
              const tone = flowNodeState(index, step, reduced);
              const Icon = ICONS[item.id];
              const current = tone === "current";
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    aria-current={current && !reduced ? "step" : undefined}
                    onClick={() => setStep(index)}
                    className="flex min-h-11 w-full items-center gap-3 rounded-lg py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @[42rem]/flow:min-h-0 @[42rem]/flow:flex-col @[42rem]/flow:items-center @[42rem]/flow:pt-0 @[42rem]/flow:text-center"
                  >
                    <span
                      className={cn(
                        "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border bg-panel",
                        NODE[tone],
                      )}
                    >
                      <Icon className="size-icon" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="min-w-0 @[42rem]/flow:pt-2">
                      <span className="block text-body font-medium text-foreground">
                        {item.label}
                      </span>
                      {reduced ? (
                        <span className="mt-0.5 block caption text-pretty text-muted-foreground">
                          {item.detail}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {reduced ? null : (
          <StableHeight samples={FLOW_DETAIL_SAMPLES}>
            <p className={FLOW_DETAIL_CLASS}>
              <span className="caption font-medium tracking-wide text-brand-text uppercase @[42rem]/flow:hidden">
                {FLOW_BANDS.find((entry) => entry.id === active.band)?.label}.{" "}
              </span>
              {detail}
            </p>
          </StableHeight>
        )}
      </ScPanel>
      <p role="status" aria-live="polite" className="sr-only">
        {flowStatus(step, reduced)}
      </p>
    </figure>
  );
}
