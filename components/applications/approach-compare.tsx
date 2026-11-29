"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";

const ROWS = [
  {
    criterion: "Who controls the system",
    database: "One organization operates it and decides which updates count.",
    ledger: "The participants share membership and the acceptance rule.",
  },
  {
    criterion: "A trusted operator",
    database: "The staff already trust their own organization to keep the record.",
    ledger: "The writers are unwilling to leave that trust with one organization.",
  },
  {
    criterion: "How an update lands",
    database: "A person enters it, the application checks it, and the database saves it.",
    ledger: "A participant proposes it, others verify it, and the rule accepts it.",
  },
  {
    criterion: "Speed",
    database: "High throughput and low latency are ordinary for one operator’s store.",
    ledger: "Each accepted update waits on the network’s copies and its rule.",
  },
  {
    criterion: "Cost of running it",
    database: "One system, one operator, and the coordination that organization already has.",
    ledger: "Copies, a membership list, and ongoing agreement among the participants.",
  },
] as const;

export function ApproachCompare() {
  const reduced = useReducedMotion() === true;
  const captionId = useId();

  return (
    <DiagramFrame
      label="A conventional database compared with a shared ledger"
      className="@container/compare"
    >
      {/* Mobile: criterion cards with Database | Shared ledger side by side */}
      <div className="flex flex-col gap-2 @[42rem]/compare:hidden">
        {ROWS.map((row, index) => (
          <motion.article
            key={row.criterion}
            className="overflow-hidden rounded-lg border border-border"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: reduced ? 0.12 : 0.28,
              delay: reduced ? 0 : index * 0.04,
            }}
          >
            <h3 className="border-b border-border bg-surface px-3 py-2 text-sm font-semibold text-balance text-foreground">
              {row.criterion}
            </h3>
            <div className="grid grid-cols-2 divide-x divide-border">
              <p className="flex min-w-0 flex-col gap-1 px-2.5 py-2.5 text-chrome leading-snug text-pretty text-muted-foreground">
                <span className="caption font-semibold text-foreground">
                  Database
                </span>
                {row.database}
              </p>
              <p className="flex min-w-0 flex-col gap-1 bg-accent/40 px-2.5 py-2.5 text-chrome leading-snug text-pretty text-muted-foreground">
                <span className="caption font-semibold text-brand-text">
                  Shared ledger
                </span>
                {row.ledger}
              </p>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Desktop: semantic comparison table */}
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="hidden min-w-0 overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @[42rem]/compare:block"
      >
        <table className="w-full border-collapse text-left text-body text-muted-foreground">
          <caption id={captionId} className="sr-only">
            Conventional database compared with a shared ledger across control,
            trust, how updates land, speed, and cost
          </caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="px-3 py-2.5">
                <span className="sr-only">Criterion</span>
              </th>
              <th
                scope="col"
                className="px-3 py-2.5 caption font-medium text-muted-foreground"
              >
                Database
              </th>
              <th
                scope="col"
                className="px-3 py-2.5 caption font-medium text-brand-text"
              >
                Shared ledger
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.criterion} className="border-t border-border">
                <th
                  scope="row"
                  className="w-[min(11rem,28%)] px-3 py-3 align-top text-sm font-semibold text-balance text-foreground"
                >
                  {row.criterion}
                </th>
                <td className="min-w-0 px-3 py-3 align-top text-pretty">
                  {row.database}
                </td>
                <td className="min-w-0 px-3 py-3 align-top text-pretty">
                  {row.ledger}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DiagramFrame>
  );
}
