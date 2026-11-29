import type { ContentBlock } from "@/lib/chapter-content";
import { STRUCTURAL_BLOCK_TYPES } from "@/lib/content/blocks";

export type DiagramBlockType = Exclude<
  ContentBlock["type"],
  (typeof STRUCTURAL_BLOCK_TYPES)[number]
>;

export type DiagramBlock = Extract<ContentBlock, { type: DiagramBlockType }>;

const structuralTypes: readonly string[] = STRUCTURAL_BLOCK_TYPES;

export function isDiagramBlock(block: ContentBlock): block is DiagramBlock {
  return !structuralTypes.includes(block.type);
}
