"use client";

import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import type { Chapter } from "@/lib/course";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useProgress } from "@/components/progress-provider";
import { CheckIcon } from "lucide-react";

type ChapterSidebarItemProps = {
  chapter: Chapter;
  href: Route<`/chapters/${string}`>;
  isActive: boolean;
  isLast?: boolean;
  onNavigate?: () => void;
};

function ChapterSidebarItem({
  chapter,
  href,
  isActive,
  isLast = false,
  onNavigate,
}: ChapterSidebarItemProps) {
  const { isComplete, hydrated } = useProgress();
  const completed = hydrated && isComplete(chapter.slug);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link href={href} onClick={onNavigate} />}
        isActive={isActive}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative min-h-0 items-start justify-start gap-3 rounded-lg px-2.5 py-2 font-medium hover:bg-foreground/4 [&>span:last-child]:overflow-visible [&>span:last-child]:whitespace-normal [&>span:last-child]:text-clip",
          isActive && "bg-sidebar-accent text-foreground",
        )}
      >
        {isActive ? (
          <span
            className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand"
            aria-hidden
          />
        ) : null}
        {!isLast ? (
          <span
            aria-hidden
            className="pointer-events-none absolute top-8 bottom-[-6px] left-[21px] border-l border-dashed border-border"
          />
        ) : null}
        <span
          className={cn(
            "relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] border border-border font-mono text-[8px] leading-none font-bold text-muted-foreground",
            isActive && "border-brand/50 bg-accent text-brand-text",
          )}
        >
          {completed ? (
            <CheckIcon className="size-3 text-success" aria-hidden />
          ) : (
            chapter.number
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "text-chrome text-pretty font-medium text-foreground",
              !isActive && "font-normal",
            )}
          >
            {completed ? <span className="sr-only">Completed. </span> : null}
            {chapter.title}
          </span>
          <span className="inline-flex items-center gap-1 caption text-muted-foreground">
            <Image
              src="/assets/design-7-5/clock.svg"
              alt=""
              width={11}
              height={11}
            />
            {chapter.readMinutes} min
          </span>
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export { ChapterSidebarItem };
