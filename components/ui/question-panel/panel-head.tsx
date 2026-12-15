"use client";

import {
  IconChevronLeft,
  IconChevronRight,
  IconXmark,
} from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** « ‹ 1 sur 4 › »: the question's place, the arrows around it. */
export type PanelCounter = {
  text: string;
  prevLabel: string;
  nextLabel: string;
  onPrev?: () => void;
  onNext?: () => void;
};

/** A question said in steps: its dots and « ‹ Étape précédente ». */
export type PanelStep = {
  index: number;
  count: number;
  label: string;
  backLabel: string;
  onBack?: () => void;
};

/** The head of the question panel: the question large (announced when it
 * changes), its example, its steps, « ‹ n sur m › » and the cross. */
export function PanelHead({
  titleId,
  title,
  example,
  step,
  counter,
  close,
  guard,
}: {
  titleId: string;
  title: string;
  example?: string | null;
  step?: PanelStep | null;
  counter?: PanelCounter | null;
  close?: { label: string; onClick: () => void } | null;
  // Nothing while an answer is being recorded.
  guard: (fn: () => void) => () => void;
}) {
  return (
        <div className="flex items-start gap-2 pt-4 pr-1 pb-3 pl-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1" aria-live="polite">
            <p
              id={titleId}
              className="text-display-sm font-semibold text-balance max-sm:text-body-xl"
            >
              {title}
            </p>
            {example && (
              <p className="text-body-sm text-[color:var(--text-tertiary)]">
                {example}
              </p>
            )}
            {step && (
              <p className="mt-1 flex min-h-6 items-center gap-3">
                <span
                  className="inline-flex gap-1"
                  role="img"
                  aria-label={step.label}
                >
                  {Array.from({ length: step.count }, (_, k) => (
                    <i
                      key={k}
                      className={cn(
                        "size-1.5 rounded-full bg-[var(--border-default)]",
                        k <= step.index && "bg-[var(--text-primary)]",
                      )}
                    />
                  ))}
                </span>
                {step.index > 0 && step.onBack && (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={guard(step.onBack)}
                  >
                    <IconChevronLeft aria-hidden />
                    {step.backLabel}
                  </Button>
                )}
              </p>
            )}
          </div>
          {counter && (
            <div className="flex h-8 items-center text-body-sm whitespace-nowrap text-[color:var(--text-tertiary)] tabular-nums">
              <Button
                type="button"
                size="icon-sm"
                className="max-sm:size-11"
                variant="ghost"
                aria-label={counter.prevLabel}
                onClick={counter.onPrev ? guard(counter.onPrev) : undefined}
                disabled={!counter.onPrev}
              >
                <IconChevronLeft />
              </Button>
              <span>{counter.text}</span>
              <Button
                type="button"
                size="icon-sm"
                className="max-sm:size-11"
                variant="ghost"
                aria-label={counter.nextLabel}
                onClick={counter.onNext ? guard(counter.onNext) : undefined}
                disabled={!counter.onNext}
              >
                <IconChevronRight />
              </Button>
            </div>
          )}
          {close && (
            <Button
              type="button"
              size="icon-sm"
                className="max-sm:size-11"
              variant="ghost"
              aria-label={close.label}
              onClick={close.onClick}
            >
              <IconXmark />
            </Button>
          )}
        </div>
  );
}
