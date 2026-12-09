// The Brief de cadrage as the Cadrage's one form (proto
// « cadrage-simple.html » v2, Sacha 04/12/2026): no question asked by PO,
// what PDS OS knows already written (project creation, Catalogue, Réseau,
// the framing exchange), what is missing an empty place. This module is
// the VIEW MODEL of the Brief — sections, lines (key, label, value, how it
// reads in a sentence, source, required, the reason of a gap, the editor
// it opens) — computed by code from what the project records (rule 6). The
// presentation (cards on a Planche: components/framing/brief/brief-cards.tsx)
// only reads it: another presentation changes the component, never this
// file (docs/ARCHITECTURE.md § 6, « Le Brief, modèle et présentation »).
// Client-safe.

import { formatEuros } from "@/lib/budget/types";
import type { Provenance } from "@/lib/framing/brief";
import {
  assessFraming,
  type FramingAssessment,
  type QuestionState,
} from "@/lib/framing/assess";
import { deadlineName, deadlineWhenText } from "@/lib/framing/deadline-when";
import type { FramingKnowledge } from "@/lib/framing/knowledge";
import { framing as frFraming } from "@/lib/i18n/fr/framing";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { projectKindLabel } from "@/lib/projects/labels";
import { formatDay } from "@/lib/utils/day";
import { normalizeSearch } from "@/lib/utils/search";

const t = framingBrief;

export const BRIEF_FIELD_KEYS = [
  "project",
  "titles",
  "target_date",
  "budget_envelope",
  "calendar_constraints",
  "deadlines",
  "objective",
  "success_criteria",
  "main_priority",
  "needs",
  "owner",
  "creative_direction",
  "engineers",
] as const;
export type BriefFieldKey = (typeof BRIEF_FIELD_KEYS)[number];
export const isBriefFieldKey = (v: unknown): v is BriefFieldKey =>
  typeof v === "string" && (BRIEF_FIELD_KEYS as readonly string[]).includes(v);

export const BRIEF_SECTIONS = ["project", "objective", "team"] as const;
export type BriefSectionKey = (typeof BRIEF_SECTIONS)[number];

const SECTION_OF: Record<BriefFieldKey, BriefSectionKey> = {
  project: "project",
  titles: "project",
  target_date: "project",
  budget_envelope: "project",
  calendar_constraints: "project",
  deadlines: "project",
  objective: "objective",
  success_criteria: "objective",
  main_priority: "objective",
  needs: "objective",
  owner: "team",
  creative_direction: "team",
  engineers: "team",
};

/** The dimension of the Cadrage (lib/framing/dimensions.ts) each line
 * belongs to: what a change reopens, how a change is filed. */
export const FIELD_DIMENSION: Record<
  BriefFieldKey,
  "objective" | "timing" | "budget" | "team"
> = {
  project: "timing",
  titles: "timing",
  target_date: "timing",
  budget_envelope: "budget",
  calendar_constraints: "timing",
  deadlines: "timing",
  objective: "objective",
  success_criteria: "objective",
  main_priority: "objective",
  needs: "objective",
  owner: "team",
  creative_direction: "team",
  engineers: "team",
};

/** The Cadrage's questions (lib/framing/dimensions.ts) a line writes. */
export const BRIEF_QUESTIONS = [
  "target_date",
  "budget_envelope",
  "calendar_constraints",
  "deadlines",
  "objective",
  "success_criteria",
  "main_priority",
  "needs",
  "constraints",
  "contributors",
] as const;
/** The dimensions the Brief writes: a change asked reopens them (SQL
 * `framing_dimension_editable`). */
export const BRIEF_DIMENSIONS = ["objective", "timing", "budget", "team"];

const REQUIRED: ReadonlySet<BriefFieldKey> = new Set([
  "target_date",
  "budget_envelope",
  "objective",
  "success_criteria",
  "main_priority",
  "needs",
  "creative_direction",
]);

export type BriefMeasure = { target: number; metric: string; period: string };
export type BriefHolder = {
  // The team row (project_team_members), when there is one.
  memberId: string | null;
  personId: string | null;
  contactId: string | null;
  name: string;
};
export type BriefDeadline = FramingKnowledge["deadlines"][number];

/** What a line opens to be changed; `readonly` for what another place
 * decides (the project, its titles, its owner). */
export type BriefEditor =
  | { kind: "readonly" }
  | { kind: "text"; value: string }
  | { kind: "date"; value: string | null }
  | { kind: "money"; cents: number | null }
  | { kind: "measures"; measures: BriefMeasure[] }
  | {
      kind: "needs";
      chosen: Array<{ id: string | null; label: string }>;
      presets: string[];
    }
  | {
      kind: "member";
      holder: BriefHolder | null;
      options: Array<{ personId: string; name: string }>;
    }
  | {
      kind: "engineers";
      mix: BriefHolder | null;
      mastering: BriefHolder | null;
    }
  | { kind: "deadlines"; items: BriefDeadline[] };

export type BriefField = {
  key: BriefFieldKey;
  label: string;
  required: boolean;
  // The value in words, alone (null: empty).
  value: string | null;
  // The same value inside a sentence (« installer Mona Lys… »).
  phrase: string | null;
  // Where it comes from, said at the click (never on the line).
  source: string | null;
  // Pre-filled and not yet confirmed: the send confirms it, in one gesture.
  proposed: boolean;
  // Why it holds the Brief back, computed always; shown after a send.
  error: string | null;
  editor: BriefEditor;
};

export type BriefSection = {
  key: BriefSectionKey;
  title: string;
  fields: BriefField[];
};

export type BriefModel = {
  sections: BriefSection[];
  // The lines that hold the send, in reading order.
  missing: BriefFieldKey[];
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const noDot = (s: string) => s.trim().replace(/[.\s]+$/, "");
const number = new Intl.NumberFormat("fr-FR");

/** Where a value comes from, in words (a call's words, a dictation, a
 * record of the project). */
export function sourceOf(p: Provenance | null): string | null {
  if (!p) return null;
  switch (p.kind) {
    case "call":
      return t.sources.call(p.callTitle, p.quote);
    case "voice":
      return t.sources.voice(p.author, p.quote);
    case "record":
      if (p.label === t.notes.sourceLabel && p.quote)
        return t.sources.notes(p.quote);
      return t.sources.record(
        p.label === framingIntel.sources.projectSheet
          ? t.sources.creation
          : p.label,
        p.quote,
      );
    case "generated":
      return p.label;
  }
}

type Draft = Omit<BriefField, "label" | "required" | "error"> & {
  error?: string | null;
};

const field = (d: Draft): BriefField => {
  const required = REQUIRED.has(d.key);
  return {
    ...d,
    label: t.labels[d.key],
    required,
    error:
      d.error ??
      (required && d.value === null ? (t.errors[d.key] ?? null) : null),
  };
};

const pending = (q: QuestionState | undefined) => q?.status === "to_confirm";

/** A text line of the Cadrage (objective, priority, constraints). */
function textField(
  key: "objective" | "main_priority",
  q: QuestionState | undefined,
): BriefField {
  const text =
    q && q.status !== "missing" && q.answer?.kind === "text"
      ? q.answer.text
      : null;
  return field({
    key,
    value: text,
    phrase: text ? lowerFirst(noDot(text)) : null,
    source: text ? sourceOf(q?.provenance ?? null) : null,
    proposed: pending(q),
    editor: { kind: "text", value: text ?? "" },
  });
}

function measuresField(q: QuestionState | undefined): BriefField {
  const answer = q && q.status !== "missing" ? q.answer : null;
  const measures =
    answer?.kind === "text" && answer.measures ? answer.measures : [];
  const sentence =
    answer?.kind === "text" && !answer.measures ? answer.text : null;
  const phrases = measures.map((m) =>
    t.phrase.measure(number.format(m.target), m.metric, m.period),
  );
  const value = measures.length ? phrases.join(" ; ") : sentence;
  return field({
    key: "success_criteria",
    value,
    phrase: measures.length
      ? t.phrase.and(phrases)
      : sentence
        ? lowerFirst(noDot(sentence))
        : null,
    source: value ? sourceOf(q?.provenance ?? null) : null,
    proposed: pending(q),
    // Said in a sentence (an exchange), the measure is still to precise.
    error: sentence ? (t.errors.success_criteria_shape ?? null) : undefined,
    editor: {
      kind: "measures",
      measures: measures.map(({ target, metric, period }) => ({
        target,
        metric,
        period,
      })),
    },
  });
}

/**
 * The Brief as the person looking reads it now: every line with its value
 * (confirmed or pre-filled), its source and, if it holds the send back,
 * why. `assessment` when the caller already has it.
 */
export function briefModel(
  k: FramingKnowledge,
  assessment: FramingAssessment = assessFraming(k),
): BriefModel {
  const q = (key: string) =>
    assessment.dimensions
      .flatMap((d) => d.questions)
      .find((x) => x.key === key);
  const p = k.project;
  const fields: BriefField[] = [];

  // Le projet ---------------------------------------------------------------
  const kind = projectKindLabel({
    type: p.type,
    musicFormat: p.musicFormat,
    contentFormatName: p.contentFormat?.name ?? null,
  });
  fields.push(
    field({
      key: "project",
      value: p.title,
      phrase: t.phrase.project(p.title, kind, p.artistName),
      source: null,
      proposed: false,
      editor: { kind: "readonly" },
    }),
  );
  const titles = k.titles.map((x) => x.title);
  if (
    titles.length > 1 ||
    (titles.length === 1 &&
      normalizeSearch(titles[0]) !== normalizeSearch(p.title))
  )
    fields.push(
      field({
        key: "titles",
        value: titles.join(", "),
        phrase: t.phrase.and(titles.map((x) => `«\u00a0${x}\u00a0»`)),
        source: t.sources.catalog,
        proposed: false,
        editor: { kind: "readonly" },
      }),
    );

  const date = q("target_date");
  const day =
    date && date.status !== "missing" && date.answer?.kind === "date"
      ? date.answer.date
      : null;
  fields.push(
    field({
      key: "target_date",
      value: day ? formatDay(day) : null,
      phrase: day ? lowerFirst(formatDay(day)) : null,
      source: day ? sourceOf(date?.provenance ?? null) : null,
      proposed: pending(date),
      editor: { kind: "date", value: day },
    }),
  );

  const money = q("budget_envelope");
  const cents =
    money && money.status !== "missing" && money.answer?.kind === "money"
      ? money.answer.cents
      : null;
  const noEnvelope =
    money?.status !== "missing" && money?.answer?.kind === "none";
  const amount =
    cents !== null
      ? formatEuros(cents)
      : noEnvelope
        ? (money?.display ?? null)
        : null;
  fields.push(
    field({
      key: "budget_envelope",
      value: amount,
      phrase: amount ? (cents !== null ? amount : lowerFirst(amount)) : null,
      source: amount ? sourceOf(money?.provenance ?? null) : null,
      proposed: pending(money),
      editor: { kind: "money", cents },
    }),
  );

  // Constraints: the sentence of the Cadrage, else the lines an exchange
  // proposed (financial, creative, human, operational), never the rights
  // (the Juridique's).
  const calendar = q("calendar_constraints");
  const said =
    calendar &&
    calendar.status !== "missing" &&
    calendar.answer?.kind === "text"
      ? calendar.answer.text
      : null;
  const lines = k.framing.constraints.filter((c) => c.type !== "rights");
  const constraints =
    said ?? (lines.map((c) => noDot(c.text)).join(" ; ") || null);
  fields.push(
    field({
      key: "calendar_constraints",
      value: constraints,
      phrase: constraints ? noDot(constraints) : null,
      source: said
        ? sourceOf(calendar?.provenance ?? null)
        : sourceOf(lines[0]?.provenance ?? null),
      proposed: said
        ? pending(calendar)
        : lines.some((c) => c.review_status === "proposed"),
      editor: { kind: "text", value: constraints ?? "" },
    }),
  );

  const deadlines = k.deadlines;
  const deadlineText = deadlines
    .map((d) => `${deadlineName(d)} : ${deadlineWhenText(d, { inline: true })}`)
    .join(" ; ");
  fields.push(
    field({
      key: "deadlines",
      value: deadlineText || null,
      phrase: deadlineText || null,
      source: sourceOf(deadlines.find((d) => d.provenance)?.provenance ?? null),
      proposed: deadlines.some((d) => d.review_status === "proposed"),
      editor: { kind: "deadlines", items: deadlines },
    }),
  );

  // L'objectif --------------------------------------------------------------
  fields.push(textField("objective", q("objective")));
  fields.push(measuresField(q("success_criteria")));
  fields.push(textField("main_priority", q("main_priority")));

  // One line per need, even typed twice (PROJ-BUG-03).
  const needs = [
    ...new Map(
      k.framing.needs.map((n) => [normalizeSearch(n.label.trim()), n]),
    ).values(),
  ];
  const presets = frFraming.needs.presets as Record<string, string>;
  const presetKeyOf = (label: string) =>
    Object.keys(presets).find(
      (key) => normalizeSearch(presets[key]) === normalizeSearch(label),
    );
  const needWords = needs.map((n) => {
    const preset = presetKeyOf(n.label);
    return (preset && t.phrase.needs[preset]) || lowerFirst(n.label.trim());
  });
  fields.push(
    field({
      key: "needs",
      value: needs.length ? needs.map((n) => n.label).join(", ") : null,
      phrase: needs.length ? t.phrase.and(needWords) : null,
      source: sourceOf(needs.find((n) => n.provenance)?.provenance ?? null),
      proposed: needs.some((n) => n.review_status === "proposed"),
      editor: {
        kind: "needs",
        chosen: needs.map((n) => ({ id: n.id, label: n.label })),
        presets: Object.values(presets),
      },
    }),
  );

  // L'équipe ----------------------------------------------------------------
  fields.push(
    field({
      key: "owner",
      value: p.ownerName ?? null,
      phrase: p.ownerName ?? null,
      source: null,
      proposed: false,
      editor: { kind: "readonly" },
    }),
  );
  const roleRow = (role: string) =>
    k.framing.team.find((m) => m.role_key === role) ?? null;
  const holderOf = (row: ReturnType<typeof roleRow>): BriefHolder | null =>
    row
      ? {
          memberId: row.id,
          personId: row.person_id,
          contactId: row.contact_id,
          name: row.display_name,
        }
      : null;
  // Who holds the creative direction: its team row, else the creative
  // director named at the project's creation.
  const creativeRow = roleRow("creative_direction");
  const creative: BriefHolder | null =
    holderOf(creativeRow) ??
    (k.creatives[0]
      ? {
          memberId: null,
          personId: k.creatives[0].personId,
          contactId: null,
          name: k.creatives[0].name,
        }
      : null);
  fields.push(
    field({
      key: "creative_direction",
      value: creative?.name ?? null,
      phrase: creative?.name ?? null,
      source: creativeRow
        ? sourceOf(creativeRow.provenance)
        : creative
          ? t.sources.creation
          : null,
      proposed: creativeRow
        ? creativeRow.review_status === "proposed"
        : creative !== null,
      editor: {
        kind: "member",
        holder: creative,
        options: k.framing.members,
      },
    }),
  );
  const mixRow = roleRow("mix_engineer");
  const masteringRow = roleRow("mastering_engineer");
  const engineers = t.phrase.engineers(
    mixRow?.display_name ?? null,
    masteringRow?.display_name ?? null,
  );
  fields.push(
    field({
      key: "engineers",
      value: engineers || null,
      phrase: engineers || null,
      source: sourceOf((mixRow ?? masteringRow)?.provenance ?? null),
      proposed:
        mixRow?.review_status === "proposed" ||
        masteringRow?.review_status === "proposed",
      editor: {
        kind: "engineers",
        mix: holderOf(mixRow),
        mastering: holderOf(masteringRow),
      },
    }),
  );

  return modelOf(fields);
}

function modelOf(fields: BriefField[]): BriefModel {
  const sections = BRIEF_SECTIONS.map((key) => ({
    key,
    title: t.sections[key],
    fields: fields.filter((f) => SECTION_OF[f.key] === key),
  }));
  return {
    sections,
    missing: sections.flatMap((s) =>
      s.fields.filter((f) => f.error).map((f) => f.key),
    ),
  };
}

/** A line of a version as it was sent (framing_briefs.content.brief). */
export type BriefSnapshotField = Pick<
  BriefField,
  "key" | "label" | "value" | "phrase" | "source"
>;

/** The lines frozen in a version: what the direction reads and validates. */
export function snapshotFields(model: BriefModel): BriefSnapshotField[] {
  return model.sections.flatMap((s) =>
    s.fields.map(({ key, label, value, phrase, source }) => ({
      key,
      label,
      value,
      phrase,
      source,
    })),
  );
}

/** A version read back as a model, nothing to edit. */
export function modelFromSnapshot(fields: BriefSnapshotField[]): BriefModel {
  return modelOf(
    fields
      .filter((f) => isBriefFieldKey(f.key))
      .map((f) => ({
        ...f,
        required: REQUIRED.has(f.key),
        proposed: false,
        error: null,
        editor: { kind: "readonly" as const },
      })),
  );
}

/** A field of the model, by key. */
export const fieldOf = (model: BriefModel, key: BriefFieldKey) =>
  model.sections.flatMap((s) => s.fields).find((f) => f.key === key) ?? null;
