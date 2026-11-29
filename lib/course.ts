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
      "Four friends split trip expenses, and Bob volunteers to keep the only notebook. What happens when the person holding the pen quietly pads the numbers?",
    readMinutes: 10,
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
      "Months after the trip, the friends’ notebooks fill with dozens of pages of payments. How do they lock old pages together so a single altered digit jumps right out?",
    readMinutes: 13,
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
      "Bob’s doctored chain got caught—now what happens when two versions of the next page show up at once, or Alex falls asleep with his phone on silent?",
    readMinutes: 20,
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
      "Anyone can scribble “Alice pays Bob $22” on a napkin—especially Bob. How does Alice prove she actually asked for a change, and what happens between tapping Confirm and landing in a block?",
    readMinutes: 16,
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
      "Alice wants to trade with a stranger, and Bob eagerly volunteers to hold both halves as the “trusted” middleman. What if a vending-machine program on the chain runs the swap instead?",
    readMinutes: 17,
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
      "Fresh off learning smart contracts, Bob pitches putting the apartment’s leftover pizza count on a global blockchain. When does a shared ledger actually beat a plain database—and when is it absurd overkill?",
    readMinutes: 11,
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
