import type { ReactNode } from "react";
import {
  ArchiveIcon,
  Building2Icon,
  FlaskConicalIcon,
  KeyRoundIcon,
  ShipIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { DiagramFrame } from "@/components/fundamentals/shell";
import { cn } from "@/lib/utils";

const STROKE = 1.5;

const ORGS: { name: string; icon: LucideIcon }[] = [
  { name: "Harbor", icon: ShipIcon },
  { name: "Lab", icon: FlaskConicalIcon },
  { name: "Archive", icon: ArchiveIcon },
];

export function GovernanceSplit() {
  return (
    <DiagramFrame
      label="Harbor, Lab, and Archive share the rules. One warehouse operator decides membership and upgrades."
      className="@container/gov"
    >
      <div className="grid gap-2 sm:gap-3 @[40rem]/gov:grid-cols-2">
        <Panel title="Three share the rules" tone="shared">
          <ConsortiumScene />
        </Panel>
        <Panel title="One operator decides" tone="single">
          <OperatorScene />
        </Panel>
      </div>
    </DiagramFrame>
  );
}

function Panel({
  title,
  tone,
  children,
}: {
  title: string;
  tone: "shared" | "single";
  children: ReactNode;
}) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-md border bg-background p-2.5 sm:gap-4 sm:p-5",
        tone === "shared" ? "border-border" : "border-brand/45",
      )}
    >
      <h3 className="text-chrome font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <div className="min-h-36 flex-1 sm:min-h-44">{children}</div>
    </article>
  );
}

function ConsortiumScene() {
  return (
    <div className="relative flex h-full min-h-36 flex-col justify-between gap-2.5 sm:min-h-44 sm:gap-4">
      <ul className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {ORGS.map((org) => (
          <li key={org.name}>
            <OrgMark name={org.name} icon={org.icon} />
          </li>
        ))}
      </ul>

      <svg
        className="pointer-events-none mx-auto h-6 w-full max-w-xs text-brand sm:h-8"
        viewBox="0 0 240 32"
        fill="none"
        aria-hidden
      >
        <path
          d="M40 2v10h160V2M120 12v18"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinejoin="miter"
        />
      </svg>

      <div className="mx-auto flex w-full max-w-xs items-center gap-2 rounded-md border border-brand/50 bg-surface px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-brand/40 bg-brand/10 text-brand-text sm:size-8">
          <UsersIcon className="size-3.5 sm:size-4" strokeWidth={STROKE} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="caption font-semibold text-foreground">Shared rules</p>
          <p className="caption text-muted-foreground">Membership and upgrades</p>
        </div>
      </div>
    </div>
  );
}

function OperatorScene() {
  return (
    <div className="flex h-full min-h-36 flex-col items-center justify-center gap-2 sm:min-h-44 sm:gap-3">
      <div className="relative w-full max-w-xs">
        <div className="overflow-hidden rounded-md border border-brand bg-surface">
          <div className="flex items-center gap-2 border-b border-brand/35 bg-brand/10 px-2.5 py-1.5 sm:px-3 sm:py-2">
            <Building2Icon
              className="size-3.5 text-brand-text sm:size-4"
              strokeWidth={STROKE}
              aria-hidden
            />
            <p className="caption font-semibold text-foreground">Warehouse</p>
          </div>
          <div className="grid gap-px bg-border">
            <RuleRow label="Who may join" value="Operator decides" />
            <RuleRow label="Who may validate" value="Operator decides" />
            <RuleRow label="Protocol upgrades" value="Operator ships" />
          </div>
        </div>
        <span
          className="absolute -top-1.5 -right-1.5 flex size-7 items-center justify-center rounded-sm border border-brand bg-brand text-brand-foreground sm:-top-2 sm:-right-2 sm:size-8"
          aria-hidden
        >
          <KeyRoundIcon className="size-3 sm:size-3.5" strokeWidth={STROKE} />
        </span>
      </div>
      <p className="caption text-center text-muted-foreground">
        Membership and upgrades
      </p>
    </div>
  );
}

function OrgMark({ name, icon: Icon }: { name: string; icon: LucideIcon }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-md border border-border bg-surface px-1 py-2 sm:gap-1.5 sm:px-1.5 sm:py-2.5">
      <span className="flex size-8 items-center justify-center rounded-sm border border-border bg-background text-brand-text sm:size-9">
        <Icon className="size-3.5 sm:size-4" strokeWidth={STROKE} aria-hidden />
      </span>
      <span className="caption font-medium text-foreground">{name}</span>
    </div>
  );
}

function RuleRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 bg-background px-2.5 py-1.5 sm:gap-3 sm:px-3 sm:py-2">
      <span className="caption text-muted-foreground">{label}</span>
      <span className="caption font-medium text-foreground">{value}</span>
    </div>
  );
}
