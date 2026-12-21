// The Brief in conversation with PO (proto brief-questions.html, version 13,
// Sacha 14/12/2026): a question in data, whatever the brief (Cadrage,
// Brief de sortie…). Each brief maps its own model to these questions
// (lib/framing/brief-talk.ts, lib/marketing/strategy/brief-talk.ts); the
// engine (./engine.ts) and the panel only read them. Import-free: `pnpm
// test` runs the engine as is (scripts/brief-talk.test.mjs).

/** How a question is answered in the panel. */
export type TalkKind =
  // A sentence (a row « Vous l'avez dit », or one's own words).
  | "text"
  // A sentence made of lines, each added in turn (« Ajouter une date à
  // éviter… »), or « Aucune ».
  | "list"
  | "date"
  // An amount: the field alone, never a figure proposed.
  | "money"
  // One answer of a closed list, or one's own (« Autre chose… »).
  | "choice"
  // Several answers of a list, plus one's own, then « Valider (n) ».
  | "multi"
  // A person chosen, never typed.
  | "person"
  // What is counted, how many, over when: three steps in the panel.
  | "measure"
  // « Non, rien de ce genre » or « Oui… », then what and the date.
  | "deadline";

/** The icon an option brings to its tile, when what it says has one
 * (otherwise the tile takes its question's). */
export type TalkOptionIcon = "calendar" | "money" | "star";

export type TalkOption = {
  value: string;
  label: string;
  sub?: string | null;
  icon?: TalkOptionIcon;
};

export type TalkMeasure = { target: number; metric: string; period: string };

/** A value as the panel pre-selects it. */
export type TalkValue =
  | { kind: "text"; text: string }
  | { kind: "date"; date: string }
  | { kind: "money"; cents: number }
  | { kind: "picks"; values: string[] }
  | { kind: "person"; id: string }
  | { kind: "measures"; measures: TalkMeasure[] }
  // An answer that says « nothing » (« Aucune », « Non, rien de ce genre »).
  | { kind: "none" };

export type TalkQuestion = {
  key: string;
  // « Le but »: the line of the recap, of « Que voulez-vous modifier ? ».
  topic: string;
  // In everyday words (« Combien d'argent pour ce projet ? »).
  question: string;
  example: string | null;
  kind: TalkKind;
  options: TalkOption[];
  // The row that answers « nothing » (list, deadline), when there is one.
  noneLabel: string | null;
  // What is recorded now, null when nothing is.
  value: TalkValue | null;
  // The same value in words (bubble, recap) and, when it holds several
  // elements, as items (a bulleted bubble).
  text: string | null;
  items: string[] | null;
  // The value inside a sentence (the recap: « La sortie : ven. 26/02/2027 »).
  phrase: string | null;
  // The words PO understood it from, when there are some.
  quote: string | null;
  required: boolean;
  // Among the questions PO asks (the required ones, then the optional
  // ones asked last); otherwise only read, changed by « Modifier ».
  ask: boolean;
  // Understood by PO (the exchange, notes, the project's creation): said
  // in the opening recap, never asked.
  fromPo: boolean;
  // Understood and not confirmed yet (« Oui, c'est ça » confirms it).
  proposed: boolean;
  // Holds the send back (computed by the brief's model, never by PO).
  missing: boolean;
  // « Passer » was recorded for it.
  passed: boolean;
  // Its answer replaced another one (« modifié »).
  edited: boolean;
};

/** Where what PO understood comes from, read by code: it says the opening
 * sentence (« J'ai écouté l'échange du … ») whatever the presentation. */
export type TalkOrigin =
  | { kind: "call"; day: string }
  | { kind: "heard" }
  | { kind: "notes" }
  | { kind: "known" }
  | { kind: "drafted" };

export type TalkPhase = "recap" | "question" | "end";

export type TalkEntry =
  // PO's opening: what it understood, then how many answers it misses.
  | {
      kind: "intro";
      items: Array<{
        key: string;
        topic: string;
        text: string;
        edited: boolean;
      }>;
      count: number;
    }
  // « Oui, c'est ça », once what PO understood is confirmed.
  | { kind: "confirmed" }
  // A question asked, and its answer (or « Je passe »).
  | {
      kind: "answer";
      key: string;
      question: string;
      text: string | null;
      items: string[] | null;
      passed: boolean;
      edited: boolean;
    }
  // A required question passed, asked again before the end.
  | { kind: "repose"; count: number }
  // « Voici le Brief. » and the Brief read back.
  | { kind: "document" };

export type TalkState = {
  phase: TalkPhase;
  recap: TalkQuestion[];
  recapConfirmed: boolean;
  // A line of the recap was corrected: « Le reste est juste ? ».
  recapCorrected: boolean;
  // The questions PO asks, in order, and those already answered or passed.
  list: TalkQuestion[];
  asked: TalkQuestion[];
  missing: TalkQuestion[];
  // The question to ask now, its place in the list (-1 outside it).
  current: TalkQuestion | null;
  index: number;
  // A required question passed, asked again: no counter.
  repose: boolean;
  // « Reprendre les questions · reste n ».
  remaining: number;
  // The thread, rebuilt from what is recorded: never a log.
  thread: TalkEntry[];
};
