// What the owner still has to decide in the Brief, at its head (PDS MIC 3,
// 04, a rule for every module: « mettre les éléments réellement bloquants
// en tête, puis permettre de corriger directement »). Said by code, never
// by PO; each one leads to where it is decided. Pure and client-safe.

import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { BriefDate, MasterBrief } from "@/lib/master-workflow/brief-types";
import {
  questionStateOf,
  type BriefQuestionsView,
} from "@/lib/master-workflow/question-types";

const t = masterBrief.decisions;

/** Where each decision is taken in the Brief (the sections' anchors). */
export const BRIEF_ANCHORS = {
  people: "brief-people",
  direction: "brief-direction",
  questions: "brief-questions",
  dates: "brief-dates",
} as const;

export type BriefDecision = {
  key: string;
  label: string;
  // The section's anchor where it is decided.
  target: (typeof BRIEF_ANCHORS)[keyof typeof BRIEF_ANCHORS];
};

/**
 * In this order: the engineers missing, the answers given to add to the
 * Brief, the artistic direction nobody gives (unless a creative director
 * was asked it and has not answered: that waits, it is not decided here),
 * the master final's date, the dates the code proposed.
 */
export function briefDecisions(input: {
  brief: MasterBrief;
  questions: BriefQuestionsView;
  dates: Record<BriefDate, { value: string | null; proposed: boolean }>;
}): BriefDecision[] {
  const { brief, questions, dates } = input;
  const out: BriefDecision[] = [];
  if (!brief.mixContactId && !brief.mixPersonId)
    out.push({ key: "mix", label: t.mix, target: BRIEF_ANCHORS.people });
  if (
    !brief.masteringSameEngineer &&
    !brief.masteringContactId &&
    !brief.masteringPersonId
  )
    out.push({
      key: "mastering",
      label: t.mastering,
      target: BRIEF_ANCHORS.people,
    });
  for (const q of questions.questions)
    if (questionStateOf(q) === "answered")
      out.push({
        key: `answer-${q.id}`,
        label: t.answer(q.askedTo.name),
        target: BRIEF_ANCHORS.questions,
      });
  const awaited = questions.questions.some(
    (q) => q.dimension === "direction" && !q.answeredAt,
  );
  const answered = questions.questions.some(
    (q) => q.dimension === "direction" && questionStateOf(q) === "answered",
  );
  if (
    !brief.direction &&
    !brief.references &&
    !brief.constraints &&
    !awaited &&
    !answered
  )
    out.push({
      key: "direction",
      label: t.direction,
      // A creative director to ask: the question is there.
      target: questions.toAsk.some((q) => q.dimension === "direction")
        ? BRIEF_ANCHORS.questions
        : BRIEF_ANCHORS.direction,
    });
  if (!dates.masterFinalDue.value)
    out.push({
      key: "master-final",
      label: t.masterFinal,
      target: BRIEF_ANCHORS.dates,
    });
  else if (Object.values(dates).some((d) => d.proposed))
    out.push({ key: "dates", label: t.dates, target: BRIEF_ANCHORS.dates });
  return out;
}
