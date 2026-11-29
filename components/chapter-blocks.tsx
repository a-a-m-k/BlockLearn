import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, InfoIcon, SparklesIcon, TerminalIcon } from "lucide-react";
import type { ContentBlock } from "@/lib/chapter-content";
import { SharedShipmentParties } from "@/components/applications/shared-shipment-parties";
import { Callout } from "@/components/callout";
import { CONTENT_ICONS } from "@/components/content-icon";
import { StepsPanel } from "@/components/chapter-steps";
import { ChapterDiagram } from "@/components/chapter-diagram";
import { isDiagramBlock } from "@/components/diagram-block";
import { richText } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

type ChapterBlocksProps = {
  blocks: ContentBlock[];
};

export function ChapterBlocks({ blocks }: ChapterBlocksProps) {
  const grouped = blocks.some((block) => block.type === "section");

  return (
    <div
      className={cn(
        "section-y @container/chapter flex flex-col text-body text-muted-foreground",
        grouped
          ? "gap-6 sm:gap-10 md:gap-12 lg:gap-14"
          : "gap-4 sm:gap-6 md:gap-7 lg:gap-8",
      )}
    >
      {blocks.map((block, index) => (
        <ContentBlockView key={`${block.type}-${index}`} block={block} />
      ))}
    </div>
  );
}

function FigureBlock({
  block,
}: {
  block: Extract<ContentBlock, { type: "figure" }>;
}) {
  if (block.src.includes("shared-shipment")) {
    return <SharedShipmentParties alt={block.alt} />;
  }

  const darkSrc = block.src.replace(/\.(webp|svg)$/, "-dark$&");
  const vector = block.src.endsWith(".svg");
  const shared = {
    width: block.width,
    height: block.height,
    sizes: "(min-width: 1024px) 56rem, 100vw",
    alt: block.alt,
  } as const;

  return (
    <figure>
      <Image
        {...shared}
        src={block.src}
        unoptimized
        className="h-auto w-full dark:hidden"
      />
      <Image
        {...shared}
        src={darkSrc}
        unoptimized={vector}
        className="hidden h-auto w-full dark:block"
      />
    </figure>
  );
}

function SectionAside({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <aside className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-brand-text">
        <TerminalIcon className="size-icon" aria-hidden />
      </span>
      <p className="min-w-0 text-chrome leading-snug">
        <span className="block font-medium text-foreground">{title}</span>
        <span className="mt-1 block caption text-muted-foreground">{text}</span>
      </p>
    </aside>
  );
}

function IconScene({
  block,
}: {
  block: Extract<ContentBlock, { type: "icon-scene" }>;
}) {
  return (
    <figure aria-label={block.label} className="@container/scene">
      <ol className="flex flex-col items-stretch gap-3 @[36rem]/scene:flex-row @[36rem]/scene:items-stretch">
        {block.items.map((item, index) => {
          const entry = CONTENT_ICONS[item.icon];
          const last = index === block.items.length - 1;
          return (
            <li
              key={`${item.icon}-${index}`}
              className={cn(
                "flex min-w-0 flex-col gap-3",
                !last && "@[36rem]/scene:flex-1 @[36rem]/scene:flex-row @[36rem]/scene:items-center",
                last && "min-w-0 flex-1",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col items-center gap-3 rounded-xl border border-border bg-background px-4 py-5 text-center">
                <entry.icon
                  className="size-8 shrink-0 text-muted-foreground sm:size-9"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-body font-medium text-balance text-foreground">
                    {item.label}
                  </span>
                  {item.detail ? (
                    <span className="font-mono caption text-muted-foreground text-balance">
                      {item.detail}
                    </span>
                  ) : null}
                </span>
              </div>
              {!last ? (
                <span
                  className="flex shrink-0 items-center justify-center text-brand-text"
                  aria-hidden
                >
                  <ArrowDownIcon className="size-5 @[36rem]/scene:hidden" strokeWidth={1.75} />
                  <ArrowRightIcon
                    className="hidden size-5 @[36rem]/scene:block"
                    strokeWidth={1.75}
                  />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function SectionBlock({
  block,
}: {
  block: Extract<ContentBlock, { type: "section" }>;
}) {
  const heading = block.title ? (
    <h2 className="text-title font-semibold tracking-tight text-foreground">
      {richText(block.title)}
    </h2>
  ) : null;
  const body = block.blocks.map((child, index) =>
    block.mobileDescription && child.type === "paragraph" ? (
      <div key={`${child.type}-${index}`} className="hidden sm:block">
        <ContentBlockView block={child} />
      </div>
    ) : (
      <ContentBlockView key={`${child.type}-${index}`} block={child} />
    ),
  );

  const diagramAt = block.blocks.findIndex((child) => child.type === "shared-history");

  if (diagramAt > 0) {
    const before = block.blocks.slice(0, diagramAt);
    const after = block.blocks.slice(diagramAt + 1);
    return (
      <section className="flex scroll-mt-24 flex-col gap-4 border-t border-border pt-6 @[40rem]/chapter:gap-5 @[40rem]/chapter:pt-8">
        {block.eyebrow ? (
          <p className="caption font-medium tracking-[0.16em] text-brand-text uppercase">
            {block.eyebrow}
          </p>
        ) : null}
        {heading}
        <div className="flex flex-col gap-2.5 @[40rem]/chapter:gap-4">
          {before.map((child, index) =>
            child.type === "paragraph" ? (
              <p
                key={`lead-${index}`}
                className="max-w-[34ch] text-pretty text-chrome leading-snug @[40rem]/chapter:max-w-none @[40rem]/chapter:text-body @[40rem]/chapter:leading-[1.625]"
              >
                {richText(child.text)}
              </p>
            ) : (
              <ContentBlockView key={`${child.type}-${index}`} block={child} />
            ),
          )}
        </div>
        <ContentBlockView block={block.blocks[diagramAt]} />
        <div className="flex flex-col gap-4 pt-1 @[40rem]/chapter:gap-5 @[40rem]/chapter:pt-0">
          {after.map((child, index) =>
            child.type === "paragraph" ? (
              <p
                key={`after-${index}`}
                className="max-w-[40ch] text-pretty @[40rem]/chapter:max-w-[62ch]"
              >
                {richText(child.text)}
              </p>
            ) : (
              <ContentBlockView key={`${child.type}-${index}`} block={child} />
            ),
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4 scroll-mt-24 border-t border-border pt-6 sm:gap-5 sm:pt-8">
      {block.eyebrow ? (
        <p className="caption font-medium tracking-[0.16em] text-brand-text uppercase">
          {block.eyebrow}
        </p>
      ) : null}
      {block.aside ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
            {heading}
            {block.mobileDescription ? (
              <p className="sm:hidden">{richText(block.mobileDescription)}</p>
            ) : null}
            {body}
          </div>
          <SectionAside title={block.aside.title} text={block.aside.text} />
        </div>
      ) : (
        <>
          {heading}
          {block.mobileDescription ? (
            <p className="sm:hidden">{richText(block.mobileDescription)}</p>
          ) : null}
          {body}
        </>
      )}
    </section>
  );
}

function ContentBlockView({ block }: { block: ContentBlock }) {
  if (isDiagramBlock(block)) {
    return <ChapterDiagram block={block} />;
  }
  if (block.type === "section") return <SectionBlock block={block} />;
  if (block.type === "paragraph") return <p>{richText(block.text)}</p>;
  if (block.type === "icon-scene") return <IconScene block={block} />;
  if (block.type === "figure") return <FigureBlock block={block} />;
  if (block.type === "list") {
    return (
      <ul className="flex list-disc flex-col gap-1.5 pl-5 sm:gap-2 marker:text-brand-text">
        {block.items.map((item) => (
          <li key={item.label}>
            <span className="font-medium text-foreground">{item.label}</span>
            <span> — {richText(item.text)}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (block.type === "callout") {
    const notice = block.tone === "notice";
    return (
      <Callout
        tone={notice ? "notice" : "brand"}
        icon={notice ? InfoIcon : SparklesIcon}
        title={block.title}
      >
        {richText(block.text)}
      </Callout>
    );
  }
  if (block.type === "steps") return <StepsPanel block={block} />;
  if (block.type === "disclosure") {
    return (
      <details className="group rounded-lg border border-border bg-surface">
        <summary className="cursor-pointer list-none px-4 py-3 font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center justify-between gap-3">
            {block.summary}
            <span
              aria-hidden
              className="caption font-normal text-brand-text group-open:hidden"
            >
              Show
            </span>
            <span
              aria-hidden
              className="caption hidden font-normal text-brand-text group-open:inline"
            >
              Hide
            </span>
          </span>
        </summary>
        <p className="px-4 pb-4">{richText(block.text)}</p>
      </details>
    );
  }

  const _exhaustive: never = block;
  return _exhaustive;
}
