"use client";

import { useState } from "react";
import {
  BoxIcon,
  Building2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  FactoryIcon,
  LandmarkIcon,
  LockIcon,
  ShieldIcon,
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
    note: "A known group of organizations shares the ledger. Partior is one: several banks settle payments together.",
    cells: {
      join: "member organizations",
      read: "members (and sometimes their customers)",
      validate: "nodes run by member organizations",
      control: "shared by the member organizations",
    },
  },
] as const;

export function NetworkTypes() {
  const [active, setActive] = useState(0);
  const item = TYPES[active] ?? TYPES[0];
  const last = TYPES.length - 1;

  return (
    <DiagramFrame label="Public, private, and consortium blockchains">
      <div className="flex flex-col gap-4 lg:hidden">
        <TypeCard
          item={item}
          sceneClassName="relative mx-auto aspect-square w-full max-w-md overflow-hidden"
        />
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
      <div className="hidden items-stretch gap-3 lg:grid lg:grid-cols-3">
        {TYPES.map((type) => (
          <TypeCard
            key={type.id}
            item={type}
            sceneClassName="relative h-44 overflow-hidden"
          />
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
      <svg className="pointer-events-none absolute inset-6 text-brand/40" viewBox="0 0 100 100">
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
    <div className="flex h-full flex-col items-center justify-between py-1">
      <div className="relative flex h-14 w-full items-end justify-center">
        <svg className="h-14 text-brand/30" viewBox="0 0 140 56" aria-hidden>
          <path d="M8 56V24h22v32M38 56V12h36v44M82 56V28h28v28" fill="currentColor" />
          <path d="M50 12V2h12v10" className="text-brand" fill="currentColor" />
        </svg>
        <span className="absolute top-0 right-6 flex size-6 items-center justify-center rounded-md bg-brand text-brand-foreground">
          <LockIcon className="size-3" />
        </span>
      </div>
      <Face name="Bob" size="size-11" />
      <div className="flex w-full justify-around rounded-lg border border-brand/30 bg-surface px-2 py-1.5">
        <Face name="Alice" size="size-8" />
        <Face name="Emma" size="size-8" />
        <Face name="Alex" size="size-8" />
      </div>
    </div>
  );
}

function ConsortiumScene() {
  return (
    <div className="relative flex h-full flex-col items-center justify-between py-1">
      <svg className="pointer-events-none absolute inset-4 text-brand/40" viewBox="0 0 100 100">
        <circle cx="50" cy="54" r="40" fill="none" stroke="currentColor" strokeDasharray="3 3" />
      </svg>
      <OrgMark icon={LandmarkIcon} />
      <Cube />
      <div className="flex w-full justify-between px-2">
        <OrgMark icon={Building2Icon} />
        <OrgMark icon={FactoryIcon} />
      </div>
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

function OrgMark({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="relative flex size-11 items-center justify-center rounded-full bg-brand/10 text-brand-text">
      <Icon className="size-5" />
    </span>
  );
}
