// What the question panel shows for one question (proto brief-questions,
// version 13, c9QModel): its title, its example, its numbered rows, its
// pencil line and, for a question in steps, the step. Answers offered are
// only a closed list, what was said (« Vous l'avez dit »), or a generic
// choice; an amount is the field alone, a person is chosen. Pure,
// import-free but types: the words come in `w` (lib/i18n/fr/brief-talk.ts).

import type { TalkWords } from "../i18n/fr/brief-talk";
import { deadlineModel, measureModel } from "./panel-steps";
import type {
  PanelAct,
  PanelModel,
  PanelRowModel,
  PencilMode,
  TalkDraft,
} from "./panel-types";
import type { TalkMeasure, TalkQuestion, TalkValue } from "./types";

export type {
  PanelAct,
  PanelModel,
  PanelRowModel,
  PencilMode,
  TalkAnswer,
  TalkDraft,
} from "./panel-types";

const measuresOf = (v: TalkValue | null): TalkMeasure[] =>
  v?.kind === "measures" ? v.measures : [];

/** The draft a question opens with: its current answer pre-selected (a
 * measure opened again: Entrée three times = unchanged). */
export function seedDraft(q: TalkQuestion, group: (n: number) => string) {
  const first = measuresOf(q.value)[0];
  return {
    sub: 0,
    picks: q.value?.kind === "picks" ? [...q.value.values] : [],
    metric: first?.metric ?? "",
    target: first ? group(first.target) : "",
    period: first?.period ?? "",
    adding: false,
    deadlineKind: null,
    deadlineLabel: null,
  } satisfies TalkDraft;
}

export function panelModel(
  q: TalkQuestion,
  d: TalkDraft,
  fixing: boolean,
  w: TalkWords,
): PanelModel {
  const v = q.value;
  const m: PanelModel = {
    title: q.question,
    example: q.fromPo ? null : q.example,
    rows: [],
    pencil: null,
    step: null,
  };
  const row = (
    key: string,
    label: string,
    act: PanelAct,
    extra: Partial<PanelRowModel> = {},
  ): PanelRowModel => ({
    key,
    label,
    sub: null,
    current: false,
    checked: null,
    strong: false,
    act,
    ...extra,
  });
  // The current answer as a row (« Vous l'avez dit », « Votre réponse »).
  const said = q.fromPo && !q.edited ? w.panel.said : w.panel.yours;
  const currentRow =
    v && v.kind !== "none" && q.text
      ? [row("current", q.text, { type: "keep" }, { sub: said, current: true })]
      : [];
  const pen = (
    kind: NonNullable<PanelModel["pencil"]>["kind"],
    placeholder: string,
    mode: PencilMode,
    value = "",
  ) => ({ kind, placeholder, mode, value });

  switch (q.kind) {
    case "text":
      m.rows = currentRow;
      m.pencil = pen(
        "text",
        currentRow.length ? w.panel.sayOtherwise : w.panel.write,
        "answer",
      );
      break;
    case "date":
      m.rows = currentRow;
      m.pencil = pen(
        "date",
        currentRow.length ? w.panel.otherDate : w.panel.date,
        "answer",
      );
      break;
    case "money":
      m.rows = currentRow;
      m.pencil = pen(
        "money",
        currentRow.length ? w.panel.otherAmount : w.panel.amount,
        "answer",
      );
      break;
    case "list":
      m.rows = [
        ...currentRow,
        row(
          "none",
          q.noneLabel ?? w.panel.none,
          { type: "answer", answer: { kind: "none" } },
          { current: v?.kind === "none" },
        ),
      ];
      m.pencil = pen("text", w.panel.addLine, "add");
      break;
    case "choice": {
      const known = q.options.some(
        (o) => v?.kind === "text" && o.value === v.text,
      );
      m.rows = [
        ...(known ? [] : currentRow),
        ...q.options.map((o) => {
          const cur = v?.kind === "text" && v.text === o.value;
          return row(
            o.value,
            o.label,
            { type: "answer", answer: { kind: "text", text: o.value } },
            {
              current: cur,
              sub: cur && fixing ? w.panel.now : null,
              icon: o.icon,
            },
          );
        }),
      ];
      m.pencil = pen("text", w.panel.other, "answer");
      break;
    }
    case "person":
      m.rows = q.options.map((o) => {
        const cur = v?.kind === "person" && v.id === o.value;
        return row(
          o.value,
          o.label,
          { type: "answer", answer: { kind: "person", id: o.value } },
          {
            current: cur,
            sub: cur && fixing ? w.panel.now : (o.sub ?? null),
          },
        );
      });
      break;
    case "multi": {
      const all = [
        ...q.options.map((o) => o.value),
        ...d.picks.filter((p) => !q.options.some((o) => o.value === p)),
      ];
      const label = (value: string) =>
        q.options.find((o) => o.value === value)?.label ?? value;
      m.rows = [
        ...all.map((value) =>
          row(
            value,
            label(value),
            { type: "toggle", value },
            { checked: d.picks.includes(value) },
          ),
        ),
        row(
          "validate",
          w.panel.validate(d.picks.length),
          { type: "validate" },
          {
            strong: true,
            current: fixing,
          },
        ),
      ];
      m.pencil = pen("text", w.panel.otherPick, "addPick");
      break;
    }
    case "measure":
      return measureModel(q, d, fixing, w, m, row);
    case "deadline":
      return deadlineModel(q, d, w, m, row, currentRow);
  }
  return m;
}
