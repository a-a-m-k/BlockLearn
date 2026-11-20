"use client";

import { useState } from "react";
import { LaptopIcon, ServerIcon } from "lucide-react";

import { faceFor } from "@/components/ledger/characters";
import { PersonAvatar } from "@/components/ledger/person-avatar";
import { Button } from "@/components/ui/button";

import { ChoiceRow, DiagramFrame } from "./shell";

type ArchitectureId = "centralized" | "distributed" | "decentralized";

type Point = { x: number; y: number };

const ARCHITECTURES: {
  id: ArchitectureId;
  label: string;
  summary: string;
}[] = [
  {
    id: "centralized",
    label: "Centralized",
    summary:
      "Clients talk to one authority. That operator stores the official record and decides which updates are accepted. The design is simple, and the authority is a single point of failure and control.",
  },
  {
    id: "distributed",
    label: "Distributed",
    summary:
      "The record is copied across several machines, so one server can fail without erasing it. Those machines can still belong to one operator, who remains the only party allowed to accept updates.",
  },
  {
    id: "decentralized",
    label: "Decentralized",
    summary:
      "Peers keep their own copies and exchange updates directly. No single node is the authority. A change is accepted only when it follows the rules the peers already share.",
  },
];

const PEOPLE: { name: string; at: Point }[] = [
  { name: "Alice", at: { x: 18, y: 50 } },
  { name: "Bob", at: { x: 50, y: 20 } },
  { name: "Emma", at: { x: 82, y: 50 } },
  { name: "Alex", at: { x: 50, y: 80 } },
];

const CENTER: Point = { x: 50, y: 50 };

// Equilateral triangle centered on the diagram, point down.
// Radius 10 keeps the servers clear of each other and of the people.
const SERVERS: { label: string; at: Point }[] = [
  { label: "Server 1", at: { x: 50 - 8.66, y: 45 } },
  { label: "Server 2", at: { x: 50 + 8.66, y: 45 } },
  { label: "Server 3", at: { x: 50, y: 60 } },
];

export function ArchitectureCompare() {
  const [active, setActive] = useState<ArchitectureId>("centralized");
  const current = ARCHITECTURES.find((item) => item.id === active)!;

  return (
    <DiagramFrame
      label="Compare centralized, distributed, and decentralized architectures"
      controls={
        <ChoiceRow label="Architecture">
          {ARCHITECTURES.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={item.id === active ? "default" : "outline"}
              aria-pressed={item.id === active}
              onClick={() => setActive(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </ChoiceRow>
      }
    >
      <div className="relative mx-auto h-80 w-80 sm:h-96 sm:w-96">
        <Links active={active} />
        {PEOPLE.map((person) => (
          <Person key={person.name} name={person.name} at={person.at} />
        ))}
        {active === "centralized" ? (
          <Machine at={CENTER} label="Ledger" icon="laptop" />
        ) : null}
        {active === "distributed"
          ? SERVERS.map((server) => (
              <Machine
                key={server.label}
                at={server.at}
                label={server.label}
                icon="server"
              />
            ))
          : null}
      </div>
      <figcaption className="text-chrome text-muted-foreground">
        <span className="font-medium text-foreground">{current.label}. </span>
        {current.summary}
      </figcaption>
    </DiagramFrame>
  );
}

function linksFor(active: ArchitectureId): [Point, Point][] {
  if (active === "centralized") {
    return PEOPLE.map((person) => [person.at, CENTER]);
  }
  if (active === "distributed") {
    const between: [Point, Point][] = [
      [SERVERS[0]!.at, SERVERS[1]!.at],
      [SERVERS[0]!.at, SERVERS[2]!.at],
      [SERVERS[1]!.at, SERVERS[2]!.at],
    ];
    const [left, right, bottom] = SERVERS;
    const [alice, bob, emma, alex] = PEOPLE;
    const spokes: [Point, Point][] = [
      [alice!.at, left!.at],
      [emma!.at, right!.at],
      [bob!.at, left!.at],
      [bob!.at, right!.at],
      [alex!.at, bottom!.at],
    ];
    return [...between, ...spokes];
  }
  return [
    [PEOPLE[0]!.at, PEOPLE[1]!.at],
    [PEOPLE[1]!.at, PEOPLE[2]!.at],
    [PEOPLE[2]!.at, PEOPLE[3]!.at],
    [PEOPLE[3]!.at, PEOPLE[0]!.at],
    [PEOPLE[0]!.at, PEOPLE[2]!.at],
    [PEOPLE[1]!.at, PEOPLE[3]!.at],
  ];
}

function Links({ active }: { active: ArchitectureId }) {
  return (
    <svg
      className="absolute inset-0 h-full w-full text-brand/70"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      {linksFor(active).map(([from, to], index) => (
        <line
          key={index}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke="currentColor"
          strokeWidth="0.45"
          strokeDasharray="1.4 1.1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

function Person({ name, at }: { name: string; at: Point }) {
  return (
    <div
      className="absolute z-10"
      style={{
        left: `${at.x}%`,
        top: `${at.y}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <PersonAvatar
        name={name}
        variant={faceFor(name)}
        mood="neutral"
        faceClassName="size-12 ring-2 ring-brand/30 sm:size-14"
      />
    </div>
  );
}

function Machine({
  at,
  label,
  icon,
}: {
  at: Point;
  label: string;
  icon: "laptop" | "server";
}) {
  const Icon = icon === "laptop" ? LaptopIcon : ServerIcon;
  return (
    <div
      className="absolute z-10 flex flex-col items-center gap-1"
      style={{
        left: `${at.x}%`,
        top: `${at.y}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <span
        className="flex size-11 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-brand sm:size-12"
        role="img"
        aria-label={label}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      {icon === "laptop" ? (
        <span className="caption font-medium text-muted-foreground">{label}</span>
      ) : null}
    </div>
  );
}
