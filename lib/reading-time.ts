import type { ContentBlock } from "@/lib/chapter-content";
import type { DiagramBlockType } from "@/components/diagram-block";
import type { ChapterQuiz } from "@/lib/quizzes";

/** Typical adult reading pace for explanatory prose. */
const WORDS_PER_MINUTE = 200;

/** Extra time to try a hands-on diagram, in seconds. */
const INTERACTIVE_SECONDS: Partial<Record<DiagramBlockType, number>> = {
  "owe-ledger": 25,
  "distributed-ledger": 40,
  "architecture-compare": 35,
  "network-propagation": 30,
  "network-types": 30,
  "hash-chain": 30,
  "hash-check": 40,
  "block-anatomy": 30,
  "chain-link": 35,
  "merkle-tree": 40,
  "tamper-detect": 35,
  "create-transaction": 45,
  "transaction-kinds": 25,
  "conflict-transactions": 30,
  "state-requests": 20,
  "consensus-compare": 60,
  "shared-history": 40,
  "quorum-agree": 45,
  "competing-histories": 30,
  "governance-split": 15,
  "smart-contract-flow": 35,
  "smart-contract-if-then": 40,
  "smart-contract-state": 30,
  "smart-contract-vault": 35,
  "smart-contract-oracle": 30,
  "smart-contract-risks": 25,
  "smart-contract-builder": 50,
  "application-landscape": 25,
  "shared-record": 40,
  "approach-compare": 25,
  "architecture-choice": 55,
  "course-synthesis": 20,
};

function countWords(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/[—–]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function collectConsensusText(
  block: Extract<ContentBlock, { type: "consensus-compare" }>,
) {
  const methods = [block.proofOfWork, block.proofOfStake];

  return [
    block.title,
    block.text,
    ...methods.flatMap((method) => [
      method.title,
      method.subtitle,
      method.text,
      ...method.items,
      method.minersTitle ?? "",
      method.validatorsTitle ?? "",
      method.callout?.title ?? "",
      method.callout?.text ?? "",
      method.result.headline,
      method.result.text,
    ]),
  ];
}

const TEXT_COLLECTORS: {
  [K in ContentBlock["type"]]?: (
    block: Extract<ContentBlock, { type: K }>,
  ) => string[];
} = {
  section: (block) => [
    block.title ?? "",
    ...block.blocks.flatMap(collectBlockText),
  ],
  paragraph: (block) => [block.text],
  list: (block) => block.items.flatMap((item) => [item.label, item.text]),
  callout: (block) => [block.title, block.text],
  "icon-scene": (block) =>
    block.items.flatMap((item) => [item.label, item.detail ?? ""]),
  figure: (block) => [block.alt],
  steps: (block) => [
    block.title,
    ...block.items.flatMap((item) => [item.title, item.text]),
  ],
  disclosure: (block) => [block.summary, block.text],
  "transaction-kinds": (block) =>
    block.kinds.flatMap((kind) => [
      kind.label,
      ...kind.before.flatMap((item) => [item.label, item.value, item.delta ?? ""]),
      ...kind.after.flatMap((item) => [item.label, item.value, item.delta ?? ""]),
      ...kind.lines.flatMap((line) => [line.label, line.value]),
    ]),
  "create-transaction": (block) =>
    block.steps.flatMap((step) => [step.title, step.text]),
  "conflict-transactions": (block) => [
    block.balanceLabel,
    block.balance,
    block.note,
    ...block.attempts.flatMap((attempt) => [
      attempt.from,
      attempt.to,
      attempt.amount,
    ]),
  ],
  "state-requests": (block) =>
    block.items.flatMap((item) => [
      item.label,
      item.effect,
      item.signer,
      item.field,
      item.before,
      item.after,
      item.check,
      item.note ?? "",
    ]),
  "consensus-compare": collectConsensusText,
};

function collectBlockText(block: ContentBlock): string[] {
  const collect = TEXT_COLLECTORS[block.type] as
    | ((block: ContentBlock) => string[])
    | undefined;
  return collect ? collect(block) : [];
}

function collectQuizText(quiz: ChapterQuiz) {
  return quiz.questions.flatMap((question) => [
    question.question,
    ...question.options.map((option) => option.text),
    question.explanation ?? "",
  ]);
}

function interactiveSeconds(blocks: ContentBlock[]): number {
  let total = 0;

  for (const block of blocks) {
    if (block.type === "section") {
      total += interactiveSeconds(block.blocks);
      continue;
    }

    total +=
      INTERACTIVE_SECONDS[block.type as DiagramBlockType] ?? 0;
  }

  return total;
}

export function estimateReadMinutes(
  blocks: ContentBlock[],
  quiz?: ChapterQuiz,
) {
  const textParts = [
    ...blocks.flatMap(collectBlockText),
    ...(quiz ? collectQuizText(quiz) : []),
  ];
  const words = textParts.reduce((total, text) => total + countWords(text), 0);
  const seconds = (words / WORDS_PER_MINUTE) * 60 + interactiveSeconds(blocks);

  return Math.max(1, Math.round(seconds / 60));
}
