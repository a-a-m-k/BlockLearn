"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleAlertIcon, CircleCheckIcon, MinusIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  ARCHITECTURES,
  SCENARIOS,
  assessChoice,
  type ArchitectureId,
  type Fit,
  type ScenarioId,
} from "./choice-model";
import { RadioOption } from "./radio-option";

const FACTS = [
  ["Who’s in charge", "control"],
  ["Where copies live", "storage"],
  ["Who proposes changes", "propose"],
  ["Who checks the homework", "verify"],
  ["When a line becomes official", "authority"],
  ["The trade-off", "tradeoff"],
] as const;

const FIT_ICON = {
  fits: CircleCheckIcon,
  caveat: CircleAlertIcon,
  extra: MinusIcon,
} as const satisfies Record<Fit, typeof CircleCheckIcon>;

export function ArchitectureChoice() {
  const situationName = useId();
  const architectureName = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion() === true;
  const [scenario, setScenario] = useState<ScenarioId>("logistics");
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [picks, setPicks] = useState<Partial<Record<ScenarioId, ArchitectureId>>>({});
  const situation = SCENARIOS[scenario];
  const choice = picks[scenario];
  const assessment = choice ? assessChoice(scenario, choice) : null;
  const FitIcon = assessment ? FIT_ICON[assessment.fit] : null;

  function choose(next: ArchitectureId) {
    setPicks((current) => ({ ...current, [scenario]: next }));
  }

  function openWarehouse() {
    setInventoryOpen(true);
    setScenario("inventory");
  }

  useEffect(() => {
    if (!inventoryOpen) return;
    headingRef.current?.focus();
  }, [inventoryOpen]);

  return (
    <DiagramFrame
      label="Pick the right setup for each job"
      className="@container/choice"
    >
      {inventoryOpen ? (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3 text-chrome font-medium text-foreground">
            Switch between the two jobs
          </legend>
          <div className="grid gap-2 @[40rem]/choice:grid-cols-2">
            {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
              <RadioOption
                key={id}
                name={situationName}
                value={id}
                checked={id === scenario}
                onSelect={() => setScenario(id)}
                title={SCENARIOS[id].title}
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-col gap-1">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {situation.title}
        </h3>
        <p className="text-pretty">{situation.brief}</p>
      </div>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-chrome font-medium text-foreground sm:mb-3">
          Which setup fits best?
        </legend>
        <div className="grid gap-1.5 sm:gap-2 @[48rem]/choice:grid-cols-3">
          {ARCHITECTURES.map((item) => (
            <RadioOption
              key={item.id}
              name={`${architectureName}-${scenario}`}
              value={item.id}
              checked={choice === item.id}
              onSelect={() => choose(item.id)}
              title={item.label}
              detail={item.detail}
            />
          ))}
        </div>
      </fieldset>

      <AnimatePresence mode="wait" initial={false}>
        {assessment && FitIcon ? (
          <motion.div
            key={`${scenario}-${choice}`}
            role="status"
            className="flex flex-col gap-3"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: reduced ? 0.12 : 0.28 }}
          >
            <p
              className={cn(
                "flex items-start gap-2 font-medium text-foreground",
                assessment.fit === "fits" && "text-brand-text",
              )}
            >
              <motion.span
                initial={reduced ? false : { scale: 0.5, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5, visualDuration: 0.4 }}
                className="mt-0.5 inline-flex"
              >
                <FitIcon className="size-5 shrink-0" aria-hidden />
              </motion.span>
              <span>
                {assessment.fitLabel}
                <span className="mt-1 block font-normal text-pretty text-muted-foreground">
                  {assessment.summary}
                </span>
              </span>
            </p>
            <dl className="grid gap-3 @[40rem]/choice:grid-cols-2">
              {FACTS.map(([label, key], index) => (
                <motion.div
                  key={key}
                  className="min-w-0 rounded-lg border border-border bg-surface p-3"
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduced ? 0 : 0.04 + index * 0.04,
                    duration: 0.25,
                  }}
                >
                  <dt className="caption font-medium text-brand-text">{label}</dt>
                  <dd className="mt-1 text-pretty text-foreground">{assessment[key]}</dd>
                </motion.div>
              ))}
            </dl>
          </motion.div>
        ) : (
          <motion.p
            key="prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            Pick one of the three setups above to inspect who holds the pen—and what it costs.
          </motion.p>
        )}
      </AnimatePresence>

      {!inventoryOpen && picks.logistics ? (
        <Button type="button" variant="outline" onClick={openWarehouse}>
          Now try Job 2: Häagen-Dazs’s own warehouse
        </Button>
      ) : null}
    </DiagramFrame>
  );
}
