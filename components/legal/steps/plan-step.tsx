import { MappingPanel } from "@/components/legal/contracts/mapping-panel";
import { TemplateRequestCard } from "@/components/legal/contracts/template-request-card";
import { TitleContractsRecap } from "@/components/legal/title-contracts/title-contracts-recap";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { LotCard } from "@/components/legal/plan/lot-card";
import { PlanPeople } from "@/components/legal/plan/plan-people";
import { PlanTitles } from "@/components/legal/plan/plan-titles";
import { PlanView } from "@/components/legal/plan/plan-view";
import { PlanLater, PlanWaiting } from "@/components/legal/plan/plan-waiting";
import { EmptyNote } from "@/components/shell/empty-state";
import { StepSection } from "@/components/shell/journey/step-section";
import { Fold } from "@/components/ui/fold";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { todayInParis } from "@/lib/insights/dates";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { undecidedAgreements } from "@/lib/legal/contracts/decision-view";
import { requestStatesOf } from "@/lib/legal/contracts/template-requests";
import { demarcheOfItem } from "@/lib/legal/demarches/build";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { planWork } from "@/lib/legal/plan/work";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import { legalStepHref } from "@/lib/ui/legal-steps";

const fr = { legalContracts, legalDemarches };

// The views of a launched plan (`?vue=`), « Par actions » by default.
const VIEWS = { actions: null, people: "artistes", titles: "titres" } as const;
type View = keyof typeof VIEWS;
// Shown open under the priority; the others folded (PDS MIC 3, 10: « trois
// à cinq lots »).
const OPEN_LOTS = 4;

/**
 * Plan d'action. Before the launch: the contracts to provide for, confirmed
 * together, then the démarches to keep, give and date. Launched (retours
 * d'Ibé « PDS MIC 3 », 06 et 10): « que dois-je faire maintenant ? » — one
 * priority, then by actions (lots of identical gestures, what waits for an
 * answer, what comes later, folded), by artists or by titles. The fiches
 * and contracts go by person, the splits and the SACEM by title.
 */
export async function PlanStep({
  projectId,
  vue = null,
}: {
  projectId: string;
  vue?: string | null;
}) {
  const ctx = await legalJourneyContext(projectId);
  const {
    project,
    plan,
    tracking,
    agreements,
    clearances,
    templateRequests,
    direction,
  } = ctx;
  // The direction decides on the templates asked from this project here.
  const toDecide = clearances.canValidate
    ? templateRequests.filter((r) => r.status === "draft")
    : [];
  const requests = requestStatesOf(templateRequests);
  const decisions = toDecide.length > 0 && (
    <div className="flex flex-col gap-4">
      {toDecide.map((request) => (
        <TemplateRequestCard
          key={request.id}
          projectId={projectId}
          request={request}
        />
      ))}
    </div>
  );
  const directionName = direction ?? fr.legalDemarches.direction;

  if (plan.state !== "launched" || tracking.state !== "tracking") {
    // A collective: the contracts each title needs, reminded above the
    // people's (confirmed in the title's step).
    const titleContracts = project.collective &&
      plan.state !== "needs_confirmation" && (
        <TitleContractsRecap
          projectId={projectId}
          masterIds={project.masters.map((m) => m.id)}
        />
      );
    const contracts = agreements.rows.length > 0 &&
      plan.state !== "needs_confirmation" && (
        <StepSection
          id="legal-contracts"
          title={fr.legalContracts.agreements.mappingTitle}
        >
          <MappingPanel
            projectId={projectId}
            rows={agreements.rows}
            approval={agreements.approval}
            organizationId={clearances.organizationId}
            requests={requests}
            direction={directionName}
          />
        </StepSection>
      );
    return (
      <LegalStepFrame projectId={projectId} stepKey="plan">
        {/* 28 px between sections, as between the plan's own. */}
        <div className="flex flex-col gap-7">
          {decisions}
          {titleContracts}
          {contracts}
          <PlanView
            projectId={projectId}
            plan={plan}
            undecided={undecidedAgreements(agreements.rows).map((r) => ({
              key: r.key,
              name: r.name,
            }))}
          />
        </div>
      </LegalStepFrame>
    );
  }

  // A collective's titles still to attach, credit or confirm.
  const layout = project.collective ? await legalTitleLayout(projectId) : null;
  const titleSteps = (layout?.scopes ?? []).flatMap((scope) =>
    scope.titleId
      ? scope.steps
          .filter((step) =>
            /^(attach|title-contracts|title-credits):/.test(step.key),
          )
          .map((step) => ({ step, title: scope.label }))
      : [],
  );
  const work = planWork({
    projectId,
    demarches: ctx.demarches,
    steps: ctx.steps,
    forms: ctx.forms,
    agreements: agreements.rows,
    titles: ctx.confirmation.titles,
    added: tracking.added,
    addedNames: tracking.addedItems.flatMap((item) => {
      const demarche = demarcheOfItem(item);
      return demarche ? [demarche.title] : [];
    }),
    titleSteps,
    viewer: {
      personId: ctx.access.personId,
      canValidate: clearances.canValidate,
    },
    owner: { personId: project.ownerPersonId, name: project.ownerName },
    today: todayInParis(),
  });
  const view: View =
    (Object.keys(VIEWS) as View[]).find((v) => VIEWS[v] === vue) ?? "actions";
  const w = fr.legalDemarches.work;
  const [priority, ...next] = work.lots;
  const shown = next.slice(0, OPEN_LOTS);
  const more = next.slice(OPEN_LOTS);
  const href = legalStepHref(projectId, "plan");
  const lots = (list: typeof next) =>
    list.map((lot) => (
      <LotCard key={lot.key} projectId={projectId} lot={lot} />
    ));

  return (
    <LegalStepFrame projectId={projectId} stepKey="plan">
      <div className="flex flex-col gap-7">
        {decisions}
        {priority ? (
          <LotCard projectId={projectId} lot={priority} priority />
        ) : (
          <EmptyNote>{w.nothing}</EmptyNote>
        )}
        <div className="flex flex-col gap-4">
          <SegmentedLinks
            label={w.views.label}
            className="self-start"
            options={(Object.keys(VIEWS) as View[]).map((v) => ({
              key: v,
              href: VIEWS[v] ? `${href}?vue=${VIEWS[v]}` : href,
              label: w.views[v],
              current: v === view,
            }))}
          />
          {view === "actions" && (
            <div className="flex flex-col gap-7">
              {shown.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  {lots(shown)}
                  {more.length > 0 && (
                    <Fold summary={w.more(more.length)}>{lots(more)}</Fold>
                  )}
                </div>
              )}
              <PlanWaiting projectId={projectId} groups={work.waiting} />
              <PlanLater steps={work.later} />
            </div>
          )}
          {/* Mounted in every view: their side sheets open from a lot or a
              démarche (`?ouvrir=`, `?sacem=`). */}
          <PlanPeople
            projectId={projectId}
            people={work.people}
            agreements={agreements.rows}
            showTable={view === "people"}
            organizationId={clearances.organizationId}
            requests={requests}
            direction={directionName}
          />
          <PlanTitles
            titles={ctx.confirmation.titles}
            splits={work.splits}
            showTable={view === "titles"}
            canAct
            decide={{
              projectId,
              agreements: agreements.rows,
              organizationId: clearances.organizationId,
              requests,
              direction: directionName,
            }}
          />
        </div>
      </div>
    </LegalStepFrame>
  );
}
