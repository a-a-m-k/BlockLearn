import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRightIcon,
  BlocksIcon,
  BookOpenIcon,
  FileCodeIcon,
  ScaleIcon,
  UsersIcon,
} from "lucide-react";

type ChapterDefinition = {
  id: string;
  number: number;
  title: string;
  slug: string;
  description: string;
  readMinutes: number;
  icon: LucideIcon;
  image?: { src: string; alt: string };
};

const chapterDefinitions = [
  {
    id: "1",
    number: 1,
    title: "What is Blockchain?",
    slug: "what-is-blockchain",
    description:
      "Four friends need one list of debts. One notebook puts that list in one person’s hands. Shared copies are the start of a blockchain.",
    readMinutes: 7,
    icon: BookOpenIcon,
    image: {
      src: "/images/chapter-blockchain.svg",
      alt: "Three isometric blocks linked in a chain.",
    },
  },
  {
    id: "2",
    number: 2,
    title: "Blocks & Cryptography",
    slug: "blocks-and-hashes",
    description:
      "Four payments become one block. A hash turns that block into a fingerprint, and linking fingerprints makes an edit show up.",
    readMinutes: 11,
    icon: BlocksIcon,
    image: {
      src: "/images/chapter-hashes.svg",
      alt: "Stacked blocks marked with a hash.",
    },
  },
  {
    id: "3",
    number: 3,
    title: "Trust, Agreement & Governance",
    slug: "consensus",
    description:
      "Four copies can still disagree about the next block. This chapter is the rule they follow to keep one history, and who gets to change that rule.",
    readMinutes: 16,
    icon: UsersIcon,
    image: {
      src: "/images/chapter-consensus.svg",
      alt: "Three nodes linked around a shared block.",
    },
  },
  {
    id: "4",
    number: 4,
    title: "Transactions",
    slug: "transactions",
    description:
      "Alice pays Bob $22 has to be asked for. This chapter is how she signs that request, and how the copies check it before a block can hold it.",
    readMinutes: 13,
    icon: ArrowLeftRightIcon,
    image: {
      src: "/images/chapter-transactions.svg",
      alt: "Two blocks exchanging a transaction.",
    },
  },

  {
    id: "5",
    number: 5,
    title: "Smart Contracts",
    slug: "smart-contracts",
    description:
      "Alice won’t trust a stranger to pay her back. What if a program on the chain does the swap?",
    readMinutes: 12,
    icon: FileCodeIcon,
    image: {
      src: "/images/chapter-smart-contracts.svg",
      alt: "Stacked blocks running contract code.",
    },
  },
  {
    id: "6",
    number: 6,
    title: "Beyond Blockchain: Applications & Trade-offs",
    slug: "beyond-blockchain",
    description:
      "Three shipping companies need one history of a crate. One warehouse does not. This chapter is how to tell when a shared ledger is worth its cost.",
    readMinutes: 8,
    icon: ScaleIcon,
    image: {
      src: "/images/chapter-beyond.svg",
      alt: "Three organizations linked to one shared record.",
    },
  },
] as const satisfies readonly ChapterDefinition[];

export type ChapterSlug = (typeof chapterDefinitions)[number]["slug"];

export type Chapter = Omit<ChapterDefinition, "slug"> & {
  slug: ChapterSlug;
};

export const chapters: readonly Chapter[] = chapterDefinitions;

export const totalChapters = chapters.length;

export const estimatedReadMinutes = chapters.reduce(
  (total, chapter) => total + chapter.readMinutes,
  0,
);

export function getChapterBySlug(slug: string) {
  return chapters.find((chapter) => chapter.slug === slug);
}

export function isChapterSlug(value: unknown): value is ChapterSlug {
  return (
    typeof value === "string" &&
    chapters.some((chapter) => chapter.slug === value)
  );
}

export function getChapterProgressLabel(chapter: Chapter) {
  return `Chapter ${chapter.number} of ${totalChapters}`;
}

export function getAdjacentChapters(slug: ChapterSlug) {
  const index = chapters.findIndex((chapter) => chapter.slug === slug);
  if (index === -1) {
    return { prev: undefined, next: undefined };
  }

  return {
    prev: chapters[index - 1],
    next: chapters[index + 1],
  };
}

export function getResumeChapterSlug(
  completedSlugs: readonly ChapterSlug[],
): ChapterSlug {
  const nextIncomplete = chapters.find(
    (chapter) => !completedSlugs.includes(chapter.slug),
  );
  return (nextIncomplete ?? chapters[0]).slug;
}
