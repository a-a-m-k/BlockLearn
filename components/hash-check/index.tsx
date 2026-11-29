"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { sha256Hex } from "@/lib/sha256";

import { DesktopLab } from "./desktop-lab";
import { MobileLab } from "./mobile-lab";
import {
  HASH_MS,
  ORIGINAL,
  bitsChanged,
  hexCharsChanged,
  pairLabels,
  type LabState,
  type OutputView,
} from "./lab-model";

let focusGroupPolyfill: Promise<void> | undefined;

function loadFocusGroupPolyfill() {
  if (typeof HTMLElement !== "undefined" && Object.hasOwn(HTMLElement.prototype, "focusGroup")) return;
  focusGroupPolyfill ??= import("@microsoft/focusgroup-polyfill").then(({ polyfillBodyAndObserve }) => {
    polyfillBodyAndObserve();
  });
}

export function HashCheckBlock() {
  const reactId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(ORIGINAL);
  const [originalHash, setOriginalHash] = useState("");
  const [currentHash, setCurrentHash] = useState("");
  const [hashing, setHashing] = useState(false);
  const [view, setView] = useState<OutputView>("hash");
  const hashTimer = useRef(0);
  const mobileFactsId = `${reactId}-facts-mobile`;
  const desktopFactsId = `${reactId}-facts-desktop`;

  useEffect(() => {
    loadFocusGroupPolyfill();
  }, []);

  useEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    const onFocusIn = (event: Event) => {
      const tab = event.target instanceof Element ? event.target.closest("button[data-view]") : null;
      if (!(tab instanceof HTMLButtonElement) || !list.contains(tab)) return;
      const next = tab.dataset.view;
      if (next === "hash" || next === "details") setView(next);
    };
    list.addEventListener("focusin", onFocusIn, true);
    return () => list.removeEventListener("focusin", onFocusIn, true);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onBeforeMatch = (event: Event) => {
      const panel = event.target;
      if (!(panel instanceof HTMLElement) || !root.contains(panel)) return;
      const next = panel.dataset.view;
      if (next === "hash" || next === "details") setView(next);
    };
    root.addEventListener("beforematch", onBeforeMatch);
    return () => root.removeEventListener("beforematch", onBeforeMatch);
  }, []);

  useEffect(() => {
    const tab = rootRef.current?.querySelector<HTMLButtonElement>(`button[data-view="${view}"]`);
    tab?.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" } as ScrollIntoViewOptions);
  }, [view]);

  useEffect(() => {
    let cancelled = false;
    void sha256Hex(ORIGINAL).then((hash) => {
      if (!cancelled) setOriginalHash(hash);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setHashing(true);
    window.clearTimeout(hashTimer.current);
    hashTimer.current = window.setTimeout(() => setHashing(false), HASH_MS);
    void sha256Hex(text).then((hash) => {
      if (!cancelled) setCurrentHash(hash);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(hashTimer.current);
    };
  }, [text]);

  const ready = originalHash.length === 64 && currentHash.length === 64;
  const matches = ready && currentHash === originalHash;
  const flipped = ready && !matches ? bitsChanged(originalHash, currentHash) : 0;
  const percent = Math.round((flipped / 256) * 100);
  const charsChanged = ready && !matches ? hexCharsChanged(originalHash, currentHash) : 0;
  const charPercent = Math.round((charsChanged / 64) * 100);
  const [beforeLabel, afterLabel] = pairLabels(ORIGINAL, text);

  const lab: LabState = {
    text,
    setText,
    originalHash,
    currentHash,
    hashing,
    ready,
    matches,
    flipped,
    percent,
    charsChanged,
    charPercent,
    beforeLabel,
    afterLabel,
  };

  function selectTab(next: OutputView) {
    setView(next);
  }

  return (
    <figure
      ref={rootRef}
      className="@container/lab diagram-stack"
      aria-label="Edit text and compare SHA-256 hashes."
      aria-busy={hashing}
    >
      <div className="@min-[48rem]/lab:hidden">
        <MobileLab
          lab={lab}
          reactId={reactId}
          factsId={mobileFactsId}
          view={view}
          selectTab={selectTab}
          tablistRef={tablistRef}
        />
      </div>
      <div className="hidden @min-[48rem]/lab:block">
        <DesktopLab lab={lab} reactId={reactId} factsId={desktopFactsId} />
      </div>
    </figure>
  );
}
