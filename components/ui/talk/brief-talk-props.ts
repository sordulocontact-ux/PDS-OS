import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";

import type { Talk, TalkHandlers } from "./use-talk";

/** A question shown by the brief itself instead of answers in tiles (the
 * Brief de sortie's rétroplanning: the Planche, at the column's width like
 * every question: Sacha 17/12/2026), by question key. `body` records by
 * its own gestures; « Continuer » asks `check` first (a message says what
 * holds it back), then `onContinue`. Tiles presentation only. */
export type TalkScreen = {
  body: React.ReactNode;
  check?: () => string | null;
  onContinue: () => void;
};

/** The brief's own first step, before what was decided (the Stratégie's
 * « Démarrer »: prepare an exchange or start directly, Sacha 17/12/2026),
 * the first segment of the bar. Shown, and nothing past it reachable,
 * while it is not `done`; done, opened again by its segment (or on
 * arrival, `shown`), « Continuer » back to the brief. `body` records by
 * its own gestures (its tiles, the call). Tiles presentation only. */
export type TalkOpening = {
  topic: string;
  title: string;
  done: boolean;
  shown?: boolean;
  body: React.ReactNode;
};

/** What a brief gives its conversation, whatever its presentation. */
export type BriefTalkProps = {
  questions: TalkQuestion[];
  handlers: TalkHandlers;
  // Where what PO understood comes from (the opening sentence).
  intro: TalkOrigin;
  // Said first (a change asked by the direction).
  lead?: string | null;
  // What was decided before (« Décidé au Cadrage »): read above the recap
  // in the conversation; in tiles, a first screen of its own, one answer
  // « Oui, c'est ça », shown while no question is answered or passed.
  preface?: {
    title: string;
    items: Array<{ key: string; topic: string; text: string }>;
  } | null;
  // Questions shown by the brief itself (tiles only).
  screens?: Record<string, TalkScreen>;
  // The brief's own first step (tiles only).
  opening?: TalkOpening | null;
  // A question opened on arrival (?ligne=).
  initialKey?: string | null;
  // `modify`: « Modifier », on the Brief read back (its card's corner).
  document: (
    open: (key: string) => void,
    modify: () => void,
  ) => React.ReactNode;
  // The row under it (the send); null: nothing.
  end: () => React.ReactNode;
  // What follows the end, full width, shown only once the questions are
  // answered (the Brief de sortie's planning and its send): nothing of it
  // while PO asks.
  after?: React.ReactNode;
  // The conversation is the page: opened on its current point. False when
  // it heads something else (the Brief de sortie's Planche).
  tall?: boolean;
  // Framed on its current point when the page opens (default: `tall`); a
  // Brief de sortie sent back by the direction opens on its end.
  frameOnOpen?: boolean;
  // The panel's place, focused when a send finds a field missing.
  dockId?: string;
};

/** A presentation: the brief's props and the shared controller. */
export type BriefTalkLookProps = Omit<
  BriefTalkProps,
  "handlers" | "initialKey"
> & { talk: Talk };
