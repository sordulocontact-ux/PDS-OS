import Link from "next/link";

import { ConfirmButton } from "@/components/legal/confirmation/confirm-button";
import { PlanPreview } from "@/components/legal/confirmation/plan-preview";
import { SourceAnswers } from "@/components/legal/confirmation/source-answers";
import { TitleBoard } from "@/components/legal/confirmation/title-board";
import type { DecideContext } from "@/components/legal/confirmation/title-contract-row";
import { StepWaiting } from "@/components/shell/journey/step-waiting";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { legal } from "@/lib/i18n/fr/legal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { joinNames } from "@/lib/legal/contracts/decision-view";
import type { Confirmation } from "@/lib/legal/confirmation/queries";
import type { PreviewGroup } from "@/lib/legal/confirmation/synthesis";
import type {
  IntakeQuestion,
  NotAskedQuestion,
} from "@/lib/legal/intake/types";
import type { JourneyStep } from "@/lib/ui/journey";
import { formatInstant } from "@/lib/utils/instant";

const fr = { legal, legalContracts };

/**
 * The Confirmation, consolidated by title (retours d'Ibé « PDS MIC 3 », 04
 * et 05; « Ne plus jamais utiliser une page de confirmation composée de
 * longues listes brutes »): the decisions to make first, each opening its
 * title on the decision; the project's rules once; one line per title
 * (parties, contract, SACEM, next action), its detail in a side sheet; then,
 * for whoever confirms, the plan's actions by title with who and when, the
 * one decision, and the answers it came from, folded. Once confirmed: who
 * confirmed and when in one quiet line, the titles still there to decide
 * and follow.
 */
export function ConfirmationView({
  projectId,
  confirmation: c,
  step,
  canAct,
  decide,
  preview,
  questions,
  notAsked,
}: {
  projectId: string;
  confirmation: Confirmation;
  step: JourneyStep | undefined;
  // `manage_legal`: may confirm and decide (JUR-04).
  canAct: boolean;
  decide: DecideContext;
  // The actions the plan will hold, by title (before confirming).
  preview: PreviewGroup[];
  questions: IntakeQuestion[];
  notAsked: NotAskedQuestion[];
}) {
  const t = fr.legal.confirmation;
  if (
    c.status === "not_started" ||
    (c.status !== "confirmed" && c.openQuestions > 0)
  )
    return null;
  const confirmed = c.status === "confirmed" && c.confirmedAt;
  // The people whose agreement is still to decide, once each.
  const undecided = [
    ...new Map(
      c.titles.flatMap((title) =>
        title.decisions.flatMap((d) =>
          d.kind === "contract" ? [[d.personKey, d.name] as const] : [],
        ),
      ),
    ).values(),
  ];
  const board = (
    <TitleBoard
      titles={c.titles}
      rules={c.rules}
      canAct={canAct}
      decide={decide}
    />
  );
  const sources = (
    <SourceAnswers
      projectId={projectId}
      questions={questions}
      notAsked={notAsked}
      canAct={canAct}
    />
  );

  if (confirmed)
    return (
      <>
        <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
          {t.confirmed(formatInstant(c.confirmedAt!), c.confirmedBy)}{" "}
          <Link
            href={routes.projectLegalStep(projectId, "plan")}
            className="text-foreground underline underline-offset-4"
          >
            {t.openPlan}
          </Link>
        </p>
        {board}
        {sources}
      </>
    );

  return (
    <>
      {c.reopened && <ToneCallout tone="warning">{t.reopened}</ToneCallout>}
      {!canAct && <StepWaiting step={step} />}
      {board}
      {canAct && (
        <>
          <PlanPreview groups={preview} />
          <div className="flex flex-col gap-2">
            {/* The plan will not launch while an agreement is undecided:
                said before the click (audit du 29/11/2026), each decision
                being in « À décider » above. */}
            {undecided.length > 0 && (
              <ToneCallout tone="info">
                {fr.legalContracts.agreements.plan.launchFirst(
                  joinNames(undecided),
                  undecided.length > 1,
                )}
              </ToneCallout>
            )}
            <p className="text-caption text-muted-foreground">{t.notice}</p>
            <ConfirmButton
              projectId={projectId}
              label={c.reopened ? t.confirmAgain : t.confirm}
            />
          </div>
        </>
      )}
      {sources}
    </>
  );
}
