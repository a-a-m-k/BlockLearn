"use client";

import { usePathname } from "next/navigation";

import { getChapterBySlug } from "@/lib/course";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  const pathname = usePathname();
  const chapterSlug = pathname.startsWith("/chapters/")
    ? pathname.split("/")[2]
    : null;
  const chapter = chapterSlug ? getChapterBySlug(chapterSlug) : null;

  return (
    <header className="chrome-bar chrome-gutter sticky top-0 z-50 grid h-[72px] shrink-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
      <SidebarTrigger className="size-11 justify-self-start rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/30" />
      <p className="flex h-11 min-w-0 items-center justify-center truncate rounded-xl border border-border/70 bg-muted/20 px-2.5 text-center text-chrome font-semibold text-foreground">
        {chapter ? (
          <>
            <span className="sr-only">{`Chapter ${chapter.number}. `}</span>
            <span className="truncate">{chapter.title}</span>
          </>
        ) : (
          <span className="truncate">Course</span>
        )}
      </p>
      <ThemeToggle className="size-11 justify-self-end rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/30" />
    </header>
  );
}
