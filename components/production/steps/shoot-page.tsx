import type { DeliverableStepProps } from "@/lib/marketing/plan/page-props";
import { ProductionStepPanel } from "@/components/production/journey/production-step-panel";
import { stepContext } from "@/lib/production/journey/context";
import { notFound, redirect } from "next/navigation";

import { EquipmentReturnSection } from "@/components/production/shoot/equipment-return-section";
import { IncidentsSection } from "@/components/production/shoot/incidents-section";
import { ShootFilesSection } from "@/components/production/shoot/shoot-files-section";
import { ShootReportSection } from "@/components/production/shoot/shoot-report-section";
import { ShootStateSection } from "@/components/production/shoot/shoot-state-section";
import { ShootDay } from "@/components/production/shoot/shoot-day";
import { ConfirmShootButton } from "@/components/production/shoot/confirm-shoot-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ShootContractNotice } from "@/components/legal/contract-gaps-notice";
import { can } from "@/lib/auth/access";
import { loadContractGaps } from "@/lib/legal/contract-gaps";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { productionShoot } from "@/lib/i18n/fr/production-shoot";
import { productionShootExternal } from "@/lib/i18n/fr/production-shoot-external";
import { todayInParis } from "@/lib/insights/dates";
import { effectiveLogistics } from "@/lib/production/logistics";
import { proposedFollowUps } from "@/lib/production/shoot/follow-ups";
import { shootReport } from "@/lib/production/shoot/report";
import { loadProductionSheet } from "@/lib/production/sheet";
import { preprodFor, shootFor } from "@/lib/production/tab-data";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { isShootEnded } from "@/lib/production/shoot/rules";
import { formatDay } from "@/lib/utils/day";
import { allInOrder } from "@/lib/utils/parallel";

const fr = { productionShoot, productionShootExternal };

const t = fr.productionShoot;

/**
 * Marketing › Production › one deliverable › Tournage (ticket « Workflow
 * Production complet », parcours 11 to 13): the shoot's state, the
 * declarations on rushes, sources and backup, the incidents, the
 * equipment's return and the shoot report. Everything shown as a state, a
 * count or a blocker is computed by code; a declaration is a person's word,
 * never a check of the files. Written by the owner while the « production »
 * stage runs; read by whoever sees the project.
 */
export async function ProductionShootBody({
  params,
}: DeliverableStepProps) {
  const { projectId, deliverableId } = await params;
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  const data = await loadProductionSheet(projectId, deliverableId, access);
  if (!data) notFound();
  const sheet = data.sheet;
  if (!sheet) redirect(routes.projectProductionSheet(projectId, deliverableId));

  const [shootData, preprod, contractGaps] = await Promise.all([
    shootFor(projectId, deliverableId, access),
    preprodFor(projectId, deliverableId, access),
    // A collective (lot 12): the shoot waits for the contracts of the titles
    // this deliverable targets (signed, or a waiver of the shoot).
    project.collective
      ? loadContractGaps(projectId, "shoot", deliverableId)
      : Promise.resolve([]),
  ]);
  if (!shootData) notFound();
  const { shoot, incidents, equipment, openTaskTitles } = shootData;
  const today = todayInParis();
  const shootDate = effectiveLogistics(sheet.logistics, data.heritage.fiche)
    .shootDate.value;
  const report = shootReport(shoot, incidents, equipment);
  const followUps = proposedFollowUps({
    deliverableTitle: data.deliverable.title,
    shoot,
    incidents,
    equipment,
    openTaskTitles,
    today,
    directorPersonId:
      sheet?.director?.kind === "person" ? sheet.director.id : null,
  });
  const canOrganize = data.canOrganize;
  const status =
    data.stageState !== "in_progress"
      ? t.locked
      : !canOrganize
        ? t.readOnly
        : null;
  const common = { projectId, sheetId: sheet.id, canOrganize };
  const contractNotice =
    contractGaps.length > 0 ? (
      <ShootContractNotice
        projectId={projectId}
        gaps={contractGaps}
        canOpenLegal={can(access, "manage_legal")}
      />
    ) : null;

  const { step: journeyStep, steps: journeySteps } = await stepContext(
    projectId,
    deliverableId,
    "shoot",
  );
  // External: the company holds the shoot; PDS confirms it happened, the
  // incidents stay (proto BODY.shoot, Artefact § 14).
  if (sheet.organization.kind === "external") {
    const x = fr.productionShootExternal;
    const ended = isShootEnded(shoot.state);
    return (
      <ProductionStepPanel
        projectId={projectId}
        deliverableId={deliverableId}
        step={journeyStep}
        steps={journeySteps}
        closed={Boolean(sheet.closedAt)}
      >
        {ended ? (
          <ToneCallout tone="success">
            <b className="font-semibold">{x.done}</b>
          </ToneCallout>
        ) : (
          <>
            <p>
              {x.planned(
                shootDate ? formatDay(shootDate) : null,
                sheet.logistics.locationName,
              )}
            </p>
            {contractNotice ??
              (canOrganize && journeyStep.status !== "upcoming" && (
                <ConfirmShootButton projectId={projectId} sheetId={sheet.id} />
              ))}
          </>
        )}
        <IncidentsSection
          {...common}
          incidents={incidents}
          members={data.members}
          contacts={data.contacts}
        />
      </ProductionStepPanel>
    );
  }
  return (
    <ProductionStepPanel
      projectId={projectId}
      deliverableId={deliverableId}
      step={journeyStep}
      steps={journeySteps}
    >
      {status && <p className="text-sm text-muted-foreground">{status}</p>}
      <ShootStateSection
        {...common}
        shoot={shoot}
        shootDate={shootDate}
        ready={sheet.readyAt !== null}
        contractBlocked={contractNotice}
        preproductionHref={routes.projectProductionStep(
          projectId,
          deliverableId,
          "readiness",
        )}
      />
      {(sheet.readyAt !== null || shoot.state === "in_progress") && (
        <ShootDay
          callSheet={preprod?.callSheet ?? null}
          logistics={sheet.logistics}
          needs={data.needs}
          actions={preprod?.actions ?? []}
          openIncidents={incidents.filter((i) => i.resolvedAt === null).length}
          incidentsHref="#shoot-incidents"
        />
      )}
      <ShootFilesSection
        {...common}
        shoot={shoot}
        blockers={report.postBlockers}
        members={data.members}
        contacts={data.contacts}
      />
      <IncidentsSection
        {...common}
        incidents={incidents}
        members={data.members}
        contacts={data.contacts}
      />
      <EquipmentReturnSection
        {...common}
        equipment={equipment}
        closingBlockers={report.closingBlockers}
        today={today}
        members={data.members}
        contacts={data.contacts}
      />
      <ShootReportSection
        {...common}
        shoot={shoot}
        shootDate={shootDate}
        report={report}
        followUps={followUps}
        members={data.members}
      />
    </ProductionStepPanel>
  );
}
