"use client";

import { useState } from "react";

import { panelModel, type PanelRowModel } from "@/lib/brief-talk/panel";
import { pencilAct } from "@/lib/brief-talk/pencil";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { Talk } from "./use-talk";

type Local = {
  // The screen this state belongs to: a new screen starts afresh.
  screen: string;
  selected: string | null;
  open: boolean;
  value: string;
};

/**
 * One question's screen in tiles (proto brief-questions, version 10): the
 * same answers offered as the panel's rows (`panelModel`), a single choice
 * recorded as soon as its tile is touched (the current one already marked),
 * the pencil tile
 * that opens one's own answer under the tiles — or the field alone when
 * there is nothing to choose (a date never said, an amount, a sentence).
 * A step of the question (the measure, the deadline) and a box to check
 * act at once, as in the panel. « Continuer » records through the shared
 * controller, or says in red what is missing.
 */
export function useTilesStep(talk: Talk, q: TalkQuestion, w: TalkWords) {
  const fixing = talk.override?.mode === "fix";
  const m = panelModel(q, talk.draft, fixing, w);
  const rows = m.rows.filter((r) => !r.strong);
  const screen = `${talk.override?.mode ?? "q"}-${q.key}-${talk.draft.sub}`;
  const initial = (): Local => ({
    screen,
    selected:
      rows.find(
        (r) => r.current && (r.act.type === "answer" || r.act.type === "keep"),
      )?.key ?? null,
    open: false,
    value: m.pencil?.value ?? "",
  });
  const [stored, setStored] = useState<Local>(initial);
  const local = stored.screen === screen ? stored : initial();
  const set = (patch: Partial<Local>) => {
    talk.setError(null);
    setStored({ ...local, ...patch });
  };
  // Nothing to choose: the field alone, at once.
  const fieldAlone = Boolean(m.pencil) && rows.length === 0;
  const fieldShown = fieldAlone || (local.open && Boolean(m.pencil));
  const missing = q.required ? w.tiles.required : w.tiles.choose;

  const choose = (row: PanelRowModel) => {
    // A single choice is taken as soon as it is touched (02/01/2027).
    if (row.act.type === "answer" || row.act.type === "keep") {
      if (talk.busy) return;
      set({ selected: row.key, open: false });
    } else talk.setError(null);
    talk.act(q, row.act, w.errors.pick);
  };

  const proceed = () => {
    const typed = local.value.trim();
    if (q.kind === "multi") {
      const picks = talk.draft.picks;
      const values =
        typed && !picks.includes(typed) ? [...picks, typed] : picks;
      if (values.length === 0) return talk.setError(missing);
      return talk.act(
        q,
        { type: "answer", answer: { kind: "picks", values } },
        w.errors.pick,
      );
    }
    if (fieldShown && m.pencil && typed) {
      const result = pencilAct(q, talk.draft, m.pencil.mode, typed, w);
      if ("error" in result) return talk.setError(result.error);
      return talk.act(q, result.act, w.errors.pick);
    }
    const row = rows.find((r) => r.key === local.selected);
    if (row && !fieldShown) return talk.act(q, row.act, w.errors.pick);
    talk.setError(missing);
  };

  /** « Ajouter » beside the field of a multiple choice: one more box. */
  const addPick = () => {
    const typed = local.value.trim();
    if (!typed) return;
    talk.act(
      q,
      {
        type: "draft",
        patch: {
          picks: talk.draft.picks.includes(typed)
            ? talk.draft.picks
            : [...talk.draft.picks, typed],
        },
      },
      w.errors.pick,
    );
    set({ value: "" });
  };

  return {
    m,
    rows,
    screen,
    selected: fieldShown ? null : local.selected,
    open: local.open,
    fieldShown,
    fieldAlone,
    value: local.value,
    setValue: (value: string) => set({ value }),
    toggleField: () => set({ open: !local.open, selected: null }),
    choose,
    proceed,
    addPick,
  };
}

export type TilesStep = ReturnType<typeof useTilesStep>;
