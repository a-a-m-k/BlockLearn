import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { getAdjacentChapters, type ChapterSlug } from "@/lib/course";
import { chapterPath } from "@/lib/site";
import { cn } from "@/lib/utils";

type ChapterNavProps = {
  slug: ChapterSlug;
};

const previousLinkClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-auto min-h-(--size-control-lg) w-full max-w-none justify-start whitespace-normal py-2 text-left sm:w-auto",
);

const nextLinkClass = cn(
  buttonVariants({ variant: "cta", size: "lg" }),
  "h-auto min-h-(--size-control-lg) w-full max-w-none justify-end whitespace-normal py-2 text-right sm:ml-auto sm:w-auto",
);

export function ChapterNav({ slug }: ChapterNavProps) {
  const { prev, next } = getAdjacentChapters(slug);

  return (
    <nav
      aria-label="Chapter navigation"
      className="section-y flex flex-col gap-3 border-t border-grid pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      {prev ? (
        <Link
          href={chapterPath(prev.slug)}
          className={previousLinkClass}
        >
          <ArrowLeftIcon className="size-icon shrink-0" aria-hidden />
          <span className="min-w-0 text-pretty">Previous: {prev.title}</span>
        </Link>
      ) : (
        <Link href="/" className={previousLinkClass}>
          Back to course
        </Link>
      )}

      {next ? (
        <Link
          href={chapterPath(next.slug)}
          className={nextLinkClass}
        >
          <span className="min-w-0 text-pretty">Continue: {next.title}</span>
          <ArrowRightIcon className="size-icon shrink-0" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
