"use client";

import { useRef } from "react";

import { TILE } from "@/components/ui/answer-tiles";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import type { BriefTalkLookProps } from "./brief-talk-props";
import { PoText } from "./po-text";
import { TilesQuestion } from "./tiles-question";
import { TilesPick, TilesPreface, TilesRecap } from "./tiles-recap";
import { useTilesFrame } from "./use-tiles-frame";

const w = talkWords;

/** Digits choose a tile, arrows move in the grid (two columns at most). */
function gridKeys(e: React.KeyboardEvent<HTMLElement>) {
  const t = e.target as HTMLElement;
  if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)
    return;
  const tiles = [
    ...e.currentTarget.querySelectorAll<HTMLElement>(`[${TILE}]`),
  ];
  if (/^[1-9]$/.test(e.key)) {
    const tile = tiles[Number(e.key) - 1];
    if (!tile) return;
    e.preventDefault();
    tile.click();
    tile.focus();
    return;
  }
  const at = tiles.indexOf(t);
  if (at < 0) return;
  const grid = t.parentElement;
  const cols =
    grid && getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  const step = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: cols || 1,
    ArrowUp: -(cols || 1),
  }[e.key];
  if (!step) return;
  e.preventDefault();
  tiles[Math.min(tiles.length - 1, Math.max(0, at + step))]?.focus();
}

/**
 * The presentation in tiles of a brief (proto brief-questions, version 10,
 * Sacha 14/12/2026: « essaie de coder les tuiles »), in the page, from its
 * top: one screen at a time in a readable column aligned with the page —
 * what PO understood to confirm (none: the first question at once), one
 * question per screen with its answers in tiles, then « Votre Brief est
 * prêt. », the Brief read back and the brief's own end. The same
 * controller as the conversation (`useTalk`): same questions, writes,
 * recap, « modifié », coming back where one left.
 */
export function BriefTalkTiles({
  talk,
  intro,
  lead,
  preface,
  head,
  document,
  end,
  after,
  tall = true,
  frameOnOpen,
  dockId,
}: BriefTalkLookProps) {
  const root = useRef<HTMLDivElement>(null);
  const { state, override, shown } = talk;
  const ending = state.phase === "end" && !override;
  const screen = ending
    ? "end"
    : override?.mode === "pick"
      ? `pick-${override.all}`
      : shown
        ? `${override?.mode ?? "q"}-${shown.key}-${talk.draft.sub}`
        : "recap";
  useTilesFrame(root, screen, frameOnOpen ?? tall);

  let body: React.ReactNode;
  if (ending)
    body = (
      <div className="flex flex-col gap-6">
        <h2
          data-talk-document=""
          tabIndex={-1}
          className="text-display-md outline-none"
        >
          {w.tiles.ready}
        </h2>
        {document(talk.open)}
        <div
          // Docked on a phone, unless something follows it (the planning).
          className={cn(!after && "max-sm:sticky max-sm:bottom-0 max-sm:-mx-4")}
        >
          {end(() => talk.pick(true))}
        </div>
      </div>
    );
  else if (override?.mode === "pick")
    body = <TilesPick talk={talk} all={override.all} w={w} />;
  else if (shown) body = <TilesQuestion key={screen} talk={talk} q={shown} w={w} />;
  else body = <TilesRecap talk={talk} intro={intro} preface={preface} w={w} />;

  const column = (
    <div
      ref={root}
      id={dockId}
      tabIndex={dockId ? -1 : undefined}
      onKeyDown={gridKeys}
      className={cn(
        "flex w-full min-w-0 flex-col gap-6 outline-none",
        // A readable column for the questions; the Brief read back wider.
        ending ? "max-w-3xl" : "max-w-xl",
      )}
    >
      {lead && <PoText size="md">{lead}</PoText>}
      {/* Nothing understood to confirm: what the Cadrage decided stays in
          view above the first question (the Brief de sortie). */}
      {preface &&
        state.recap.length === 0 &&
        shown &&
        !override &&
        state.list.indexOf(shown) === 0 && (
          <TilesPreface preface={preface} w={w} />
        )}
      {body}
    </div>
  );
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* « Dicter ou coller des notes »: one place on every screen, at the
          right of the widest column (the Brief read back's). */}
      {head && <div className="flex w-full max-w-3xl justify-end">{head}</div>}
      {column}
      {ending && after ? <div className="pt-2">{after}</div> : null}
    </div>
  );
}
