import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ParticipationsModal } from "@/components/legal/participations/participations-modal";
import { dealScheduleLate } from "@/components/projects/deal-schedule-late";
import { DealScheduleLine } from "@/components/projects/deal-schedule-line";

import { TitlesBoard } from "@/components/projects/titles/titles-board";
import {
  TitlesHeader,
  TitlesViewsSwitch,
} from "@/components/projects/titles/titles-head";
import { can } from "@/lib/auth/access";
import { todayInParis } from "@/lib/contracts/types";
import { loadDealNegotiators } from "@/lib/deals/project-schedules";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { loadProjectDealSchedule } from "@/lib/projects/deal-schedule-queries";
import { canEditProject } from "@/lib/projects/edit-access";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { loadTitleRecap } from "@/lib/projects/recap";
import { titleBoardChoices } from "@/lib/projects/title-board";
import { loadTitleSteps } from "@/lib/projects/title-lines-steps";
import { allInOrder } from "@/lib/utils/parallel";
import { withRelease } from "@/lib/distribution/scope";
import { PARTICIPATIONS_PARAM } from "@/lib/ui/legal-steps";
import { loadTitleDeposits } from "@/lib/release/collective-releases";
import { releaseDistributionTone } from "@/lib/release/collective-rules";
import { loadWorkflowStates } from "@/lib/workflow-status/load";

export const metadata = { title: fr.titleTracks.title };

/**
 * « Titres » of a launched collective project, « Suivi », where it opens
 * since 12/12/2026 (Ibé 09/12/2026, D9): each title's five steps,
 * Négociation → Contrat → Son → Déclaration → Distribution, a late one in
 * the overdue ink; the team's recap since the retours d'Ibé du 18/11/2026
 * (lot 2, loadTitleRecap; « Par artiste » until 12/12/2026, its own entry
 * « Titres et artistes » until 25/11/2026). « Parcours » (/tracks) is the
 * other view of the same head (TitlesHeader). Never shown for another
 * project (404, no entry in its navigation). Only its owner writes (the
 * database decides again on each gesture): « Ajouter un titre », « Changer
 * l'artiste principal », and the rows' « ⋯ » (« Relancer » a late row).
 */
export default async function ProjectTitlesPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/titles">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  if (!project.collective) notFound();
  // A launched project: only its owner writes (is_project_owner).
  const canManage = canEditProject(access, project);
  // « Transmettre au business manager » (PDS MIC): its owner and the
  // direction (transmit_participations decides again).
  const canTransmit = canManage || can(access, "validate");
  const [board, flows, deposits, schedule, negotiators] = await Promise.all([
    loadTitleRecap(project, access),
    loadWorkflowStates(project.id),
    // Each title's release deposit (lot 15).
    loadTitleDeposits(project.id),
    // The shoot and the deals' deadlines (PDS MIC, 04/12/2026).
    loadProjectDealSchedule(project.id),
    canTransmit ? loadDealNegotiators() : Promise.resolve([]),
  ]);
  const today = todayInParis(new Date());
  const workflows = flows?.workflows ?? [];
  const [{ masterOptions, artists }, steps] = await Promise.all([
    titleBoardChoices(project, board.titles, canManage),
    // The steps' sessions and Déclaration (the Juridique's points, read
    // with manage_legal once the project has a Juridique).
    loadTitleSteps({
      projectId: project.id,
      titles: board.titles,
      legal: board.canReadLegal && workflows.includes("legal"),
      schedule: schedule?.schedule ?? null,
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <TitlesHeader
        titles={board.titles}
        project={project}
        canManage={canManage}
        canOpenLegal={can(access, "manage_legal")}
        choices={{ masterOptions, artists }}
        view="titles"
      />
      {query[PARTICIPATIONS_PARAM] !== undefined &&
        can(access, "manage_legal") && (
          <Suspense fallback={null}>
            <ParticipationsModal project={project} access={access} />
          </Suspense>
        )}
      <TitlesBoard
        views={<TitlesViewsSwitch projectId={project.id} current="artists" />}
        aside={
          schedule && (
            <DealScheduleLine
              projectId={project.id}
              initial={schedule}
              schedule={schedule.schedule}
              canEdit={schedule.canEdit}
              late={dealScheduleLate(schedule.schedule, board, today)}
            />
          )
        }
        today={today}
        steps={steps}
        transmit={
          canTransmit && negotiators.length > 0
            ? {
                negotiators,
                dueOn: schedule?.schedule?.dealsDueOn ?? null,
                today,
              }
            : null
        }
        projectId={project.id}
        recap={board}
        canManage={canManage}
        artists={artists}
        masterOptions={masterOptions}
        links={{
          tracks: true,
          master: workflows.includes("master")
            ? routes.projectMaster(project.id)
            : null,
          distribution: workflows.includes("distribution")
            ? Object.fromEntries(
                Object.entries(deposits).map(([titleId, d]) => {
                  const state = fr.collectiveReleases.distribution[
                    d.distribution.key
                  ](d.distribution.number);
                  return [
                    titleId,
                    {
                      href: withRelease(
                        routes.projectRelease(project.id),
                        d.releaseId,
                      ),
                      label: d.withCompilation
                        ? fr.projectTitles.board.distribution.withCompilation(
                            state,
                          )
                        : state,
                      tone: releaseDistributionTone[d.distribution.key],
                    },
                  ];
                }),
              )
            : null,
        }}
      />
    </div>
  );
}
