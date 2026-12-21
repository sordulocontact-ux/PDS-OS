// The types of the question panel's model (./panel.ts): the panel's own
// draft, what a gesture records, the rows and the pencil line. Import-free
// but types.

import type { TalkOptionIcon, TalkValue } from "./types";

/** The panel's own state for the question open: its step, what is checked,
 * the measure being said, the deadline being said. Never recorded. */
export type TalkDraft = {
  sub: number;
  picks: string[];
  metric: string;
  target: string;
  period: string;
  // « Ajouter une autre mesure » (by « Modifier » only).
  adding: boolean;
  deadlineKind: string | null;
  deadlineLabel: string | null;
};

/** What a gesture records. */
export type TalkAnswer =
  | TalkValue
  | {
      kind: "deadline";
      deadlineKind: string;
      label: string | null;
      date: string;
    };

export type PanelAct =
  | { type: "answer"; answer: TalkAnswer }
  // The current answer chosen again: nothing written.
  | { type: "keep" }
  | { type: "toggle"; value: string }
  | { type: "validate" }
  // A step inside the question (measure, deadline).
  | { type: "draft"; patch: Partial<TalkDraft> };

export type PanelRowModel = {
  key: string;
  label: string;
  sub: string | null;
  // The current answer: the focus lands on it.
  current: boolean;
  // A checkbox row (multi), checked or not; null otherwise.
  checked: boolean | null;
  // « Valider (n) ».
  strong: boolean;
  // The icon its option brings, when it has one.
  icon?: TalkOptionIcon;
  act: PanelAct;
};

export type PencilMode =
  | "answer"
  | "add"
  | "addPick"
  | "metric"
  | "target"
  | "period"
  | "deadlineWhat"
  | "deadlineDate";

export type PanelModel = {
  title: string;
  example: string | null;
  rows: PanelRowModel[];
  pencil: {
    kind: "text" | "number" | "money" | "date";
    placeholder: string;
    mode: PencilMode;
    value: string;
  } | null;
  step: { index: number; count: number } | null;
};
