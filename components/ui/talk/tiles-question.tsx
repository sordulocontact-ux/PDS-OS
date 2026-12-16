"use client";

import { useEffect, useId, useRef } from "react";

import { AnswerTiles, TILE } from "@/components/ui/answer-tiles";
import { isAsked } from "@/lib/brief-talk/engine";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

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
 * one after the other, with their mark.
 */
export function TilesQuestion({
  talk,
  q,
  w,
}: {
  talk: Talk;
  q: TalkQuestion;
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
            : null;
  const pass = fixing
    ? null
    : talk.reposed
      ? last
        ? null
        : talk.nextMissing
      : () => talk.pass(q);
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
    const el = root.current;
    const target =
      el?.querySelector<HTMLElement>(
        `[${TILE}][aria-pressed="true"], [${TILE}][aria-checked="true"]`,
      ) ??
      el?.querySelector<HTMLElement>(`[${TILE}]`) ??
      el?.querySelector<HTMLElement>("input, textarea");
    target?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={root}
      className="flex flex-col gap-6"
      data-tiles-question=""
      // Entrée continues, from a tile, the field or the screen itself;
      // Échap goes back (the previous step, question, or out of a change).
      onKeyDown={(e) => {
        if (e.key === "Escape" && previous) {
          e.preventDefault();
          return previous();
        }
        if (e.key !== "Enter" || e.shiftKey) return;
        const t = e.target as HTMLElement;
        if (t.tagName === "BUTTON" && !t.hasAttribute("data-answer-tile"))
          return;
        e.preventDefault();
        step.proceed();
      }}
    >
      {counted && (
        <TilesProgress
          list={state.list.map((x) => ({
            key: x.key,
            topic: x.topic,
            done: isAsked(x),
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
      {rows.length > 0 && (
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
      {m.pencil && (step.fieldShown || q.kind === "multi") && (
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
        onNext={step.proceed}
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
