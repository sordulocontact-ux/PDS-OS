"use client";

import { PanelResume } from "@/components/ui/question-panel/panel-resume";
import {
  QuestionPanel,
  type QuestionPanelProps,
} from "@/components/ui/question-panel/question-panel";
import { panelModel } from "@/lib/brief-talk/panel";
import { pencilAct } from "@/lib/brief-talk/pencil";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { Talk } from "./use-talk";

const short = (s: string, n = 90) =>
  s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s;

/**
 * The question panel of a brief in conversation: what the engine asks now
 * (the recap to confirm, the question, a topic to choose), as the shared
 * QuestionPanel; folded, « Reprendre les questions · reste n ».
 */
export function TalkPanel({ talk, w }: { talk: Talk; w: TalkWords }) {
  const { state, override, shown, draft } = talk;
  if (talk.closed)
    return (
      <PanelResume
        label={w.panel.resume(state.remaining)}
        onOpen={talk.reopen}
      />
    );

  const base = {
    label: w.panel.label,
    error: talk.error,
    busy: talk.busy,
    help: w.panel.help,
    docked: true,
    close: { label: w.panel.close, onClick: talk.close },
  };
  let props: QuestionPanelProps;

  if (override?.mode === "pick") {
    props = {
      ...base,
      title: override.all ? w.panel.pickAll : w.panel.pickWrong,
      rows: talk.pickList(override.all).map((q) => ({
        key: q.key,
        label: q.topic,
        sub: q.text
          ? short(q.text)
          : q.required
            ? w.panel.toAnswer
            : w.panel.nothing,
        onSelect: () => talk.open(q.key),
      })),
      foot: { label: w.panel.cancel, onClick: talk.back },
      onEscape: talk.back,
      focusKey: `pick-${override.all}`,
    };
  } else if (
    !shown &&
    (state.phase === "recap" || override?.mode === "recap")
  ) {
    props = {
      ...base,
      title: state.recapCorrected ? w.panel.recapAgain : w.panel.recap,
      rows: [
        { key: "yes", label: w.panel.recapYes, onSelect: talk.confirm },
        {
          key: "fix",
          label: state.recapCorrected
            ? w.panel.recapFixMore
            : w.panel.recapFix,
          onSelect: () => talk.pick(false),
        },
      ],
      onEscape: talk.close,
      focusKey: "recap",
    };
  } else if (shown) {
    const fixing = override?.mode === "fix";
    const m = panelModel(shown, draft, fixing, w);
    // Asked again: « Passer » goes to the next one missing; the last one
    // missing has « Plus tard », which folds the panel (never a gesture
    // without a visible effect).
    const last = talk.reposed && state.missing.length <= 1;
    const skipLabel = fixing
      ? w.panel.cancel
      : last
        ? w.panel.later
        : w.panel.pass;
    const skip = () =>
      fixing
        ? talk.back()
        : talk.reposed
          ? last
            ? talk.close()
            : talk.nextMissing()
          : talk.pass(shown);
    // No « Passer » on a question the send needs (its « * »).
    const passable = fixing || !shown.required;
    const at = state.list.indexOf(shown);
    const pencil = m.pencil;
    const counted = !fixing && !talk.reposed && at >= 0;
    props = {
      ...base,
      title: shown.required ? `${m.title} *` : m.title,
      example: m.example,
      counter: counted
        ? {
            text: w.panel.counter(at + 1, state.list.length),
            prevLabel: w.panel.previous,
            nextLabel: w.panel.next,
            onPrev: at > 0 ? talk.prev : undefined,
            onNext: passable ? () => talk.pass(shown) : undefined,
          }
        : null,
      step: m.step
        ? {
            index: m.step.index,
            count: m.step.count,
            label: w.panel.step(m.step.index + 1, m.step.count),
            backLabel: w.panel.stepBack,
            onBack: () => talk.patch({ sub: Math.max(0, draft.sub - 1) }),
          }
        : null,
      rows: m.rows.map((r) => ({
        key: r.key,
        label: r.label,
        sub: r.sub,
        current: r.current,
        checked: r.checked,
        strong: r.strong,
        onSelect: () => talk.act(shown, r.act, w.errors.pick),
      })),
      field: pencil
        ? {
            kind: pencil.kind,
            placeholder: pencil.placeholder,
            defaultValue: pencil.value,
            submitLabel: w.panel.reply,
            skipLabel: passable ? skipLabel : undefined,
            clearOnSubmit: pencil.mode === "addPick",
            onSkip: passable ? skip : undefined,
            invalid: Boolean(talk.error),
            onSubmit: (value) => {
              const result = pencilAct(shown, draft, pencil.mode, value, w);
              if ("error" in result) return talk.setError(result.error);
              talk.act(shown, result.act, w.errors.pick);
            },
          }
        : null,
      foot: passable ? { label: skipLabel, onClick: skip } : null,
      onEscape: passable ? skip : talk.close,
      focusKey: `${override?.mode ?? "q"}-${shown.key}-${draft.sub}`,
    };
  } else return null;

  return <QuestionPanel {...props} />;
}
