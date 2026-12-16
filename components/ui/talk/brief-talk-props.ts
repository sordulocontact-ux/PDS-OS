import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";

import type { Talk, TalkHandlers } from "./use-talk";

/** What a brief gives its conversation, whatever its presentation. */
export type BriefTalkProps = {
  questions: TalkQuestion[];
  handlers: TalkHandlers;
  // Where what PO understood comes from (the opening sentence).
  intro: TalkOrigin;
  // Said first (a change asked by the direction).
  lead?: string | null;
  // Said before the recap: what was decided before (« Décidé au Cadrage »).
  preface?: {
    title: string;
    items: Array<{ key: string; topic: string; text: string }>;
  } | null;
  // At the top of the column (« Dicter ou coller des notes »).
  head?: React.ReactNode;
  // A question opened on arrival (?ligne=).
  initialKey?: string | null;
  document: (open: (key: string) => void) => React.ReactNode;
  end: (modify: () => void) => React.ReactNode;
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
