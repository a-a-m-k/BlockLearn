"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

import { DiagramFrame } from "@/components/fundamentals/shell";

const ROWS = [
  {
    criterion: "Who holds the pen",
    database: "One organization runs the server and decides which updates stick.",
    ledger: "Independent members share the guest list and the acceptance rule.",
  },
  {
    criterion: "Do writers trust one boss?",
    database: "Yes—warehouse staff already work for the company keeping the count.",
    ledger: "No—rival organizations refuse to hand one party the master key.",
  },
  {
    criterion: "How a new line lands",
    database: "Scan barcode, app checks format, database saves—done.",
    ledger: "Propose a change, wait for peers to verify, clear consensus.",
  },
  {
    criterion: "How fast it feels",
    database: "Milliseconds per write and thousands of updates per second.",
    ledger: "Noticeably slower—every update waits on copies across organizations.",
  },
  {
    criterion: "What you pay to run it",
    database: "One server setup and normal everyday IT maintenance.",
    ledger: "Extra nodes, governance meetings, and ongoing cross-company coordination.",
  },
] as const;

export function ApproachCompare() {
  const reduced = useReducedMotion() === true;
  const captionId = useId();

  return (
    <DiagramFrame
      label="Plain database vs. shared ledger — side by side"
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
                  Plain database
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
            Plain database compared with a shared ledger across who holds the pen,
            trust, how updates land, speed, and operating cost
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
                Plain database
              </th>
              <th
                scope="col"
                className="px-3 py-2.5 caption font-medium text-brand-text"
              >
                Shared ledger (blockchain)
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
