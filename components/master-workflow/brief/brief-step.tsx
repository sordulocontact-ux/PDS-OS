import { CancelExchangeButton } from "@/components/calls/prep/cancel-exchange-button";
import { PlannedCallInPlace } from "@/components/calls/prep/planned-call-in-place";
import { BriefExchanges } from "@/components/master-workflow/brief-exchanges";
import { BriefQuestions } from "@/components/master-workflow/brief-questions";
import { NextLine } from "@/components/master-workflow/shared/next-line";
import { Fold } from "@/components/ui/fold";
import { ToneCallout } from "@/components/ui/tone-callout";
import { callWhen } from "@/lib/calls/prep/dates";
import type { CallPrepDefaults } from "@/lib/calls/prep/types";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { BriefStepView } from "@/lib/master-workflow/brief-step";
import type { BriefTitle } from "@/lib/master-workflow/brief-types";
import type { JourneyStep } from "@/lib/ui/journey";
import { formatShortDay } from "@/lib/utils/day";

import { BriefExchange } from "./brief-exchange";
import type { BriefFactsProps } from "./brief-facts";
import { BRIEF_FIELDS } from "./brief-fields";
import { BriefMenu } from "./brief-menu";
import { BriefRecord, type BriefMissingField } from "./brief-record";
import { BriefSheet } from "./brief-sheet";
import type { DirectionAsk } from "./brief-sheet-direction";
import { BriefTriedProvider } from "./brief-tried";

const fr = { masterBrief };

const t = fr.masterBrief;

// The field of each thing the Brief lacks (briefMissing's words).
const MISSING_FIELD: Record<string, string> = {
  [t.missing.mix]: BRIEF_FIELDS.mix,
  [t.missing.mastering]: BRIEF_FIELDS.mastering,
  [t.missing.direction]: BRIEF_FIELDS.direction,
};

/**
 * The Brief step as four lists of selectors (Sacha, 21/12/2026, proto
 * « Sélecteurs »; rows to click on the same day, cards since the audit of
 * 04/12/2026): it opens directly, pre-filled. For the owner, « Préparer un
 * échange » is in the header's « ⋯ »; then the Brief du master (`BriefSheet`:
 * the people, the direction and its notes, the delivery, the four dates, each
 * control in sight) and « Enregistrer le Brief » at the bottom. No « À décider » list, no
 * « Questions à l'équipe » section. Recorded and unchanged: what follows
 * (NextLine). For the person asked the direction, her gesture heads the page
 * (the page's lead) and the Brief folds under « Le Brief en cours ».
 */
export function BriefStep({
  step,
  exchange,
  projectTitle,
  titles = null,
  lead = false,
  steps = [],
}: {
  step: BriefStepView;
  titles?: BriefTitle[] | null;
  lead?: boolean;
  exchange: CallPrepDefaults | null;
  // Kept for the callers; who is awaited is the journey's (StepPanel).
  ownerName?: string | null;
  projectTitle: string;
  // The journey (NextLine once recorded).
  steps?: JourneyStep[];
}) {
  const { view } = step;
  const canEdit = view.canEdit;
  const recorded = step.recordedAt !== null;
  const editing = canEdit && (!recorded || step.dirty);
  const missing: BriefMissingField[] = step.missing.flatMap((label) =>
    MISSING_FIELD[label] ? [{ field: MISSING_FIELD[label], label }] : [],
  );
  const current = view.exchanges.find((e) => e.status !== "ready") ?? null;
  const done = view.exchanges.filter((e) => e !== current);
  // The direction asked to the creative direction (one question at most
  // matters: the open one, else the last answered).
  const question =
    step.questions.questions.find(
      (q) => q.dimension === "direction" && !q.answeredAt,
    ) ??
    step.questions.questions.find(
      (q) => q.dimension === "direction" && q.answeredAt,
    ) ??
    null;
  const ask: DirectionAsk | null = question
    ? {
        questionId: question.id,
        person: question.askedTo.name,
        answered:
          question.answeredAt && question.answerText
            ? { text: question.answerText, at: question.answeredAt }
            : question.answeredAt
              ? { text: "", at: question.answeredAt }
              : null,
        applied: question.appliedAt !== null,
      }
    : null;
  // The other questions (the deliverables asked), still listed.
  const others = step.questions.questions.filter(
    (q) => q.dimension !== "direction" && !(lead && q.isMine && !q.answeredAt),
  );
  const facts: BriefFactsProps = {
    projectId: view.projectId,
    canEdit,
    peopleEditor: view.peopleEditor,
    validatedRounds: view.validatedRounds,
    engineersNeeded: view.engineersNeeded,
    canSeeBudget: view.canSeeBudget,
    brief: view.brief,
    engineers: view.engineers,
    others: view.others,
    members: view.members,
    canAddContact: view.canAddContact,
    validators: view.validators,
    usualRevisions: step.usualRevisions,
    usualRates: view.usualRates,
    distributionFormats: view.distributionFormats,
  };
  // « Préparer un échange » and « Télécharger le PDF » live in the header's
  // « ⋯ » alone (Sacha, 09/12/2026); the PDF once the Brief is recorded.
  const menu = canEdit && (
    <BriefMenu
      projectId={view.projectId}
      canPrepare={
        editing && view.exchanges.length === 0 && step.startMode !== "exchange"
      }
      pdf={
        recorded
          ? {
              href: `/api/projects/${view.projectId}/master-brief`,
              fileName: t.pdf.fileName(projectTitle),
            }
          : null
      }
    />
  );
  const head =
    canEdit && !editing ? <NextLine steps={steps} after="brief" /> : null;
  const body = (
    <>
      {head}
      {step.startMode === "exchange" &&
        view.exchanges.length === 0 &&
        exchange && (
          <BriefExchange projectId={view.projectId} defaults={exchange} />
        )}
      {current && (
        <PlannedCallInPlace
          callId={current.callId}
          noun="exchange"
          beside={
            canEdit && (
              <CancelExchangeButton
                callId={current.callId}
                noun="exchange"
                when={callWhen(current.occurredAt)}
              />
            )
          }
        />
      )}
      {done.length > 0 && (
        <BriefExchanges
          projectId={view.projectId}
          exchanges={done}
          canEdit={canEdit}
        />
      )}
      {others.length > 0 && (
        <BriefQuestions
          projectId={view.projectId}
          view={{ ...step.questions, questions: others }}
        />
      )}
      {step.sentAt && (
        <ToneCallout tone="info">
          {t.document.sent(formatShortDay(step.sentAt))}
        </ToneCallout>
      )}
      <BriefSheet step={step} facts={facts} ask={ask} titles={titles} />
      {editing && (
        <BriefRecord
          projectId={view.projectId}
          recorded={recorded}
          dirty={step.dirty}
          missing={missing}
        />
      )}
    </>
  );
  return (
    <BriefTriedProvider>
      <div className="flex flex-col gap-3.5">
        {menu}
        {lead ? <Fold summary={t.lead.more}>{body}</Fold> : body}
      </div>
    </BriefTriedProvider>
  );
}

/** A question the viewer still has to answer. */
export const isOpenForViewer = (
  q: BriefStepView["questions"]["questions"][number],
) => q.isMine && !q.answeredAt;
