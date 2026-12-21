"use client";

import { createElement } from "react";

import { isAsked } from "@/lib/brief-talk/engine";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { TalkOpening } from "./brief-talk-props";
import { TilesProgress, type ProgressSegment } from "./tiles-progress";
import type { Talk } from "./use-talk";

// The segments of the screens before the questions (never a question key).
export const OPENING_KEY = "__opening";
export const DECIDED_KEY = "__decided";
export const RECAP_KEY = "__recap";

/**
 * The bar of segments of a brief in tiles: one per question (the Cadrage),
 * and, when the brief has screens of its own before them (the Stratégie,
 * Sacha 17/12/2026: « Démarrer », then « Décidé au Cadrage »), one for each
 * of these and one for what PO understood, so the bar is the same on every
 * screen of the way. While the first step is not done, nothing past it
 * opens. `current`: the segment of the screen shown.
 */
export function tilesBar({
  talk,
  opening,
  decidedTopic,
  decided,
  onGo,
  w,
}: {
  talk: Talk;
  opening?: TalkOpening | null;
  // What was decided before, when the brief has that screen.
  decidedTopic: string | null;
  // That screen shown now.
  decided: boolean;
  onGo: (key: string) => void;
  w: TalkWords;
}) {
  const { state } = talk;
  const locked = Boolean(opening && !opening.done);
  const lead = Boolean(opening) || decidedTopic !== null;
  const list: ProgressSegment[] = [
    ...(opening
      ? [{ key: OPENING_KEY, topic: opening.topic, done: opening.done }]
      : []),
    ...(decidedTopic !== null
      ? [{ key: DECIDED_KEY, topic: decidedTopic, done: !locked && !decided }]
      : []),
    ...(lead && state.recap.length > 0
      ? [
          {
            key: RECAP_KEY,
            topic: w.tiles.recapTopic,
            done: !locked && state.recapConfirmed,
            open: !locked && state.phase === "recap",
          },
        ]
      : []),
    ...state.list.map((x) => ({
      key: x.key,
      topic: x.topic,
      done: !locked && isAsked(x),
      // Where the conversation is: back to it from an earlier screen.
      open: !locked && x === state.current,
    })),
  ];
  const barAt = (current: string) =>
    createElement(TilesProgress, {
      list,
      current,
      label: w.tiles.progress,
      onGo,
    });
  return barAt;
}
