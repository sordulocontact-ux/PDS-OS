"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** What the bar needs of a question: its key, its topic (the tooltip) and
 * whether it is answered (a Cadrage question, a term of a deal). */
export type ProgressSegment = { key: string; topic: string; done: boolean };

/** The thin bar of segments above a question (Sacha 16/12/2026, Figma
 * « Barre de progression », variant C): one segment per question, the width
 * of the column; answered in ink, the current one in the selection. An
 * answered segment is a button that opens its question again, its topic in
 * a tooltip; the questions to come are not. No « Question 1 sur n »: the
 * bar says it. */
export function TilesProgress({
  list,
  current,
  label,
  onGo,
}: {
  list: ProgressSegment[];
  current: string;
  label: (i: number, n: number) => string;
  onGo: (key: string) => void;
}) {
  return (
    <ol className="flex gap-1">
      {list.map((x, i) => {
        const here = x.key === current;
        const go = x.done && !here;
        const bar = (
          <i
            aria-hidden
            className={cn(
              "block h-[3px] w-full rounded-full bg-[var(--border-hairline)] transition-[height] duration-150",
              x.done && "bg-[var(--text-primary)]",
              here && "bg-[var(--selection)]",
              go &&
                "group-hover/seg:h-[5px] group-focus-visible/seg:h-[5px]",
            )}
          />
        );
        return (
          <li key={x.key} className="flex-1">
            {go ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={() => onGo(x.key)}
                      aria-label={`${label(i + 1, list.length)} : ${x.topic}`}
                      className="group/seg flex h-4 w-full cursor-pointer items-center rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--selection)]"
                    >
                      {bar}
                    </button>
                  }
                />
                <TooltipContent side="top" sideOffset={4}>
                  {x.topic}
                </TooltipContent>
              </Tooltip>
            ) : (
              <span
                aria-current={here ? "step" : undefined}
                aria-label={
                  here ? `${label(i + 1, list.length)} : ${x.topic}` : undefined
                }
                className="flex h-4 w-full items-center"
              >
                {bar}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
