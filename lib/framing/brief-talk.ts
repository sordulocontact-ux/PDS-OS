// The Brief de cadrage as questions of the conversation with PO (proto
// brief-questions.html, version 13, Sacha 14/12/2026): each line of the
// model (lib/framing/brief-form.ts) as a TalkQuestion — its question in
// everyday words, its answers offered (a closed list, what was said),
// its value, whether PO understood it and whether it holds the send. What
// the engine asks is decided here, by code: the required lines not
// understood, then « Quelque chose doit-il être prêt avant une date ? »
// last. Mix and mastering are no longer asked (Sacha 14/12: set in the
// Master); their line still reads in the Brief when it has a value.
// Client-safe.

import type {
  TalkKind,
  TalkOptionIcon,
  TalkQuestion,
  TalkValue,
} from "@/lib/brief-talk/types";
import type {
  BriefField,
  BriefFieldKey,
  BriefModel,
} from "@/lib/framing/brief-form";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";

const w = talkWords.framing;

/** What the model alone does not say, read by the server from the
 * answers' history (lib/framing/brief-talk-load.ts). */
export type FramingTalkFacts = {
  fromPo: boolean;
  edited: boolean;
  passed: boolean;
  // « Aucune », « Non, rien de ce genre » answered.
  none: boolean;
  quote: string | null;
};

// The lines asked or changed in the conversation, in the order of the
// recap and of « Modifier »; the deadlines, optional, last.
export const TALK_KEYS = [
  "target_date",
  "budget_envelope",
  "calendar_constraints",
  "objective",
  "success_criteria",
  "main_priority",
  "needs",
  "creative_direction",
  "deadlines",
] as const satisfies readonly BriefFieldKey[];
export type FramingTalkKey = (typeof TALK_KEYS)[number];

const KIND: Record<FramingTalkKey, TalkKind> = {
  target_date: "date",
  budget_envelope: "money",
  calendar_constraints: "list",
  objective: "text",
  success_criteria: "measure",
  main_priority: "choice",
  needs: "multi",
  creative_direction: "person",
  deadlines: "deadline",
};

/** The question a line writes « Passer » on (dismissQuestion). */
export const PASS_KEY: Record<FramingTalkKey, string> = {
  target_date: "target_date",
  budget_envelope: "budget_envelope",
  calendar_constraints: "calendar_constraints",
  objective: "objective",
  success_criteria: "success_criteria",
  main_priority: "main_priority",
  needs: "needs",
  creative_direction: "contributors",
  deadlines: "deadlines",
};

// What can be due before a date; never « Sortie »: the release date is its
// own question, and a deadline copying it would not follow it once changed.
// One icon per `talkWords.framing.priorities` entry, in the same order
// (date, budget, quality).
const PRIORITY_ICONS: TalkOptionIcon[] = ["calendar", "money", "star"];

const DEADLINE_KINDS = ["master_final", "delivery", "promotion"];

function valueOf(f: BriefField, none: boolean): TalkValue | null {
  if (none) return { kind: "none" };
  if (f.value === null) return null;
  const e = f.editor;
  switch (e.kind) {
    case "date":
      return e.value ? { kind: "date", date: e.value } : null;
    case "money":
      return e.cents !== null
        ? { kind: "money", cents: e.cents }
        : { kind: "none" };
    case "measures":
      return e.measures.length
        ? { kind: "measures", measures: e.measures }
        : { kind: "text", text: f.value };
    case "needs":
      return { kind: "picks", values: e.chosen.map((c) => c.label) };
    case "member":
      return e.holder?.personId
        ? { kind: "person", id: e.holder.personId }
        : { kind: "text", text: f.value };
    default:
      return { kind: "text", text: f.value };
  }
}

function itemsOf(f: BriefField): string[] | null {
  const e = f.editor;
  const list =
    e.kind === "needs"
      ? e.chosen.map((c) => c.label)
      : e.kind === "measures" ||
          e.kind === "deadlines" ||
          f.key === "calendar_constraints"
        ? (f.value ?? "").split(" ; ").filter(Boolean)
        : [];
  return list.length > 1 ? list : null;
}

function optionsOf(f: BriefField) {
  const e = f.editor;
  if (e.kind === "needs") return e.presets.map((p) => ({ value: p, label: p }));
  if (e.kind === "member")
    return e.options.map((m) => ({ value: m.personId, label: m.name }));
  if (f.key === "main_priority")
    return w.priorities.map((p, i) => ({
      value: p,
      label: p,
      icon: PRIORITY_ICONS[i],
    }));
  if (f.key === "deadlines")
    return DEADLINE_KINDS.map((k) => ({
      value: k,
      label: (framingIntel.deadlineKinds as Record<string, string>)[k] ?? k,
    }));
  return [];
}

/** The Brief de cadrage's questions, from its model and what the server
 * read of each line's history. */
export function framingTalkQuestions(
  model: BriefModel,
  facts: Partial<Record<FramingTalkKey, FramingTalkFacts>>,
): TalkQuestion[] {
  const fields = model.sections.flatMap((s) => s.fields);
  return TALK_KEYS.flatMap((key) => {
    const f = fields.find((x) => x.key === key);
    if (!f) return [];
    const x = facts[key];
    const none = Boolean(x?.none) && f.value === null;
    const noneLabel =
      key === "deadlines"
        ? w.noDeadline
        : key === "calendar_constraints"
          ? w.noAvoid
          : null;
    const question: TalkQuestion = {
      key,
      topic: w.topics[key],
      question: w.questions[key],
      example: w.examples[key],
      kind: KIND[key],
      options: optionsOf(f),
      noneLabel,
      value: valueOf(f, none),
      text: none ? (key === "deadlines" ? w.nothingReady : w.noAvoid) : f.value,
      items: none ? null : itemsOf(f),
      phrase: none
        ? (key === "deadlines" ? w.nothingReady : w.noAvoid).toLowerCase()
        : f.phrase,
      quote: x?.quote ?? null,
      required: f.required,
      ask: f.required || key === "deadlines",
      fromPo: Boolean(x?.fromPo) && (f.value !== null || none),
      proposed:
        // A deadline proposed without its day waits for a person to pick it:
        // « Oui, c'est ça » does not confirm it (confirmLines).
        f.editor.kind === "deadlines"
          ? f.editor.items.some(
              (d) =>
                d.review_status === "proposed" &&
                (d.due_date !== null || d.release_offset_days !== null),
            )
          : f.proposed,
      missing: model.missing.includes(key),
      passed: Boolean(x?.passed),
      edited: Boolean(x?.edited),
    };
    return [question];
  });
}
