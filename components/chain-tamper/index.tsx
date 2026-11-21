"use client";

import { useEffect, useState } from "react";
import { RefreshCwIcon } from "lucide-react";

import { CARD_HEADING, PANEL } from "@/components/explore-transaction/constants";
import { Button } from "@/components/ui/button";
import { sha256Hex } from "@/lib/sha256";
import { cn } from "@/lib/utils";

const SEEDS = [
  { number: 100, records: ["Alex pays Emma 4"] },
  { number: 101, records: ["Alice pays Bob 22", "Bob pays Emma 2"] },
  { number: 102, records: ["Emma pays Alice 5"] },
];

function body(number: number, records: string[], prev: string) {
  return `edu-block|${number}|prev:${prev}|${records.join(",")}`;
}

function short(hash: string) {
  return hash ? `${hash.slice(0, 10)}…${hash.slice(-6)}` : "…";
}

export function ChainDiagram({ mode }: { mode: "link" | "detect" }) {
  const [amount, setAmount] = useState("4");
  const [rebuilt, setRebuilt] = useState(false);
  const [own, setOwn] = useState(["", "", ""]);
  const [original, setOriginal] = useState(["", "", ""]);
  const [selected, setSelected] = useState(0);

  const records = [
    [`Alex pays Emma ${amount || "0"}`],
    SEEDS[1]!.records,
    SEEDS[2]!.records,
  ];

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const first = await sha256Hex(body(100, SEEDS[0]!.records, "block-099"));
      const second = await sha256Hex(body(101, SEEDS[1]!.records, first));
      const third = await sha256Hex(body(102, SEEDS[2]!.records, second));
      if (!cancelled) setOriginal([first, second, third]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!original[0] || !original[1]) return;
    let cancelled = false;
    const firstRecords = [`Alex pays Emma ${amount || "0"}`];
    void (async () => {
      const first = await sha256Hex(body(100, firstRecords, "block-099"));
      const prev1 = rebuilt ? first : original[0]!;
      const second = await sha256Hex(body(101, SEEDS[1]!.records, prev1));
      const prev2 = rebuilt ? second : original[1]!;
      const third = await sha256Hex(body(102, SEEDS[2]!.records, prev2));
      if (!cancelled) setOwn([first, second, third]);
    })();
    return () => {
      cancelled = true;
    };
  }, [amount, original, rebuilt]);

  const changed = amount !== "4";
  const storedPrev = rebuilt ? [short("block-099"), own[0], own[1]] : ["block #099", original[0], original[1]];
  const linkBroken = changed && !rebuilt;

  return (
    <figure
      aria-label={
        mode === "link"
          ? "Three linked blocks. Change an earlier record and compare hashes."
          : "A valid chain, then a broken link, then a rebuilt history."
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 caption text-muted-foreground">
          Alex pays Emma
          <input
            aria-label="Earlier block amount"
            className="w-20 rounded-md border border-border bg-background px-2 py-1 text-body text-foreground"
            value={amount}
            onChange={(event) => {
              setRebuilt(false);
              setAmount(event.target.value.replace(/[^\d]/g, "").slice(0, 4));
            }}
          />
        </label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          icon={RefreshCwIcon}
          onClick={() => {
            setAmount("4");
            setRebuilt(false);
          }}
        >
          Reset
        </Button>
        {mode === "detect" && linkBroken ? (
          <Button type="button" size="sm" onClick={() => setRebuilt(true)}>
            Rebuild later links
          </Button>
        ) : null}
      </div>
      <ol className="explore-layout">
        {SEEDS.map((block, index) => {
          const broken = linkBroken && index > 0;
          const active = selected === index;
          return (
            <li key={block.number}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(index)}
                className={cn(
                  PANEL,
                  "flex h-full w-full flex-col text-left",
                  broken && "border-destructive",
                  active && "ring-2 ring-brand/40",
                )}
              >
                <span className={CARD_HEADING}>Block #{block.number}</span>
                <span className="mt-2 caption text-muted-foreground">
                  Hash{" "}
                  <span className={cn("font-mono", index === 0 && changed ? "text-destructive" : "text-brand-text")}>
                    {short(own[index] ?? "")}
                  </span>
                </span>
                <span className="mt-1 caption text-muted-foreground">
                  Previous reference{" "}
                  <span className={cn("font-mono", broken ? "text-destructive" : "text-brand-text")}>
                    {index === 0 ? "block #099" : short(storedPrev[index] ?? "")}
                  </span>
                </span>
                <span className="mt-2 caption text-muted-foreground">{records[index]?.join(", ")}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p role="status" className="mt-4 text-body text-muted-foreground">
        {rebuilt
          ? "Later blocks now cite the new hashes. That rewrites this copy’s links. It does not decide which history a network will accept."
          : linkBroken
            ? "Block #100’s hash changed. The next block still stores the old reference, so this history no longer lines up."
            : "Each block stores a reference to the previous block’s hash. On this copy, the links match."}
      </p>
    </figure>
  );
}

export function TamperDetect() {
  return <ChainDiagram mode="detect" />;
}
