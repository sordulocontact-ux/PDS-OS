"use client";

import { useEffect, useId, useRef } from "react";

import { AnswerTiles, TILE } from "@/components/ui/answer-tiles";
import { isAsked } from "@/lib/brief-talk/engine";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import type { TalkScreen } from "./brief-talk-props";
import { TilesActions } from "./tiles-actions";
import { TilesField } from "./tiles-field";
import { TilesProgress } from "./tiles-progress";
import { tileIcon } from "./tile-icon";
import type { Talk } from "./use-talk";
import { useTilesStep } from "./use-tiles-step";

/**
 * One question, one screen (proto brief-questions, version 10): the thin bar
 * of segments (an answered one opens its question again), the question large, its example,
 * what is missing in red, the answers in tiles (or the field alone), and
 * the row « ‹ Précédente » · « Passer » · « Continuer ». A question in
 * steps (the measure, the deadline) shows its steps on the same screen,
 * one after the other, with their mark. A question the brief shows itself
 * (`screen`, the Brief de sortie's rétroplanning) keeps the bar, the
 * title and the row, but its content replaces the answers: no « Passer »
 * (the send needs it), no key of the screen (its own content has them),
 * « Continuer » after the screen's `check`.
 */
export function TilesQuestion({
  talk,
  q,
  screen,
  focus = true,
  before,
  w,
}: {
  talk: Talk;
  q: TalkQuestion;
  screen?: TalkScreen;
  // False for the screen a page opens on when it is not framed on opening
  // (the Brief de sortie): the page stays at its top.
  focus?: boolean;
  // What « Précédente » opens from the first question when PO has no recap
  // to show (what was decided before).
  before?: (() => void) | null;
  w: TalkWords;
}) {
  const id = useId();
  const step = useTilesStep(talk, q, w);
  const { m, rows } = step;
  const { state, override, draft } = talk;
  const fixing = override?.mode === "fix";
  const at = state.list.indexOf(q);
  const counted = !fixing && !talk.reposed && at >= 0;
  const last = talk.reposed && state.missing.length <= 1;
  const previous =
    draft.sub > 0
      ? () => talk.patch({ sub: draft.sub - 1 })
      : fixing
        ? talk.back
        : at > 0 && !talk.reposed
          ? talk.prev
          : at === 0 && state.recap.length > 0
            ? talk.showRecap
            : at === 0
              ? (before ?? null)
              : null;
  const pass = fixing || screen
    ? null
    : talk.reposed
      ? last
        ? null
        : talk.nextMissing
      : () => talk.pass(q);
  // A screen of the brief's own: it records by its own gestures; going on
  // asks its check, confirms the question when it is not yet, and closes
  // a question opened again.
  const proceed = screen
    ? () => {
        const problem = screen.check?.() ?? null;
        if (problem) return talk.setError(problem);
        if (q.value === null) screen.onContinue();
        if (override) talk.back();
      }
    : step.proceed;
  const short = rows.every((r) => r.label.length <= 28);
  // Many short answers in a dense grid, so the question, its answers and
  // the row fit on a screen: people on three columns (two on a phone),
  // boxes and longer lists on two.
  const tileCount = rows.length + (m.pencil && q.kind !== "multi" ? 1 : 0);
  const dense = q.kind === "person" || q.kind === "multi" || tileCount > 4;
  const columns = q.kind === "person" ? 3 : short || dense ? 2 : 1;

  // The screen opened (keyed by the controller): the focus on the tile
  // chosen or checked, else the first tile, else the field — never
  // scrolling the page.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus || screen) return;
    const el = root.current;
    const target =
      el?.querySelector<HTMLElement>(
        `[${TILE}][aria-pressed="true"], [${TILE}][aria-checked="true"]`,
      ) ??
      el?.querySelector<HTMLElement>(`[${TILE}]`) ??
      el?.querySelector<HTMLElement>("input, textarea");
    target?.focus({ preventScroll: true });
    // Once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      className="flex flex-col gap-6"
      data-tiles-question=""
      // Entrée continues, from a tile, the field or the screen itself;
      // Échap goes back (the previous step, question, or out of a change).
      onKeyDown={(e) => {
        // The brief's own screen has its own keys (its panel's fields).
        if (screen) return;
        if (e.key === "Escape" && previous) {
          e.preventDefault();
          return previous();
        }
        if (e.key !== "Enter" || e.shiftKey) return;
        const t = e.target as HTMLElement;
        if (t.tagName === "BUTTON" && !t.hasAttribute("data-answer-tile"))
          return;
        e.preventDefault();
        proceed();
      }}
    >
      {counted && (
        <TilesProgress
          list={state.list.map((x) => ({
            key: x.key,
            topic: x.topic,
            done: isAsked(x),
            // Where the conversation is: back to it from an earlier one.
            open: x === state.current,
          }))}
          current={q.key}
          label={w.tiles.progress}
          onGo={talk.goTo}
        />
      )}
      <div className="flex flex-col gap-0.5" aria-live="polite">
        <h2 className="text-display-md text-balance">{m.title}</h2>
        {m.example && (
          <p className="text-body-lg text-[color:var(--text-tertiary)]">
            {m.example}
          </p>
        )}
        {m.step && (
          <span
            role="img"
            aria-label={w.panel.step(m.step.index + 1, m.step.count)}
            className="mt-1 inline-flex gap-1"
          >
            {Array.from({ length: m.step.count }, (_, k) => (
              <i
                key={k}
                className={cn(
                  "size-1.5 rounded-full bg-[var(--border-default)]",
                  k <= (m.step?.index ?? 0) && "bg-[var(--text-primary)]",
                )}
              />
            ))}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2">
      {screen &&
        (screen.wide ? (
          // Across the page (the Planche needs its days), the bar, the title
          // and the row staying in the column (Sacha 16/12/2026: « la
          // progress bar, je veux qu'elle ait la même taille tout le
          // temps »): the column is centred in BriefTalkTiles' container.
          <div className="ml-[calc(50%-50cqw)] w-[100cqw] max-w-none">
            {screen.body}
          </div>
        ) : (
          screen.body
        ))}
      {!screen && rows.length > 0 && (
        <AnswerTiles
          label={m.title}
          columns={columns}
          dense={dense}
          tiles={[
            ...rows.map((r) => ({
              key: r.key,
              label: r.label,
              sub: r.sub,
              icon: tileIcon(q, r, draft.sub),
              check: r.checked !== null,
              pressed: r.checked ?? step.selected === r.key,
              onSelect: () => step.choose(r),
            })),
            ...(m.pencil && q.kind !== "multi"
              ? [
                  {
                    key: "other",
                    label: w.tiles.other,
                    icon: tileIcon(q, "other"),
                    pressed: step.open,
                    onSelect: step.toggleField,
                  },
                ]
              : []),
          ]}
        />
      )}
      {!screen && m.pencil && (step.fieldShown || q.kind === "multi") && (
        <TilesField
          key={step.screen}
          pencil={m.pencil}
          id={`${id}-field`}
          value={step.value}
          onChange={step.setValue}
          invalid={Boolean(talk.error)}
          errorId={`${id}-error`}
          onAdd={q.kind === "multi" ? step.addPick : undefined}
          w={w}
        />
      )}
      {/* The message's place is kept: nothing moves when it shows. */}
      <p
        id={`${id}-error`}
        role="alert"
        className="min-h-5 text-body-sm font-semibold text-[color:var(--error)]"
      >
        {talk.error}
      </p>
      </div>
      <TilesActions
        onPrevious={previous}
        onPass={pass}
        onNext={proceed}
        nextLabel={
          q.kind === "multi" && draft.picks.length > 0
            ? w.tiles.nextCount(draft.picks.length)
            : undefined
        }
        busy={talk.busy}
        w={w}
      />
    </div>
  );
}
