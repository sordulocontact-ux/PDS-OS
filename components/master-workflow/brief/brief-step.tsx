import { CancelExchangeButton } from "@/components/calls/prep/cancel-exchange-button";
import { PlannedCallInPlace } from "@/components/calls/prep/planned-call-in-place";
import { BriefExchanges } from "@/components/master-workflow/brief-exchanges";
import { BriefQuestions } from "@/components/master-workflow/brief-questions";
import { NextLine } from "@/components/master-workflow/shared/next-line";
import { Fold } from "@/components/ui/fold";
import { ToneCallout } from "@/components/ui/tone-callout";
import { StepSection } from "@/components/shell/journey/step-section";
import { callWhen } from "@/lib/calls/prep/dates";
import type { CallPrepDefaults } from "@/lib/calls/prep/types";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { BRIEF_ANCHORS } from "@/lib/master-workflow/brief-decisions";
import type { BriefStepView } from "@/lib/master-workflow/brief-step";
import type { BriefTitle } from "@/lib/master-workflow/brief-types";
import type { JourneyStep } from "@/lib/ui/journey";
import { formatShortDay } from "@/lib/utils/day";

import { BriefPeople, type BriefFactsProps } from "./brief-people";
import { BriefExchange } from "./brief-exchange";
import { BRIEF_FIELDS } from "./brief-fields";
import { BriefMenu } from "./brief-menu";
import { BriefRecord, type BriefMissingField } from "./brief-record";
import { BriefTriedProvider } from "./brief-tried";
import { BriefTitles } from "./brief-titles";
import { BriefCards } from "./cards/brief-cards";
import { BriefDates } from "./cards/brief-dates";
import type { DirectionAsk } from "./cards/brief-direction";

const fr = { masterBrief };

const t = fr.masterBrief;

// The field of each thing the Brief lacks (briefMissing's words).
const MISSING_FIELD: Record<string, string> = {
  [t.missing.mix]: BRIEF_FIELDS.mix,
  [t.missing.mastering]: BRIEF_FIELDS.mastering,
  [t.missing.direction]: BRIEF_FIELDS.direction,
};

/**
 * The Brief step in cards (audit Master et Distribution du 04/12/2026, lot
 * 3; same form as the Brief de sortie and the Brief de cadrage): it opens
 * directly, pre-filled. For the owner, the gesture first (« Compléter le
 * Brief » or « Enregistrer le Brief »), « Préparer un échange » beside it;
 * then Personnes (cards, « Même ingénieur » as Oui / Non), Direction
 * artistique (« Nadia Benali la donne » once, or its cards), Livraison
 * (cards, the optional behind « + Ajouter »), the four dates on the
 * Planche, and « Enregistrer le Brief » at the bottom. No grid « libellé |
 * valeur », no « À décider » list, no « Questions à l'équipe » section.
 * Recorded and unchanged: what follows (NextLine). For the person asked the
 * direction, her gesture heads the page (the page's lead) and the Brief
 * folds under « Le Brief en cours ».
 */
export function BriefStep({
  step,
  exchange,
  projectTitle,
  titles = null,
  lead = false,
  steps = [],
  release = null,
  releaseName,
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
  // The release the dates count from (ISO), and its name on the Planche.
  release?: string | null;
  releaseName: string;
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
    canSeeBudget: view.canSeeBudget,
    brief: view.brief,
    engineers: view.engineers,
    others: view.others,
    members: view.members,
    canAddContact: view.canAddContact,
    validators: view.validators,
    designations: step.designations,
    changedBy: step.changedBy,
    usualRevisions: step.usualRevisions,
    usualRates: view.usualRates,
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
      <StepSection
        id={BRIEF_ANCHORS.people}
        className="scroll-mt-24"
        title={t.cards.people}
      >
        <BriefPeople {...facts} />
      </StepSection>
      <BriefCards
        facts={facts}
        ask={ask}
        distributionFormats={view.distributionFormats}
        titles={
          titles && titles.length > 0 ? (
            <BriefTitles
              key="titles"
              projectId={view.projectId}
              titles={titles}
              common={{
                direction: view.brief.direction,
                references: view.brief.references,
                constraints: view.brief.constraints,
              }}
              canEdit={canEdit}
            />
          ) : undefined
        }
      />
      {/* The Planche names itself « Dates » (its title, beside Planning /
          Liste): no section title above it. */}
      <div id={BRIEF_ANCHORS.dates} className="mt-3.5 scroll-mt-24">
        <BriefDates
          projectId={view.projectId}
          dates={step.dates}
          release={release}
          releaseName={releaseName}
          canEdit={canEdit}
          error={null}
        />
      </div>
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
