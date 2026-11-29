import { cn } from "@/lib/utils";

const PARTIES = [
  { letter: "H", name: "Häagen-Dazs", role: "Packs the gelato crate" },
  { letter: "F", name: "FedEx", role: "Drives the freezer van" },
  { letter: "M", name: "Marriott", role: "Receives at the hotel" },
] as const;

export function SharedShipmentParties({
  alt = "Häagen-Dazs, FedEx, and Marriott each hold an independent copy of the custody log for the pistachio gelato crate.",
}: {
  alt?: string;
}) {
  return (
    <figure aria-label={alt} className="@container/shipment">
      <p className="mb-2 text-center caption font-medium text-muted-foreground">
        One gelato crate — three independent copies
      </p>

      {/* Narrow: vertical spine — one shared line tying three copies together */}
      <ul className="relative mx-auto flex max-w-sm flex-col @[32rem]/shipment:hidden">
        <span
          aria-hidden
          className="absolute top-4 bottom-4 left-[1.375rem] w-px border-l border-dashed border-brand/55"
        />
        {PARTIES.map((party, index) => {
          const last = index === PARTIES.length - 1;
          return (
            <li
              key={party.letter}
              className={cn("relative flex gap-3", !last && "pb-3")}
            >
              <span
                aria-hidden
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 border-brand/40 bg-card text-sm font-semibold text-brand-text shadow-[0_0_0_4px_var(--panel)]"
              >
                {party.letter}
              </span>
              <article className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-balance text-foreground">
                    {party.name}
                  </h3>
                  <p className="caption text-pretty text-muted-foreground">
                    {party.role}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-brand/10 px-2 py-0.5 caption font-medium text-brand-text">
                  Own copy
                </span>
              </article>
            </li>
          );
        })}
      </ul>

      {/* Wide: horizontal parties with dashed connectors */}
      <ul className="hidden @[32rem]/shipment:flex @[32rem]/shipment:items-stretch @[32rem]/shipment:gap-0">
        {PARTIES.map((party, index) => {
          const last = index === PARTIES.length - 1;
          return (
            <li
              key={party.letter}
              className={cn(
                "flex min-w-0",
                !last && "flex-1 items-center",
                last && "min-w-0 flex-1",
              )}
            >
              <article className="flex min-w-0 flex-1 flex-col items-center gap-2 rounded-lg border border-border bg-card px-3 py-4 text-center">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface text-sm font-semibold text-brand-text"
                >
                  {party.letter}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-balance text-foreground">
                    {party.name}
                  </h3>
                  <p className="caption text-pretty text-muted-foreground">
                    {party.role}
                  </p>
                </div>
                <span className="shrink-0 rounded-md border border-border bg-surface px-2 py-0.5 caption font-medium text-brand-text">
                  Own copy
                </span>
              </article>
              {!last ? (
                <span
                  aria-hidden
                  className="mx-1 w-4 shrink-0 border-t border-dashed border-brand/45"
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
