"use client";

import { useState } from "react";
import {
  BookOpenIcon,
  BoxIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  LandmarkIcon,
  LockIcon,
  ShieldIcon,
  UserRoundXIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import {
  NAV_BUTTON_BRAND,
  NAV_BUTTON_CLASS,
  NAV_BUTTON_MUTED,
} from "@/components/explore-transaction/constants";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { DiagramFrame } from "./shell";

const ROWS: { id: "join" | "read" | "validate" | "control"; label: string; icon: LucideIcon }[] =
  [
    { id: "join", label: "Participation", icon: UsersIcon },
    { id: "read", label: "Read data", icon: EyeIcon },
    { id: "validate", label: "Validate updates", icon: BoxIcon },
    { id: "control", label: "Control", icon: ShieldIcon },
  ];

const TYPES = [
  {
    id: "public",
    label: "Public",
    title: "Public blockchain",
    note: "Open network. Bitcoin is one: anyone can read the history and run a node.",
    cells: {
      join: "anyone",
      read: "anyone",
      validate: "anyone (according to the rules)",
      control: "no single operator",
    },
  },
  {
    id: "private",
    label: "Private",
    title: "Private blockchain",
    note: "Only invited people may join. The four friends’ shared notebooks are this case.",
    cells: {
      join: "invited members",
      read: "members only",
      validate: "authorized nodes",
      control: "the invited members",
    },
  },
  {
    id: "consortium",
    label: "Consortium",
    title: "Consortium blockchain",
    note: "A known group of organizations shares the ledger. Partior is one: member banks settle cross-border payments together.",
    cells: {
      join: "member organizations",
      read: "members (and sometimes their customers)",
      validate: "nodes run by member organizations",
      control: "shared by the member organizations",
    },
  },
] as const;

const SCENE_CLASS = "relative h-48 w-full overflow-clip";

export function NetworkTypes() {
  const [active, setActive] = useState(0);
  const last = TYPES.length - 1;

  return (
    <DiagramFrame label="Public, private, and consortium blockchains" className="@container/types">
      <div className="flex flex-col gap-4 @[60rem]/types:hidden">
        <div className="grid">
          {TYPES.map((type, index) => (
            <div
              key={type.id}
              className={cn("col-start-1 row-start-1", index !== active && "invisible")}
              aria-hidden={index !== active}
            >
              <TypeCard item={type} sceneClassName={SCENE_CLASS} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-around">
          <button
            type="button"
            aria-label="Previous network type"
            className={cn(NAV_BUTTON_CLASS, NAV_BUTTON_MUTED)}
            disabled={active === 0}
            onClick={() => setActive((index) => Math.max(0, index - 1))}
          >
            <ChevronLeftIcon aria-hidden className="size-icon-lg" />
          </button>
          <p className="text-body text-muted-foreground">
            {active + 1} of {TYPES.length}
          </p>
          <button
            type="button"
            aria-label="Next network type"
            className={cn(
              NAV_BUTTON_CLASS,
              active === last ? NAV_BUTTON_MUTED : NAV_BUTTON_BRAND,
            )}
            disabled={active === last}
            onClick={() => setActive((index) => Math.min(last, index + 1))}
          >
            <ChevronRightIcon aria-hidden className="size-icon-lg" />
          </button>
        </div>
      </div>
      <div className="hidden items-stretch gap-3 @[60rem]/types:grid @[60rem]/types:grid-cols-3">
        {TYPES.map((type) => (
          <TypeCard key={type.id} item={type} sceneClassName={SCENE_CLASS} />
        ))}
      </div>
    </DiagramFrame>
  );
}

function TypeCard({
  item,
  sceneClassName,
}: {
  item: (typeof TYPES)[number];
  sceneClassName: string;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-background p-4">
      <Badge shape="pill" variant="accent" className="w-fit font-semibold">
        {item.label}
      </Badge>
      <div className="flex flex-col gap-1">
        <h3 className="text-body font-semibold text-foreground">{item.title}</h3>
        <p className="caption text-muted-foreground">{item.note}</p>
      </div>
      <div className={sceneClassName} aria-hidden>
        <Scene id={item.id} />
      </div>
      <ul className="mt-auto flex flex-col">
        {ROWS.map((row) => (
          <li
            key={row.id}
            className="flex items-start gap-2 border-t border-border py-2.5 text-chrome"
          >
            <row.icon className="mt-0.5 size-icon-sm shrink-0 text-brand-text" aria-hidden />
            <p className="min-w-0">
              <span className="font-semibold text-foreground">{row.label}: </span>
              <span className="text-muted-foreground">{item.cells[row.id]}</span>
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Scene({ id }: { id: (typeof TYPES)[number]["id"] }) {
  return (
    <div className="relative h-full">
      {id === "public" ? <PublicScene /> : null}
      {id === "private" ? <PrivateScene /> : null}
      {id === "consortium" ? <ConsortiumScene /> : null}
    </div>
  );
}

function Face({ name, size = "size-10" }: { name: string; size?: string }) {
  return (
    <PersonAvatar
      name={name}
      variant={faceFor(name)}
      mood="neutral"
      namePlacement="overlay"
      className="[&_span]:sr-only"
      faceClassName={size}
    />
  );
}

function PublicScene() {
  return (
    <>
      <svg
        className="pointer-events-none absolute top-6 left-1/2 h-[calc(100%-3rem)] w-[calc(100%-3rem)] -translate-x-1/2 text-brand/40"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
      >
        <circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeDasharray="3 3" />
      </svg>
      <div className="relative grid h-full grid-cols-3 grid-rows-3 place-items-center">
        <span />
        <Face name="Emma" />
        <span />
        <Face name="Alice" />
        <Cube />
        <Face name="Bob" />
        <span />
        <Face name="Alex" />
        <span />
      </div>
    </>
  );
}

function PrivateScene() {
  return (
    <div className="flex h-full flex-col items-center justify-between gap-2 py-1">
      <div className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-brand/35 bg-surface p-2">
        {(["Alice", "Bob", "Emma", "Alex"] as const).map((name) => (
          <MemberWithNotebook key={name} name={name} />
        ))}
      </div>
      <div className="flex w-full items-center gap-2 rounded-lg border border-dashed border-border bg-background px-2 py-1.5">
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UserRoundXIcon className="size-4" aria-hidden />
          <span className="absolute -top-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-brand text-brand-foreground">
            <LockIcon className="size-2" aria-hidden />
          </span>
        </span>
        <p className="min-w-0 caption leading-snug text-muted-foreground">
          <span className="font-semibold text-foreground">Outsider</span>
          <span className="block">No invite — cannot join</span>
        </p>
      </div>
    </div>
  );
}

function ConsortiumScene() {
  return (
    <div className="relative flex h-full flex-col items-stretch justify-between gap-1.5 py-0.5">
      <div className="grid grid-cols-3 gap-1.5">
        {CONSORTIUM_BANKS.map((bank) => (
          <BankChip key={bank.id} label={bank.label} />
        ))}
      </div>
      <svg
        className="pointer-events-none h-3 w-full shrink-0 text-brand/45"
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M20 0v4h80V0M60 4v8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div className="flex flex-col gap-1 rounded-xl border border-brand/40 bg-surface p-2">
        <div className="flex items-center gap-1.5">
          <span className="flex size-5 items-center justify-center rounded-md bg-brand text-brand-foreground">
            <BookOpenIcon className="size-3" aria-hidden />
          </span>
          <p className="caption font-semibold text-foreground">Shared settlements</p>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-2 py-1 caption">
          <span className="truncate text-muted-foreground">Atlas → Meridian</span>
          <span className="shrink-0 font-semibold text-foreground">$12k</span>
        </div>
      </div>
    </div>
  );
}

const CONSORTIUM_BANKS = [
  { id: "atlas", label: "Atlas" },
  { id: "meridian", label: "Meridian" },
  { id: "summit", label: "Summit" },
] as const;

function MemberWithNotebook({ name }: { name: string }) {
  return (
    <div className="flex min-w-0 items-center gap-1 rounded-lg border border-border bg-background px-1.5 py-1">
      <Face name={name} size="size-7" />
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand-text">
        <BookOpenIcon className="size-3" aria-hidden />
      </span>
      <span className="min-w-0 truncate caption font-medium text-foreground">{name}</span>
    </div>
  );
}

function BankChip({ label }: { label: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-0.5 rounded-lg border border-border bg-background px-1 py-1">
      <span className="flex size-7 items-center justify-center rounded-full bg-brand/10 text-brand-text">
        <LandmarkIcon className="size-3.5" aria-hidden />
      </span>
      <span className="max-w-full truncate caption font-medium text-foreground">{label}</span>
    </div>
  );
}

function Cube({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-11 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-brand",
        className,
      )}
    >
      <BoxIcon className="size-5" />
    </span>
  );
}
