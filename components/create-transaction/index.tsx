"use client";

import { useState } from "react";
import { ArrowRightIcon, RefreshCwIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { StableHeight } from "@/components/fundamentals/shell";
import { Button } from "@/components/ui/button";

import { LifecycleScene } from "./scene";
import type { CreateTransactionContent } from "./types";

function StageCopy({
  index,
  total,
  title,
  text,
}: {
  index: number;
  total: number;
  title: string;
  text: string;
}) {
  return (
    <div>
      <p className="caption font-medium tracking-wide text-brand-text uppercase">
        Stage {index + 1} of {total}
      </p>
      <h3 className="mt-0.5 text-body font-semibold text-foreground sm:mt-1">
        {title}
      </h3>
      <p className="mt-0.5 text-sm leading-snug text-muted-foreground sm:mt-1 sm:text-body sm:leading-[inherit]">
        {text}
      </p>
    </div>
  );
}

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
      aria-label="Alice pays Bob $22 from creation through an accepted block"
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
          <StableHeight
            samples={block.steps.map((item, index) => (
              <StageCopy
                key={item.title}
                index={index}
                total={block.steps.length}
                title={item.title}
                text={item.text}
              />
            ))}
          >
            <StageCopy
              index={step}
              total={block.steps.length}
              title={current?.title ?? ""}
              text={current?.text ?? ""}
            />
          </StableHeight>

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
