"use client";

import { useState } from "react";
import { ArrowRightIcon, RefreshCwIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { LifecycleScene } from "./scene";
import type { CreateTransactionContent } from "./types";

export function CreateTransactionBlock({
  block,
}: {
  block: CreateTransactionContent;
}) {
  const reducedMotion = useReducedMotion() === true;
  const last = block.steps.length - 1;
  const [step, setStep] = useState(0);
  const current = block.steps[step] ?? block.steps[0];
  const finished = step >= last;

  function next() {
    if (finished) {
      setStep(0);
      return;
    }
    setStep((index) => Math.min(index + 1, last));
  }

  return (
    <figure
      className="w-full min-w-0 text-foreground"
      aria-label="Shipment custody transfer from creation through an accepted block"
    >
      <p role="status" aria-live="polite" className="sr-only">
        {reducedMotion
          ? "Animation is off, so this shows the finished result."
          : `Stage ${step + 1} of ${block.steps.length}: ${current?.title ?? ""}`}
      </p>

      {reducedMotion ? (
        <div className="flex flex-col gap-3">
          {block.steps.map((item, index) => (
            <section key={item.title} className="diagram-stack gap-3">
              <div>
                <p className="caption font-medium tracking-wide text-brand-text uppercase">
                  Stage {index + 1} of {block.steps.length}
                </p>
                <h3 className="mt-1 text-body font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-body text-muted-foreground">{item.text}</p>
              </div>
              <LifecycleScene block={block} step={index} reducedMotion />
            </section>
          ))}
        </div>
      ) : (
        <div className="@container/create diagram-stack gap-2.5 sm:gap-4">
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={block.steps.length}
            aria-valuenow={step + 1}
            aria-valuetext={current?.title}
          >
            <ol className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              {block.steps.map((item, index) => {
                const selected = index === step;
                const reached = index <= step;
                return (
                  <li key={item.short} className="min-w-0">
                    <button
                      type="button"
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full border caption font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        "sm:h-auto sm:min-h-10 sm:w-auto sm:gap-2 sm:px-3 sm:py-1",
                        selected
                          ? "border-brand text-foreground"
                          : "border-muted-foreground/40 text-muted-foreground hover:text-foreground",
                        reached && !selected && "border-brand/50",
                      )}
                      aria-label={`Stage ${index + 1}: ${item.short}`}
                      aria-current={selected ? "step" : undefined}
                      title={item.short}
                      onClick={() => setStep(index)}
                    >
                      <span
                        className={cn(
                          "hidden size-1.5 shrink-0 rounded-full sm:block",
                          reached ? "bg-brand" : "bg-muted-foreground/40",
                        )}
                        aria-hidden
                      />
                      <span className="tabular-nums sm:hidden" aria-hidden>
                        {index + 1}
                      </span>
                      <span className="hidden sm:inline">{item.short}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div>
            <p className="caption font-medium tracking-wide text-brand-text uppercase">
              Stage {step + 1} of {block.steps.length}
            </p>
            <h3 className="mt-0.5 text-body font-semibold text-foreground sm:mt-1">
              {current?.title}
            </h3>
            <p className="mt-0.5 text-sm leading-snug text-muted-foreground sm:mt-1 sm:text-body sm:leading-[inherit]">
              {current?.text}
            </p>
          </div>

          {current ? (
            <LifecycleScene
              block={block}
              step={step}
              reducedMotion={false}
            />
          ) : null}

          <Button
            type="button"
            variant="cta"
            size="sm"
            className="h-10 w-full"
            icon={finished ? RefreshCwIcon : undefined}
            onClick={next}
          >
            {finished ? "Start over" : "Next step"}
            {finished ? null : <ArrowRightIcon data-icon="inline-end" />}
          </Button>
        </div>
      )}
    </figure>
  );
}
