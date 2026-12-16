// The questions said in steps inside the panel (proto brief-questions,
// version 13): the measure (what is counted, how many, over when; recorded
// at the third step, one bubble in the thread) and the deadline (« Oui… »,
// then what, then the date). Pure.

import type { TalkWords } from "../i18n/fr/brief-talk";
import { measureAnswer } from "./pencil";
import type {
  PanelAct,
  PanelModel,
  PanelRowModel,
  TalkDraft,
} from "./panel-types";
import type { TalkQuestion } from "./types";

export type RowFn = (
  key: string,
  label: string,
  act: PanelAct,
  extra?: Partial<PanelRowModel>,
) => PanelRowModel;

export function measureModel(
  q: TalkQuestion,
  d: TalkDraft,
  fixing: boolean,
  w: TalkWords,
  m: PanelModel,
  row: RowFn,
): PanelModel {
  m.step = { index: d.sub, count: 3 };
  if (d.sub === 0) {
    if (d.adding) m.title = w.measure.another;
    m.rows = w.measure.metrics.map((metric) =>
      row(
        metric,
        w.measure.metricRow(metric),
        { type: "draft", patch: { metric, sub: 1 } },
        {
          current: !d.adding && d.metric === metric,
        },
      ),
    );
    if (fixing && !d.adding && q.value)
      m.rows.push(
        row("add", w.measure.add, {
          type: "draft",
          patch: { adding: true, metric: "", target: "", period: "" },
        }),
      );
    m.pencil = {
      kind: "text",
      placeholder: w.measure.otherMetric,
      mode: "metric",
      value: "",
    };
  } else if (d.sub === 1) {
    m.title = w.measure.howMany(d.metric);
    m.example = w.measure.howManyExample;
    m.pencil = {
      kind: "number",
      placeholder: w.measure.number,
      mode: "target",
      value: d.target,
    };
  } else {
    m.title = w.measure.howLong;
    m.example = null;
    m.rows = w.measure.periods.map((period) =>
      row(period, period, measureAnswer(q, d, period), {
        current: d.period === period,
      }),
    );
    m.pencil = {
      kind: "text",
      placeholder: w.measure.otherPeriod,
      mode: "period",
      value: "",
    };
  }
  return m;
}

export function deadlineModel(
  q: TalkQuestion,
  d: TalkDraft,
  w: TalkWords,
  m: PanelModel,
  row: RowFn,
  currentRow: PanelRowModel[],
): PanelModel {
  if (d.sub === 0) {
    m.rows = [
      ...currentRow,
      row(
        "none",
        q.noneLabel ?? w.panel.none,
        { type: "answer", answer: { kind: "none" } },
        {
          current: q.value?.kind === "none",
        },
      ),
      row("yes", w.panel.yes, { type: "draft", patch: { sub: 1 } }),
    ];
    return m;
  }
  m.step = { index: d.sub - 1, count: 2 };
  if (d.sub === 1) {
    m.title = w.deadline.what;
    m.example = null;
    m.rows = q.options.map((o) =>
      row(o.value, o.label, {
        type: "draft",
        patch: { deadlineKind: o.value, deadlineLabel: null, sub: 2 },
      }),
    );
    m.pencil = {
      kind: "text",
      placeholder: w.panel.other,
      mode: "deadlineWhat",
      value: "",
    };
    return m;
  }
  m.title = w.deadline.when(
    d.deadlineLabel ??
      q.options.find((o) => o.value === d.deadlineKind)?.label ??
      "",
  );
  m.example = null;
  m.pencil = {
    kind: "date",
    placeholder: w.deadline.date,
    mode: "deadlineDate",
    value: "",
  };
  return m;
}
