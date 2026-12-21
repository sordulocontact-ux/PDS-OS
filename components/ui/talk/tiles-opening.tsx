"use client";

import { createContext, useContext } from "react";

import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { TalkOpening } from "./brief-talk-props";
import { TilesActions } from "./tiles-actions";

/** « Continuer » from the brief's first step once done, for a gesture of
 * its own content (« Commencer directement » chosen again): null outside
 * the step. */
const OpeningClose = createContext<(() => void) | null>(null);

export const useTalkOpeningClose = () => useContext(OpeningClose);

/**
 * The brief's own first step in tiles (the Stratégie's « Démarrer », Sacha
 * 17/12/2026), as a question: the bar, the title, the brief's content (its
 * tiles, the call prepared then held). Not done, it is the screen and its
 * content moves on by itself (no row); done and opened again, the row
 * « Continuer » leads back to the brief.
 */
export function TilesOpening({
  opening,
  bar,
  onClose,
  w,
}: {
  opening: TalkOpening;
  bar: React.ReactNode;
  onClose: () => void;
  w: TalkWords;
}) {
  return (
    <OpeningClose.Provider value={opening.done ? onClose : null}>
      <div className="flex flex-col gap-6" data-tiles-question="">
        {bar}
        <h2 className="text-display-md text-balance">{opening.title}</h2>
        <div className="flex min-w-0 flex-col gap-5">{opening.body}</div>
        {opening.done && (
          <TilesActions onNext={onClose} busy={false} w={w} />
        )}
      </div>
    </OpeningClose.Provider>
  );
}
