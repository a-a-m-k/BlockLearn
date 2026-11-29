"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MutableRefObject,
} from "react";
import { cva } from "class-variance-authority";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";

import type {
  ChapterQuiz as ChapterQuizData,
  QuizQuestion,
} from "@/lib/quizzes";
import type { ChapterSlug } from "@/lib/course";
import { rovingKeyAction } from "@/lib/roving-focus";
import { useProgress } from "@/components/progress-provider";
import { CourseProgress } from "@/components/course-progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  applySelection,
  clearSelection,
  correctAnswerCount,
  optionState,
  questionAttempt,
  recordsProgress,
  selectionsAfterProgress,
  showQuizProgress,
} from "./chapter-quiz-model";

const quizTone = {
  correct: {
    surface:
      "border-success bg-success/10 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--success)_20%,transparent)]",
  },
  incorrect: {
    surface:
      "border-destructive bg-destructive/10 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--destructive)_20%,transparent)]",
  },
} as const;

const quizOptionVariants = cva(
  "group/answer flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-foreground shadow-card transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none sm:gap-3 sm:px-4 sm:py-3.5",
  {
    variants: {
      state: {
        idle:
          "border-border bg-card hover:-translate-y-0.5 hover:border-brand/50 hover:bg-surface-raised hover:shadow-brand",
        correct: quizTone.correct.surface,
        incorrect: quizTone.incorrect.surface,
      },
    },
    defaultVariants: {
      state: "idle",
    },
  },
);

const quizFeedbackVariants = cva(
  "mt-3 flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium sm:mt-4 sm:gap-3 sm:px-4 sm:py-3 sm:text-[length:inherit]",
  {
    variants: {
      state: {
        correct: "border-success/30 bg-success/10 text-success",
        incorrect:
          "border-destructive/30 bg-destructive/10 text-destructive",
      },
    },
  },
);

type ChapterQuizProps = {
  quiz: ChapterQuizData;
  chapterSlug: ChapterSlug;
};

export function ChapterQuiz({ quiz, chapterSlug }: ChapterQuizProps) {
  const { markQuestionCorrect, isQuestionCorrect, isComplete } = useProgress();
  const chapterComplete = isComplete(chapterSlug);
  const total = quiz.questions.length;
  const lastIndex = total - 1;

  const [selectedIds, setSelectedIds] = useState<Array<string | null>>(() =>
    quiz.questions.map(() => null),
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const questionShellRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedIds((prev) =>
      selectionsAfterProgress(
        quiz.questions,
        prev,
        quiz.questions.map((_, index) => isQuestionCorrect(chapterSlug, index)),
      ),
    );
  }, [chapterSlug, isQuestionCorrect, quiz.questions]);

  useEffect(() => {
    const firstOpen = quiz.questions.findIndex(
      (_, index) => !isQuestionCorrect(chapterSlug, index),
    );
    setActiveIndex(firstOpen === -1 ? Math.max(0, lastIndex) : firstOpen);
    // Only re-seed the mobile pager when the chapter changes — not after each answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chapterSlug is the intentional trigger
  }, [chapterSlug]);

  function goToQuestion(next: number) {
    setActiveIndex(next);
    requestAnimationFrame(() => {
      questionShellRef.current?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    });
  }

  const correctOnPage = correctAnswerCount(
    selectedIds,
    quiz.questions.map((question) => question.correctOptionId),
  );

  return (
    <section className="section-y relative flex w-full flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-surface-raised p-3 text-body shadow-card sm:gap-5 sm:p-5 lg:p-6">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent"
        aria-hidden
      />
      <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-card sm:gap-4 sm:p-5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand-text sm:size-11">
          <CircleHelpIcon
            className="size-5 sm:size-6"
            strokeWidth={1.75}
            aria-hidden
          />
        </span>
        <div className="min-w-0">
          <h2 className="text-title font-semibold">Quick check</h2>
          <p className="mt-1 text-sm text-muted-foreground sm:mt-1.5 sm:text-[length:inherit]">
            {total > 1
              ? `Each correct answer adds to your quiz progress. Answer all ${total} to finish this chapter.`
              : "Answer the question to finish this chapter."}
          </p>
        </div>
      </div>

      <div ref={questionShellRef} className="flex min-h-0 flex-1 flex-col gap-3 sm:gap-5">
        {quiz.questions.map((question, index) => (
          <QuizQuestionBlock
            key={`${chapterSlug}-${index}`}
            index={index}
            total={total}
            question={question}
            selectedId={selectedIds[index] ?? null}
            lockedCorrect={isQuestionCorrect(chapterSlug, index)}
            chapterComplete={chapterComplete}
            mobileActive={index === activeIndex}
            onSelect={(optionId) => {
              setSelectedIds((prev) => applySelection(prev, index, optionId));
              if (recordsProgress(optionId, question.correctOptionId)) {
                markQuestionCorrect(chapterSlug, index);
              }
            }}
            onRetry={() => {
              setSelectedIds((prev) => clearSelection(prev, index));
            }}
          />
        ))}
      </div>

      {total > 1 ? (
        <div className="flex items-center justify-between gap-3 sm:hidden">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous question"
            disabled={activeIndex === 0}
            onClick={() => goToQuestion(Math.max(0, activeIndex - 1))}
          >
            <ChevronLeftIcon className="size-5" aria-hidden />
          </Button>
          <p className="caption font-medium text-muted-foreground tabular-nums">
            {activeIndex + 1} of {total}
          </p>
          <Button
            type="button"
            variant={activeIndex === lastIndex ? "outline" : "default"}
            size="icon"
            aria-label="Next question"
            disabled={activeIndex === lastIndex}
            onClick={() => goToQuestion(Math.min(lastIndex, activeIndex + 1))}
          >
            <ChevronRightIcon className="size-5" aria-hidden />
          </Button>
        </div>
      ) : null}

      {showQuizProgress(correctOnPage, total, chapterComplete) ? (
        <div className="flex justify-center border-t border-border pt-3 sm:pt-4">
          <CourseProgress />
        </div>
      ) : null}
    </section>
  );
}

type QuizQuestionBlockProps = {
  index: number;
  total: number;
  question: QuizQuestion;
  selectedId: string | null;
  lockedCorrect: boolean;
  chapterComplete: boolean;
  mobileActive: boolean;
  onSelect: (optionId: string) => void;
  onRetry: () => void;
};

/** Selection + roving-focus state shared by the radiogroup and each option. */
type QuizOptionControls = {
  selectedId: string | null;
  answered: boolean;
  locked: boolean;
  focusIndex: number;
  optionRefs: MutableRefObject<Array<HTMLButtonElement | null>>;
  onSelect: (optionId: string) => void;
  onFocusIndex: (index: number) => void;
};

function QuizQuestionBlock({
  index,
  total,
  question,
  selectedId,
  lockedCorrect,
  chapterComplete,
  mobileActive,
  onSelect,
  onRetry,
}: QuizQuestionBlockProps) {
  const questionId = useId();
  const feedbackId = `${questionId}-feedback`;
  const [focusIndex, setFocusIndex] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const attempt = questionAttempt({
    selectedId,
    correctOptionId: question.correctOptionId,
    storedCorrect: lockedCorrect,
    chapterComplete,
    explanation: question.explanation,
  });
  const { answered, isCorrect, locked, feedback } = attempt;
  const controls: QuizOptionControls = {
    selectedId,
    answered,
    locked,
    focusIndex,
    optionRefs,
    onSelect,
    onFocusIndex: setFocusIndex,
  };

  function focusOption(nextIndex: number) {
    const next = Math.max(0, Math.min(question.options.length - 1, nextIndex));
    setFocusIndex(next);
    optionRefs.current[next]?.focus();
  }

  const shellClass = locked
    ? "border-success/30"
    : answered && !isCorrect
      ? "border-destructive/30"
      : "border-border";

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-background/40 p-3 transition-colors sm:p-5",
        shellClass,
        mobileActive
          ? "max-sm:flex max-sm:max-h-[calc(100dvh-10.5rem)] max-sm:overflow-y-auto"
          : "max-sm:hidden",
      )}
    >
      <QuizQuestionHeader
        index={index}
        total={total}
        questionId={questionId}
        question={question.question}
        locked={locked}
      />
      <QuizRadiogroup
        questionId={questionId}
        feedbackId={feedbackId}
        question={question}
        controls={controls}
        onMoveFocus={focusOption}
      />
      <QuizFeedback
        feedbackId={feedbackId}
        answered={answered}
        isCorrect={isCorrect}
        feedback={feedback}
      />
      {attempt.showRetry ? (
        <Button
          type="button"
          variant="outline"
          size="default"
          className="mt-3 sm:mt-4"
          icon={RotateCcwIcon}
          onClick={() => {
            onRetry();
            focusOption(focusIndex);
          }}
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}

function QuizRadiogroup({
  questionId,
  feedbackId,
  question,
  controls,
  onMoveFocus,
}: {
  questionId: string;
  feedbackId: string;
  question: QuizQuestion;
  controls: QuizOptionControls;
  onMoveFocus: (index: number) => void;
}) {
  const { answered, locked, focusIndex, onSelect } = controls;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (locked) return;
    const action = rovingKeyAction(
      event.key,
      focusIndex,
      question.options.length,
      { selectOnEnter: true },
    );
    if (action.type === "none") return;
    event.preventDefault();
    if (action.type === "move") {
      onMoveFocus(action.index);
      return;
    }
    const option = question.options[action.index];
    if (option) onSelect(option.id);
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={questionId}
      aria-describedby={answered ? feedbackId : undefined}
      aria-disabled={locked || undefined}
      className="mt-3 flex flex-col gap-2 sm:mt-4 sm:gap-2.5"
      onKeyDown={handleKeyDown}
    >
      {question.options.map((option, optionIndex) => (
        <QuizOptionButton
          key={option.id}
          option={option}
          optionIndex={optionIndex}
          correctOptionId={question.correctOptionId}
          controls={controls}
        />
      ))}
    </div>
  );
}

const OPTION_MARK = {
  correct: "border-success/40 bg-success/15 text-success",
  incorrect: "border-destructive/40 bg-destructive/15 text-destructive",
  idle: "border-border bg-surface-raised text-muted-foreground group-hover/answer:border-brand/40 group-hover/answer:text-brand-text",
} as const;

function QuizQuestionHeader({
  index,
  total,
  questionId,
  question,
  locked,
}: {
  index: number;
  total: number;
  questionId: string;
  question: string;
  locked: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5 sm:gap-3">
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-lg border caption font-semibold tabular-nums sm:size-8",
          locked
            ? "border-success/30 bg-success/10 text-success"
            : "border-brand/30 bg-brand/10 text-brand-text",
        )}
        aria-hidden
      >
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        {total > 1 ? (
          <p className="caption font-medium text-muted-foreground max-sm:sr-only">
            Question {index + 1} of {total}
          </p>
        ) : null}
        <p
          id={questionId}
          className={cn(
            "font-medium text-foreground text-pretty",
            total > 1 && "sm:mt-1",
          )}
        >
          {question}
        </p>
      </div>
    </div>
  );
}

function QuizOptionButton({
  option,
  optionIndex,
  correctOptionId,
  controls,
}: {
  option: QuizQuestion["options"][number];
  optionIndex: number;
  correctOptionId: string;
  controls: QuizOptionControls;
}) {
  const { selectedId, answered, locked, focusIndex, optionRefs, onSelect, onFocusIndex } =
    controls;
  const isSelected = selectedId === option.id;
  const isAnswer = option.id === correctOptionId;
  const state = optionState({ answered, isSelected, isAnswer });

  return (
    <button
      ref={(node) => {
        optionRefs.current[optionIndex] = node;
      }}
      type="button"
      role="radio"
      tabIndex={locked ? -1 : focusIndex === optionIndex ? 0 : -1}
      aria-checked={isSelected}
      disabled={locked}
      onClick={() => {
        onSelect(option.id);
        onFocusIndex(optionIndex);
      }}
      onFocus={() => onFocusIndex(optionIndex)}
      className={quizOptionVariants({ state })}
    >
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-lg border caption font-semibold uppercase transition-colors sm:size-7",
          OPTION_MARK[state],
        )}
        aria-hidden
      >
        {option.id}
      </span>
      <span className="min-w-0 flex-1 text-sm leading-snug sm:text-[length:inherit] sm:leading-[inherit]">
        {option.text}
      </span>
      {state === "correct" ? (
        <CheckIcon className="size-4 shrink-0 text-success sm:size-5" aria-hidden />
      ) : null}
      {state === "incorrect" ? (
        <XIcon className="size-4 shrink-0 text-destructive sm:size-5" aria-hidden />
      ) : null}
      {answered && isAnswer ? (
        <span className="sr-only"> Correct answer</span>
      ) : null}
    </button>
  );
}

function QuizFeedback({
  feedbackId,
  answered,
  isCorrect,
  feedback,
}: {
  feedbackId: string;
  answered: boolean;
  isCorrect: boolean;
  feedback: string;
}) {
  return (
    <div
      id={feedbackId}
      role="status"
      aria-live="polite"
      className={
        answered
          ? quizFeedbackVariants({
              state: isCorrect ? "correct" : "incorrect",
            })
          : "sr-only"
      }
    >
      {answered ? (
        isCorrect ? (
          <CheckIcon className="mt-0.5 size-4 shrink-0 sm:size-5" aria-hidden />
        ) : (
          <XIcon className="mt-0.5 size-4 shrink-0 sm:size-5" aria-hidden />
        )
      ) : null}
      <span className="text-pretty">{feedback}</span>
    </div>
  );
}
