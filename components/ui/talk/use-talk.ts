"use client";

import { useState } from "react";

import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { pickable, sameValue, talkState } from "@/lib/brief-talk/engine";
import {
  seedDraft,
  type PanelAct,
  type TalkAnswer,
  type TalkDraft,
} from "@/lib/brief-talk/panel";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import type { WriteResult } from "@/lib/utils/write-result";

const group = new Intl.NumberFormat("fr-FR");

/** What the panel shows besides the engine's state, never recorded: a
 * topic to choose (« Corriger… », « Modifier »), a question opened out of
 * its turn (a bubble, a line of the Brief, ‹), the panel folded. */
type Override =
  | { mode: "pick"; all: boolean }
  | { mode: "fix"; key: string }
  | { mode: "prev"; key: string }
  // A required question asked again, chosen by « Passer » among those still
  // missing.
  | { mode: "repose"; key: string }
  // The recap shown again (« Précédente » from the first question, tiles).
  | { mode: "recap" };

export type TalkHandlers = {
  onAnswer: (q: TalkQuestion, answer: TalkAnswer) => Promise<WriteResult>;
  onPass: (q: TalkQuestion) => Promise<WriteResult>;
  onConfirm: () => Promise<WriteResult>;
};

/**
 * The conversation's controller (proto brief-questions, version 13): the
 * engine's state from the questions recorded, plus what the panel holds
 * while the person moves in it. Every answer is recorded at the gesture
 * that gives it, by the brief's own action (`TalkHandlers`, under RLS);
 * the page comes back with the new answers and the engine moves on.
 * « Annuler » records nothing.
 */
export function useTalk(
  questions: TalkQuestion[],
  handlers: TalkHandlers,
  initialKey: string | null,
) {
  const state = talkState(questions);
  const [override, setOverride] = useState<Override | null>(
    initialKey && questions.some((q) => q.key === initialKey)
      ? { mode: "fix", key: initialKey }
      : null,
  );
  const [closed, setClosed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<{ key: string; draft: TalkDraft }>({
    key: "",
    draft: seedDraft(questions[0] ?? emptyQuestion, group.format),
  });
  // A question opened again starts from its answer, never from the step
  // it was left at.
  const fresh = () => setDrafts((d) => ({ ...d, key: "" }));
  const write = useWriteSubmit(() => {
    setOverride(null);
    setError(null);
    fresh();
  }, "");

  const byKey = (key: string) => questions.find((q) => q.key === key) ?? null;
  const shown =
    override?.mode === "fix" ||
    override?.mode === "prev" ||
    override?.mode === "repose"
      ? byKey(override.key)
      : override || state.phase !== "question"
        ? null
        : state.current;
  const draft =
    shown && drafts.key === shown.key
      ? drafts.draft
      : shown
        ? seedDraft(shown, group.format)
        : drafts.draft;
  const patch = (p: Partial<TalkDraft>) => {
    if (!shown) return;
    setError(null);
    setDrafts({ key: shown.key, draft: { ...draft, ...p } });
  };
  const back = () => {
    setOverride(null);
    setError(null);
    fresh();
  };
  const goTo = (key: string) => {
    if (!byKey(key)) return;
    // The question the conversation is at: back to it, out of the one
    // opened again (its screen as the engine shows it, « Passer » included).
    if (key === state.current?.key && !state.repose) return back();
    fresh();
    setError(null);
    setOverride({ mode: "prev", key });
  };
  const run = (task: () => Promise<WriteResult>) => {
    setError(null);
    write.run(task);
  };

  const answer = (q: TalkQuestion, a: TalkAnswer) =>
    sameValue(a, q.value) ? back() : run(() => handlers.onAnswer(q, a));

  /** A row or the pencil line chosen. */
  const act = (q: TalkQuestion, a: PanelAct, pickError: string) => {
    switch (a.type) {
      case "keep":
        return back();
      case "answer":
        return answer(q, a.answer);
      case "toggle":
        return patch({
          picks: draft.picks.includes(a.value)
            ? draft.picks.filter((p) => p !== a.value)
            : [...draft.picks, a.value],
        });
      case "validate":
        if (draft.picks.length === 0) return setError(pickError);
        return answer(q, { kind: "picks", values: draft.picks });
      case "draft":
        return patch(a.patch);
    }
  };

  /** « Passer »: recorded as passed when unanswered; else nothing changes. */
  const pass = (q: TalkQuestion) =>
    q.value === null && !q.passed ? run(() => handlers.onPass(q)) : back();

  return {
    state,
    override,
    shown,
    draft,
    closed,
    error: error ?? write.error,
    busy: write.pending,
    setError,
    act,
    pass,
    back,
    patch,
    confirm: () => run(handlers.onConfirm),
    pick: (all: boolean) => {
      setError(null);
      setOverride({ mode: "pick", all });
    },
    pickList: (all: boolean) => pickable(questions, all),
    open: (key: string) => {
      setClosed(false);
      setError(null);
      if (state.current?.key === key && !override) return;
      fresh();
      setOverride({ mode: "fix", key });
    },
    prev: () => {
      const at = shown ? state.list.indexOf(shown) : -1;
      const before = at > 0 ? state.list[at - 1] : null;
      if (before) goTo(before.key);
    },
    // A segment of the progress bar: an answered question opened again,
    // as « ‹ Précédente » does.
    goTo,
    // Asked again (no counter, « Passer » goes to the next one missing).
    reposed:
      override?.mode === "repose" || (!override && state.repose),
    nextMissing: () => {
      const all = state.missing;
      const at = shown ? all.findIndex((q) => q.key === shown.key) : -1;
      const next = all[(at + 1) % all.length];
      if (!next || next.key === shown?.key) return;
      fresh();
      setError(null);
      setOverride({ mode: "repose", key: next.key });
    },
    showRecap: () => {
      setError(null);
      setOverride({ mode: "recap" });
    },
    close: () => setClosed(true),
    reopen: () => setClosed(false),
  };
}

export type Talk = ReturnType<typeof useTalk>;

const emptyQuestion: TalkQuestion = {
  key: "",
  topic: "",
  question: "",
  example: null,
  kind: "text",
  options: [],
  noneLabel: null,
  value: null,
  text: null,
  items: null,
  phrase: null,
  quote: null,
  required: false,
  ask: false,
  fromPo: false,
  proposed: false,
  missing: false,
  passed: false,
  edited: false,
};
