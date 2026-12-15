// The pencil line of the question panel sent (Entrée, « Répondre »), and
// the measure recorded at its third step (proto brief-questions, version
// 13). Pure, import-free but types: `pnpm test` runs it as is
// (scripts/brief-talk.test.mjs).

import type { TalkWords } from "../i18n/fr/brief-talk";
import type { PanelAct, PencilMode, TalkDraft } from "./panel-types";
import type { TalkMeasure, TalkQuestion, TalkValue } from "./types";

const measuresOf = (v: TalkValue | null): TalkMeasure[] =>
  v?.kind === "measures" ? v.measures : [];
const numberOf = (s: string) =>
  Number(s.replace(/[\s\u00a0\u202f]/g, "").replace(",", "."));

/** The measures recorded at the third step: the first one replaced, or one
 * more (« Ajouter une autre mesure »); the same as now writes nothing. */
export function measureAnswer(
  q: TalkQuestion,
  d: TalkDraft,
  period: string,
): PanelAct {
  const now = measuresOf(q.value);
  const one = {
    target: Math.round(numberOf(d.target)),
    metric: d.metric.trim(),
    period: period.trim(),
  };
  const measures = d.adding ? [...now, one] : [one, ...now.slice(1)];
  return JSON.stringify(measures) === JSON.stringify(now)
    ? { type: "keep" }
    : { type: "answer", answer: { kind: "measures", measures } };
}

/**
 * The pencil line sent (Entrée, « Répondre »): what it records or the step
 * it opens, or why it cannot (said under the line, in red).
 */
export function pencilAct(
  q: TalkQuestion,
  d: TalkDraft,
  mode: PencilMode,
  raw: string,
  w: TalkWords,
): { act: PanelAct } | { error: string } {
  const text = raw.trim();
  if (mode === "addPick") {
    if (!text) return { act: { type: "validate" } };
    return {
      act: {
        type: "draft",
        patch: { picks: d.picks.includes(text) ? d.picks : [...d.picks, text] },
      },
    };
  }
  if (!text)
    return {
      error:
        q.kind === "date" || mode === "deadlineDate"
          ? w.errors.date
          : w.errors.empty,
    };
  switch (mode) {
    case "metric":
      return { act: { type: "draft", patch: { metric: text, sub: 1 } } };
    case "target": {
      const n = numberOf(text);
      if (!(n > 0)) return { error: w.errors.number };
      return { act: { type: "draft", patch: { target: text, sub: 2 } } };
    }
    case "period":
      return { act: measureAnswer(q, d, text) };
    case "deadlineWhat":
      return {
        act: {
          type: "draft",
          patch: { deadlineKind: "other", deadlineLabel: text, sub: 2 },
        },
      };
    case "deadlineDate":
      return {
        act: {
          type: "answer",
          answer: {
            kind: "deadline",
            deadlineKind: d.deadlineKind ?? "other",
            label: d.deadlineLabel,
            date: text,
          },
        },
      };
    case "add": {
      const now = q.value?.kind === "text" ? q.value.text.trim() : "";
      return {
        act: {
          type: "answer",
          answer: { kind: "text", text: now ? `${now} ; ${text}` : text },
        },
      };
    }
    case "answer":
      if (q.kind === "money") {
        if (!(numberOf(text) > 0)) return { error: w.errors.amount };
        return {
          act: {
            type: "answer",
            answer: { kind: "money", cents: Math.round(numberOf(text) * 100) },
          },
        };
      }
      if (q.kind === "date")
        return {
          act: { type: "answer", answer: { kind: "date", date: text } },
        };
      return { act: { type: "answer", answer: { kind: "text", text } } };
  }
}
