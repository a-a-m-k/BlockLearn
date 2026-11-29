import type { Route } from "next";

import type { ChapterSlug } from "@/lib/course";

const fallbackUrl = "http://localhost:3000";

export const siteConfig = {
  name: "Understanding Distributed Systems",
  /** Compact label for chrome such as the sidebar brand. */
  shortName: "Distributed Systems",
  title: "Understanding Distributed Systems",
  description:
    "A short interactive course on shared ledgers, hashes, consensus, transactions, and smart contracts — change the diagrams, take the quizzes.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? fallbackUrl).replace(/\/$/, ""),
  locale: "en_US",
} as const;

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized}`;
}

export function chapterPath<T extends ChapterSlug>(slug: T) {
  return `/chapters/${slug}` as Route<`/chapters/${T}`>;
}

export const siteOgImage = {
  url: "/images/readme-hash-chain.png",
  width: 1280,
  height: 720,
  alt: "Interactive course diagram: transactions linked into a hash chain",
} as const;
