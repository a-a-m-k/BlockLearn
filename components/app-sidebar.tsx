"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Progress, ProgressValue } from "@/components/ui/progress";
import { ChapterSidebarItem } from "@/components/chapter-sidebar-item";
import { chapters, totalChapters } from "@/lib/course";
import { chapterPath, siteConfig } from "@/lib/site";
import { useProgress } from "@/components/progress-provider";
import { formatCompletedQuestions } from "@/lib/progress";
import { LayersIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const headerControlClass =
  "size-10 rounded-xl border-border bg-card text-foreground shadow-none hover:bg-surface-raised";

function SidebarBrand({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  return (
    <div className="flex w-full flex-col">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3.5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand">
            <Image
              src="/assets/design-7-5/sidebar-logo.svg"
              alt=""
              width={18}
              height={18}
            />
          </span>
          <span className="flex min-w-0 flex-col justify-center leading-tight">
            <span className="text-chrome font-semibold text-foreground">
              {siteConfig.shortName}
            </span>
            <span className="caption text-muted-foreground">
              {totalChapters} chapters
            </span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className={headerControlClass} />
          <Button
            onClick={onNavigate}
            variant="outline"
            size="icon-sm"
            aria-label="Close sidebar"
            className={cn(headerControlClass, "text-muted-foreground lg:hidden")}
          >
            <XIcon className="size-icon" aria-hidden />
          </Button>
        </div>
      </div>
      <div className="relative mx-4 h-px bg-border" aria-hidden>
        <span className="absolute inset-y-0 left-0 w-16 rounded-full bg-brand" />
      </div>
    </div>
  );
}

function ResetProgressDialog({ onReset }: { onReset: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        variant="ghost"
        size="xs"
        icon={RotateCcwIcon}
        iconClassName="size-3"
        aria-label="Reset progress"
        className="h-auto min-h-0 shrink-0 gap-1 px-0 py-0 caption font-medium text-muted-foreground hover:bg-transparent hover:text-foreground [&_svg:not([class*='size-'])]:size-3"
      >
        <span>Reset progress</span>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader className="items-center gap-3 px-5 py-6 text-center">
          <span className="flex size-mark items-center justify-center rounded-xl bg-destructive/15 text-destructive ring-1 ring-destructive/30">
            <RotateCcwIcon className="size-icon-lg" aria-hidden />
          </span>
          <AlertDialogTitle className="text-title font-medium text-foreground">
            Reset progress?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-body">
            This clears every correct quiz answer on this device. You can start
            the course again anytime.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="softOutline" size="cta">
            <XIcon aria-hidden />
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" size="cta" onClick={onReset}>
            <RotateCcwIcon aria-hidden />
            Reset progress
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SidebarProgress() {
  const {
    hydrated,
    progressPercent,
    completedQuestionCount,
    totalQuestions,
    reset,
  } = useProgress();
  const showReset = hydrated && completedQuestionCount > 0;

  return (
    <div className="px-3 py-4 sm:px-4">
      <div className="w-full rounded-2xl border border-border bg-card px-3 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-4">
        <Progress
          label="Quiz progress"
          value={hydrated ? progressPercent : 0}
          aria-busy={!hydrated || undefined}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 text-chrome font-semibold text-card-foreground [&_[data-slot=progress-indicator]]:bg-brand [&_[data-slot=progress-label]]:py-0 [&_[data-slot=progress-track]]:col-span-2 [&_[data-slot=progress-track]]:h-1 [&_[data-slot=progress-track]]:w-full [&_[data-slot=progress-track]]:rounded-full [&_[data-slot=progress-track]]:bg-grid [&_[data-slot=progress-value]]:ml-0 [&_[data-slot=progress-value]]:text-chrome-meta [&_[data-slot=progress-value]]:font-semibold [&_[data-slot=progress-value]]:text-brand-text"
        >
          <ProgressValue />
        </Progress>
        <div
          className={cn(
            "mt-3 flex min-w-0 items-center gap-2",
            showReset ? "justify-between" : "justify-start",
          )}
        >
          <p
            role="status"
            aria-live="polite"
            className="min-w-0 flex-1 truncate caption text-muted-foreground"
          >
            {hydrated
              ? formatCompletedQuestions(completedQuestionCount, totalQuestions)
              : "\u00a0"}
          </p>
          {showReset ? <ResetProgressDialog onReset={reset} /> : null}
        </div>
      </div>
    </div>
  );
}

function SidebarDivider() {
  return (
    <div className="px-4 pb-3 pt-1" aria-hidden>
      <div className="flex items-center gap-3">
        <span className="h-px min-w-0 flex-1 bg-border" />
        <LayersIcon
          className="size-3.5 text-muted-foreground"
          strokeWidth={1.75}
        />
        <span className="h-px min-w-0 flex-1 bg-border" />
      </div>
    </div>
  );
}

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  function closeMobileSidebar() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar
      {...props}
      style={
        {
          ...(props.style as React.CSSProperties),
          "--sidebar-width-mobile": "20rem",
        } as React.CSSProperties
      }
      className={cn("border-r border-border bg-sidebar", props.className)}
    >
      <SidebarHeader className="gap-0 p-0">
        <SidebarBrand onNavigate={closeMobileSidebar} />
        <SidebarProgress />
        <SidebarDivider />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Course chapters">
              <SidebarMenu className="flex flex-col px-3 pb-4">
                {chapters.map((chapter, index) => (
                  <ChapterSidebarItem
                    key={chapter.id}
                    chapter={chapter}
                    href={chapterPath(chapter.slug)}
                    isActive={pathname === chapterPath(chapter.slug)}
                    isLast={index === chapters.length - 1}
                    onNavigate={closeMobileSidebar}
                  />
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail className="hidden" />
    </Sidebar>
  );
}
