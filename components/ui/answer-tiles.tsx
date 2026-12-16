"use client";

import { IconCheck } from "nucleo-sharp-essential";

import { cn } from "@/lib/utils";

export type AnswerTile = {
  key: string;
  label: string;
  // Under the label (« Vous l'avez dit », a person's role, a current answer).
  sub?: string | null;
  // What is wrong with the answer, in the warning tone under it (« Sous
  // l'objectif : au moins 50 % »).
  warn?: string | null;
  icon?: React.ReactNode;
  // Chosen (one answer) or checked (`check`): the selection's frame and its
  // mark in the corner.
  pressed?: boolean;
  // A tile to check among several (a checkbox), not a single choice.
  check?: boolean;
  // Across the grid (a long label).
  wide?: boolean;
  onSelect: () => void;
};

/** Marks a tile for the keys of the grid (digits, arrows). */
export const TILE = "data-answer-tile";

/**
 * Answers as large tiles (proto brief-questions, version 10): an icon, a
 * label, what it is (« Vous l'avez dit »), the selection's frame and a mark
 * on the tile chosen; two columns for short answers (three for people),
 * compact one-line tiles when there are many (`dense`), one column when
 * they run long. Buttons, not radios: a
 * tile is a gesture (« Oui, c'est ça », a topic), a choice kept until
 * « Continuer », or a box to check — ChoiceCards stays the radio group of a
 * form. The keys (digits, arrows) belong to the screen that holds the grid.
 */
export function AnswerTiles({
  tiles,
  label,
  columns = 2,
  dense = false,
}: {
  tiles: AnswerTile[];
  // For a screen reader: what the tiles answer.
  label: string;
  // Three for many short answers (people), two on a phone.
  columns?: 1 | 2 | 3;
  dense?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "grid gap-3 max-sm:gap-2",
        columns === 3
          ? "grid-cols-3 max-sm:grid-cols-2"
          : columns === 2
            ? "grid-cols-2"
            : "grid-cols-1",
      )}
    >
      {tiles.map((t, i) => (
        <button
          key={t.key}
          type="button"
          {...{ [TILE]: "" }}
          data-n={i + 1}
          aria-pressed={t.check ? undefined : Boolean(t.pressed)}
          role={t.check ? "checkbox" : undefined}
          aria-checked={t.check ? Boolean(t.pressed) : undefined}
          onClick={t.onSelect}
          className={cn(
            "relative flex min-w-0 cursor-pointer rounded-xl border border-[color:var(--border-default)] bg-[var(--surface-page)] text-left text-body-lg font-semibold outline-none transition-[scale,border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:border-[color:var(--border-hover)] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:transition-none",
            // Brought into view by the keys above the row docked under it.
            "scroll-mb-28",
            dense
              ? "min-h-12 items-center gap-2 px-3 py-2 text-body-md max-sm:min-h-12"
              : "min-h-24 flex-col items-start gap-3 p-4 max-sm:min-h-20 max-sm:p-3",
            t.wide && "col-span-full",
            t.pressed &&
              "border-[color:var(--selection)] bg-[var(--selection-bg)] hover:border-[color:var(--selection)]",
          )}
        >
          {t.icon && (
            <span
              aria-hidden
              className={cn(
                "grid shrink-0 place-items-center rounded-lg bg-[var(--surface-sunken)] text-foreground [&_svg]:size-4",
                dense ? "size-8" : "size-9",
              )}
            >
              {t.icon}
            </span>
          )}
          <span className="flex min-w-0 flex-col gap-0.5 pr-6 break-words">
            {t.label}
            {t.sub && (
              <span className="text-caption font-normal text-[color:var(--text-tertiary)]">
                {t.sub}
              </span>
            )}
            {t.warn && (
              <span className="text-caption font-normal text-[color:var(--tone-warning-fg)]">
                {t.warn}
              </span>
            )}
          </span>
          {t.pressed && (
            <span
              aria-hidden
              className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-[var(--selection)] text-[color:var(--text-on-dark)]"
            >
              <IconCheck className="size-3" />
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
