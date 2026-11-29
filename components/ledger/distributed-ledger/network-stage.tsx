"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { NetworkIcon, RefreshCwIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { connectorLines, copyFrameHeight, type StageBox } from "./measure";
import type { NetworkStatus } from "./model";
import { isPersonPosition, type PersonPosition } from "./scene";

type NetworkStageProps = {
  status: NetworkStatus;
  children: ReactNode;
  overlay?: ReactNode;
  /** Replaces the NetworkIcon when the large-screen hub is visible. */
  hub?: ReactNode;
};

const CARD_LAYOUT = "(min-width: 640px)";

function lengthOf(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function readCopyFrame(card: HTMLElement) {
  const inner = card.querySelector("[data-notebook-body]");
  const frame = inner instanceof HTMLElement ? inner : card;
  const frameStyle = getComputedStyle(frame);
  const cardStyle = getComputedStyle(card);
  return copyFrameHeight({
    childHeights: [...frame.children].flatMap((child) =>
      child instanceof HTMLElement ? [child.offsetHeight] : [],
    ),
    padding: lengthOf(frameStyle.paddingTop) + lengthOf(frameStyle.paddingBottom),
    gap: lengthOf(frameStyle.rowGap),
    border:
      lengthOf(cardStyle.borderTopWidth) + lengthOf(cardStyle.borderBottomWidth),
  });
}

/** Keep every copy as tall as the tallest one, including after a new row lands. */
function useEqualCopyHeight() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const sync = () => {
      const cards = [
        ...root.querySelectorAll<HTMLElement>("[data-notebook-copy]"),
      ];
      if (cards.length === 0) return;
      if (!window.matchMedia(CARD_LAYOUT).matches) {
        for (const card of cards) {
          if (card.style.minHeight) card.style.minHeight = "";
        }
        return;
      }
      const max = Math.max(...cards.map(readCopyFrame));
      const next = `${max}px`;
      for (const card of cards) {
        if (card.style.minHeight !== next) card.style.minHeight = next;
      }
    };

    sync();
    const media = window.matchMedia(CARD_LAYOUT);
    media.addEventListener("change", sync);
    const observer = new ResizeObserver(sync);
    for (const body of root.querySelectorAll("[data-notebook-body]")) {
      observer.observe(body);
    }
    return () => {
      media.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);

  return ref;
}

/** `name` on details is exclusive where supported. Older browsers keep every opened row shut except the latest. */
function useExclusiveCopies(ref: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || Object.hasOwn(HTMLDetailsElement.prototype, "name")) return;

    const onToggle = (event: Event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open) return;
      const group = details.getAttribute("name");
      if (!group) return;
      for (const other of root.querySelectorAll<HTMLDetailsElement>(
        `details[name="${CSS.escape(group)}"]`,
      )) {
        if (other !== details) other.open = false;
      }
    };

    root.addEventListener("toggle", onToggle, true);
    return () => root.removeEventListener("toggle", onToggle, true);
  }, [ref]);
}

function useNetworkLines() {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<ReturnType<typeof connectorLines>>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const stage = ref.current;
    if (!stage) return;

    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;

      const cards = new Map<PersonPosition, StageBox>();
      for (const el of stage.querySelectorAll<HTMLElement>(
        "[data-network-node]",
      )) {
        const id = el.dataset.networkNode;
        if (!id || !isPersonPosition(id)) continue;
        const rect = el.getBoundingClientRect();
        cards.set(id, {
          x: rect.left - bounds.left,
          y: rect.top - bounds.top,
          width: rect.width,
          height: rect.height,
        });
      }

      setSize({ w: bounds.width, h: bounds.height });
      setLines(connectorLines(cards));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    for (const card of stage.querySelectorAll("[data-network-node]")) {
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, []);

  return { ref, lines, size };
}

export function NetworkStage({
  status,
  children,
  overlay,
  hub,
}: NetworkStageProps) {
  const copiesRef = useEqualCopyHeight();
  useExclusiveCopies(copiesRef);
  const network = useNetworkLines();

  return (
    <figure
      className={cn(
        "@container relative mx-auto w-full overflow-hidden text-muted-foreground",
        "md:max-w-3xl lg:max-w-4xl xl:max-w-5xl 2xl:max-w-6xl",
      )}
      aria-label="Distributed notebooks. Broadcast a new transaction to every copy."
    >
      <div ref={network.ref} className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 text-grid opacity-35 [background-image:radial-gradient(circle,currentColor_1px,transparent_1px)] [background-size:1.5rem_1.5rem]"
          aria-hidden
        />
        {network.size.w > 0 ? (
          <svg
            className={cn(
              "pointer-events-none absolute inset-0 z-0 hidden size-full transition-colors duration-300 motion-reduce:transition-none lg:block",
              status === "mismatch" && "text-destructive",
              status === "broadcasting" && "text-brand-text",
            )}
            viewBox={`0 0 ${network.size.w} ${network.size.h}`}
            aria-hidden
          >
            {network.lines.map((line) => (
              <line
                key={line.id}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="currentColor"
                strokeOpacity={status === "synced" ? 0.5 : 0.85}
                strokeWidth={1.5}
                strokeDasharray="5 5"
              />
            ))}
          </svg>
        ) : null}

        <div
          className={cn(
            "pointer-events-none absolute left-1/2 top-1/2 z-[1] hidden size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-visible rounded-full border bg-card shadow-card lg:flex",
            status === "mismatch" && "border-destructive text-destructive",
            status === "broadcasting" &&
              "border-brand bg-accent text-brand-text",
            status === "synced" && "border-border text-muted-foreground",
          )}
          aria-hidden={hub ? undefined : true}
        >
          {hub ?? (
            <>
              <span className="absolute inset-2 rounded-full border border-current opacity-30" />
              <NetworkIcon className="size-8 lg:size-10" strokeWidth={1.4} />
            </>
          )}
        </div>

        <p
          className={cn(
            "relative z-10 hidden items-center justify-center gap-1.5 px-3 pt-3 caption text-muted-foreground sm:flex lg:hidden",
            status === "broadcasting" && "text-brand-text",
            status === "mismatch" && "text-destructive",
          )}
        >
          {status === "broadcasting" ? (
            <RefreshCwIcon
              className="size-3.5 shrink-0 motion-safe:animate-spin"
              aria-hidden
            />
          ) : (
            <NetworkIcon className="size-3.5 shrink-0" aria-hidden />
          )}
          {status === "broadcasting"
            ? "Syncing 4 copies"
            : "4 synchronized copies"}
        </p>

        <div
          ref={copiesRef}
          className={cn(
            "relative z-10 mx-auto grid w-full min-w-0 grid-cols-1 items-stretch gap-x-2 gap-y-2 p-3",
            "sm:max-w-none sm:grid-cols-2 sm:grid-rows-2 sm:gap-x-3 sm:gap-y-3 sm:p-3",
            "lg:gap-x-28 lg:gap-y-8 lg:p-6",
          )}
        >
          {children}
        </div>
      </div>

      {overlay}
    </figure>
  );
}
