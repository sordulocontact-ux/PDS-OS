"use client";

import { useRef, useState } from "react";

import { TILE } from "@/components/ui/answer-tiles";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import type { BriefTalkLookProps } from "./brief-talk-props";
import { PoText } from "./po-text";
import { TilesDecided } from "./tiles-decided";
import { TilesQuestion } from "./tiles-question";
import { TilesPick, TilesRecap } from "./tiles-recap";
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
 * what was decided before when the brief has some (`preface`, the Brief de
 * sortie, 16/12/2026: one screen, one answer, while no question is answered
 * or passed), what PO understood to confirm (none: the first question at
 * once), one question per screen with its answers in tiles — or the brief's
 * own screen (`screens`, its content across the page when it asks, the
 * column kept: Sacha 16/12/2026) — then « Votre Brief est
 * prêt. », the Brief read back and the brief's own end. The same
 * controller as the conversation (`useTalk`): same questions, writes,
 * recap, « modifié », coming back where one left.
 */
export function BriefTalkTiles({
  talk,
  intro,
  lead,
  preface,
  screens,
  document,
  end,
  after,
  tall = true,
  frameOnOpen,
  dockId,
}: BriefTalkLookProps) {
  const root = useRef<HTMLDivElement>(null);
  const { state, override, shown } = talk;
  // What was decided before: derived on arrival from what is answered,
  // never recorded (a reload before any answer shows it again).
  const [decided, setDecided] = useState(
    () =>
      Boolean(preface && preface.items.length > 0) &&
      !override &&
      state.phase !== "end" &&
      state.asked.length === 0,
  );
  const ending = state.phase === "end" && !override;
  const screen = decided
    ? "decided"
    : ending
      ? "end"
      : override?.mode === "pick"
        ? `pick-${override.all}`
        : shown
          ? `${override?.mode ?? "q"}-${shown.key}-${talk.draft.sub}`
          : "recap";
  const framed = frameOnOpen ?? tall;
  useTilesFrame(root, screen, framed);
  // The screen the page opened on is not focused when the page is not
  // framed on opening: it stays at its top.
  const [opening] = useState(screen);
  const own = shown && !decided ? screens?.[shown.key] : undefined;

  let body: React.ReactNode;
  if (decided && preface)
    body = (
      <TilesDecided
        preface={preface}
        onDone={() => setDecided(false)}
        w={w}
      />
    );
  else if (ending)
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
  else if (shown)
    body = (
      <TilesQuestion
        key={screen}
        talk={talk}
        q={shown}
        screen={own}
        focus={framed || screen !== opening}
        before={
          preface && preface.items.length > 0 ? () => setDecided(true) : null
        }
        w={w}
      />
    );
  else body = <TilesRecap talk={talk} intro={intro} w={w} />;

  const column = (
    <div
      ref={root}
      id={dockId}
      tabIndex={dockId ? -1 : undefined}
      onKeyDown={gridKeys}
      className={cn(
        "mx-auto flex w-full min-w-0 flex-col gap-6 outline-none",
        // A readable column for the questions, the same width on every
        // question (a brief's own screen included: only its content
        // leaves it, TilesQuestion); the Brief read back wider.
        ending ? "max-w-3xl" : "max-w-xl",
      )}
    >
      {lead && <PoText size="md">{lead}</PoText>}
      {body}
    </div>
  );
  return (
    // The page's width, read by a brief's own wide screen (`@container`).
    <div className="@container flex min-w-0 flex-col gap-6">
      {column}
      {ending && after ? <div className="mx-auto w-full max-w-3xl pt-2">{after}</div> : null}
    </div>
  );
}
