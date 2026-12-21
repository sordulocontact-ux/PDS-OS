import { AccordsExtra } from "@/components/legal/frieze/accords-extra";
import { DossierMenu } from "@/components/legal/frieze/dossier-menu";
import { LegalFrieze } from "@/components/legal/frieze/legal-frieze";
import { PointCards } from "@/components/legal/frieze/point-cards";
import { PointLines } from "@/components/legal/frieze/point-lines";
import {
  LegalStepPanel,
  legalStepChoices,
} from "@/components/legal/legal-step-panel";
import { JourneyLayout } from "@/components/shell/journey/journey-layout";
import {
  StepPanel,
  type StepSlots,
} from "@/components/shell/journey/step-panel";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import { StepToolsBlock } from "@/components/shell/module/step-tools-block";
import { legalJourney } from "@/lib/i18n/fr/legal-journey";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { accordCards } from "@/lib/legal/person-cards";
import { pointLines } from "@/lib/legal/point-lines";
import {
  pointOf,
  type LegalPoint,
  type LegalPointKey,
} from "@/lib/legal/points";
import { stepFinished } from "@/lib/legal/title-groups";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";

const fr = { legalJourney };

/**
 * The Juridique as a frieze of points (docs/VISION-UX.md § 4, proto
 * « juridique-par-son », Sacha 03 and 04/12/2026), a collective's son
 * (LegalSonFrame) or a project of its own (LegalStepFrame): the head
 * (`head`, given the point and the step shown), the frieze, then the open
 * point alone, full width. A point of one step shows that step; a point of
 * lines (« Accord », « Fiches », « Dossier ») a line per step, the one of
 * the address (`stepKey`) open in place with its gestures (`children`, the
 * step as its page renders it). At a point's own address (`point`), its
 * lines at rest. `folded`: the agreements that ask nothing, at the foot of
 * « Accord »; `steps`: the steps the open one's prerequisites are read
 * among.
 */
export async function LegalPointsFrame({
  projectId,
  points,
  steps,
  folded,
  stepKey,
  point: pointKey = null,
  head,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  points: LegalPoint[];
  steps: JourneyStep[];
  folded: JourneyStep[];
  stepKey: string | null;
  point?: LegalPointKey | null;
  head: (
    point: LegalPoint | null,
    shown: JourneyStep | null,
  ) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const ctx = await legalJourneyContext(projectId);
  const without = new Set(folded.map((s) => s.key));
  // One of the folded agreements open shows « Accord ».
  const point =
    pointOf(points, { stepKey, point: pointKey }) ??
    (stepKey && without.has(stepKey)
      ? (points.find((p) => p.key === "accords") ?? null)
      : null);
  const shown = stepKey ? (steps.find((s) => s.key === stepKey) ?? null) : null;
  if (stepKey && !shown) return null;
  // Where a note written from the head goes by default: the open step,
  // else the point's first (a point at rest).
  const noteKey = shown?.key ?? point?.steps[0]?.key ?? null;
  const own = noteKey ? ctx.steps.find((s) => s.key === noteKey) : undefined;
  const panel = shown && (
    <LegalStepPanel
      projectId={projectId}
      shown={shown}
      steps={ctx.steps}
      spine={steps}
      // A line's tools are once at the point's foot.
      withTools={!point?.lines}
      {...slots}
    >
      {children}
    </LegalStepPanel>
  );
  let view: React.ReactNode = panel;
  if (point?.lines) {
    // A point of one line keeps it open: nothing to close it to.
    const single = point.steps.length === 1;
    const readOnly = !shown && point.state === "todo";
    // « Accords »: one card per person (audit du 04/12/2026).
    const accords =
      point.key === "accords"
        ? accordCards({
            steps: point.steps,
            folded,
            demarches: ctx.demarches,
            all: steps,
          })
        : null;
    const list = accords ? (
      <PointCards
        cards={accords.cards}
        folded={accords.folded}
        open={shown?.key ?? null}
        closeHref={
          accords.cards.length + accords.folded.length > 1 ? point.href : null
        }
        readOnly={readOnly}
        extra={readOnly ? undefined : <AccordsExtra projectId={projectId} />}
      >
        {panel}
      </PointCards>
    ) : (
      <PointLines
        lines={pointLines(point, ctx.demarches)}
        open={shown?.key ?? null}
        closeHref={single ? null : point.href}
        readOnly={readOnly}
      >
        {panel}
      </PointLines>
    );
    // At rest and locked: what unlocks it, above its lines read only.
    view =
      !shown && point.state === "todo" ? (
        <StepPanel
          step={point.steps.find((s) => !stepFinished(s)) ?? point.steps[0]}
          steps={steps}
          blockedLabel={fr.legalJourney.blocked}
        >
          {list}
        </StepPanel>
      ) : (
        list
      );
  }
  // Confirmed: the Dossier's steps are off the frieze, its answers changed
  // from the header's « ⋯ » (Sacha, 17/12/2026).
  const questions = ctx.steps.find((s) => s.key === "framing");
  const confirmed = ctx.steps.some(
    (s) => s.key === "confirmation" && s.status === "done",
  );
  return (
    <JourneyLayout
      head={
        <>
          {head(point, shown)}
          {own && (
            <ModuleAttention
              stepRef={{ projectId, module: "legal", stepKey: own.key }}
              modules={["legal"]}
              steps={legalStepChoices(ctx.steps)}
            />
          )}
        </>
      }
      frieze={<LegalFrieze points={points} open={point?.key ?? null} />}
    >
      {view}
      {confirmed && questions && stepKey !== "framing" && (
        <DossierMenu
          href={questions.href}
          collective={ctx.project.collective}
        />
      )}
      {/* « Signaler un blocage », « Noter une information »: once under a
          point of lines, for its open line (else its first), never in each
          line (Sacha, 03/12/2026). */}
      {point?.lines && own && (
        <div className="mt-6 flex flex-col gap-3.5 empty:hidden">
          <StepToolsBlock
            stepRef={{ projectId, module: "legal", stepKey: own.key }}
            steps={legalStepChoices(ctx.steps)}
            locked={isLocked(own.status) || own.status === "obsolete"}
          />
        </div>
      )}
    </JourneyLayout>
  );
}
