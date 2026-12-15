import { notFound, redirect } from "next/navigation";

import { ProjectDealButton } from "@/components/deals/project-deal-button";
import { ContractGapsCallout } from "@/components/legal/contract-gaps-notice";
import { loadContractGaps } from "@/lib/legal/contract-gaps";
import { FramingDeliverable } from "@/components/overview/framing-deliverable";
import { OverviewNow } from "@/components/overview/overview-now";
import { OverviewProgress } from "@/components/overview/overview-progress";
import { ProjectInfoButton } from "@/components/overview/project-info-button";
import { CreativeTeam } from "@/components/projects/creative-team";
import { HandoverFacts } from "@/components/projects/handover-facts";
import { ProjectCover } from "@/components/projects/project-cover";
import { ProjectCoverEdit } from "@/components/projects/project-cover-edit";
import { ProjectHeader } from "@/components/projects/project-header";
import { TitlesActions } from "@/components/projects/titles/titles-actions";
import { TitlesBoard } from "@/components/projects/titles/titles-board";
import { TitleLines } from "@/components/projects/titles/title-lines";
import { TitlesRecapCompact } from "@/components/projects/titles/titles-recap-compact";
import { UnlaunchedOverview } from "@/components/projects/unlaunched-overview";
import { PageSection } from "@/components/shell/page-section";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { BlockFact } from "@/components/ui/fact-block";
import { ViewLink } from "@/components/ui/view-link";
import { can, type Access } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { workflowCards, workflowsFinished } from "@/lib/overview/cards";
import { loadShellJourneys } from "@/lib/overview/journeys";
import { planLaunchedAt } from "@/lib/plan/queries";
import {
  listCreativePeople,
  listProjectCreatives,
} from "@/lib/projects/creatives";
import { canEditProject } from "@/lib/projects/edit-access";
import { handoverTitlesOf } from "@/lib/projects/title-rules";
import { projectCoverUrls } from "@/lib/projects/covers";
import { projectKindLabel } from "@/lib/projects/labels";
import { getProject, listAssignablePeople } from "@/lib/projects/queries";
import { loadTitleRecap } from "@/lib/projects/recap";
import { loadTitleLines } from "@/lib/projects/title-lines";
import { titleBoardChoices } from "@/lib/projects/title-board";
import type { ProjectDetail } from "@/lib/projects/types";
import { projectCollectiveHue } from "@/lib/ui/category-hues";
import { OVERVIEW_PARAM, OVERVIEW_VALUE } from "@/lib/ui/project-sections";
import { allInOrder } from "@/lib/utils/parallel";
import { loadWorkflowStates } from "@/lib/workflow-status/load";

/**
 * Where a project opens (retour d'Akili du 05/11/2026, proto « Vue
 * d'ensemble » validated by Sacha 10/11): its cover, name and « Artiste ·
 * Type », « Informations » as a quiet action; then two zones, one title
 * each — « Maintenant » (the viewer's first action, the Cadrage first) and
 * « Progression » (the Cadrage's steps before « Lancer le plan », the
 * workflows after); then, before the launch, the Cadrage's deliverable
 * (« Ce qui dépend d'un autre workflow » removed 23/11/2026). No state pills, no rules between sections.
 * Everything read from the journeys and the workflows (docs/ARCHITECTURE.md
 * § 3 ter, § 8 ter), nothing stored. A project not accepted yet shows its
 * one gesture and what is transmitted (UnlaunchedOverview). A collective
 * shows its recap (retours d'Ibé du 18/11/2026, lot 2): one row per
 * artist, read only, « Tout voir » to « Titres et artistes »; last, since
 * it is long (23/11/2026). Any other project: unchanged.
 * A launched collective opens on its titles (Ibé 09/12/2026, D9; Sacha
 * 11/12/2026): « Titres », each title's five steps; its overview stays
 * here, asked for by name (`?vue=ensemble`, its « Vue d'ensemble » entry,
 * lib/ui/project-sections.ts).
 */
export default async function ProjectOverviewPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const [access, project] = await allInOrder([
    requireApproved(),
    getProject(projectId),
  ]);
  if (!project) notFound();
  if (
    project.collective &&
    project.stages.length > 0 &&
    query[OVERVIEW_PARAM] !== OVERVIEW_VALUE
  )
    redirect(routes.projectTitles(project.id));

  if (project.stages.length === 0) {
    const canTransmit = can(access, "assign_projects");
    const canManage = canTransmit || canEditProject(access, project);
    const [creatives, candidates, people, covers, titles] = await Promise.all([
      listProjectCreatives(project.id),
      canManage && access.organizationId
        ? listCreativePeople(access.organizationId)
        : Promise.resolve([]),
      canTransmit && access.organizationId
        ? listAssignablePeople(access.organizationId)
        : Promise.resolve([]),
      projectCoverUrls([coverSource(project)], "full"),
      collectiveTitles(project, access),
    ]);
    return (
      <UnlaunchedOverview
        project={project}
        viewerPersonId={access.personId}
        canTransmit={canTransmit}
        people={people}
        creatives={creatives}
        subtitle={projectSubtitle(project)}
        status={collectiveStatus(project)}
        cover={
          <OverviewCover
            project={project}
            url={covers.get(project.id) ?? null}
            // Before acceptance, the direction (create_projects) changes it.
            organizationId={
              can(access, "create_projects") ? access.organizationId : null
            }
          />
        }
        creativeTeam={
          <CreativeTeam
            projectId={project.id}
            members={creatives}
            candidates={candidates}
            canManage={canManage}
          />
        }
        titles={titles.section}
        handoverTitles={titles.handover}
      />
    );
  }

  // A collective's titles have their own section once accepted (« Titres
  // et artistes », lot 6 of docs/pds-mic-plan.md); the overview opens on
  // their recap, read only (its « Caler le call » is not read).
  const [
    all,
    flows,
    launchedAt,
    creatives,
    covers,
    shootGaps,
    releaseGaps,
    recap,
    titleLines,
  ] = await Promise.all([
    loadShellJourneys(project.id),
    loadWorkflowStates(project.id),
    planLaunchedAt(project.id),
    listProjectCreatives(project.id),
    projectCoverUrls([coverSource(project)], "full"),
    // A collective (lot 12): the missing participation contracts, said
    // upstream (décision 6).
    project.collective
      ? loadContractGaps(project.id, "shoot")
      : Promise.resolve([]),
    project.collective
      ? loadContractGaps(project.id, "release")
      : Promise.resolve([]),
    project.collective
      ? loadTitleRecap(project, access, { planCalls: false })
      : Promise.resolve(null),
    project.collective ? loadTitleLines(project.id) : Promise.resolve(null),
  ]);
  const framing =
    all.journeys.find((journey) => journey.module === "framing")?.steps ?? [];
  const brief = framing.find((step) => step.key === "brief");
  // A launched project: only its owner writes (is_project_owner).
  const canEditCover = canEditProject(access, project);
  // canEditCover: its owner while she pilots projects.
  const canOpenDeal = can(access, "validate") || canEditCover;
  const t = fr.projectShell.overview;
  const cards =
    launchedAt && flows
      ? workflowCards({
          projectId: project.id,
          workflows: flows.workflows,
          states: flows.states,
          journeys: all,
        })
      : [];

  return (
    <div className="flex flex-col gap-6">
      <ProjectHeader
        projectId={project.id}
        title={project.title}
        subtitle={projectSubtitle(project)}
        status={collectiveStatus(project)}
        media={
          <OverviewCover
            project={project}
            url={covers.get(project.id) ?? null}
            organizationId={canEditCover ? access.organizationId : null}
          />
        }
        actions={
          <>
            <ProjectInfoButton>
              <div className="flex flex-col gap-5">
                {canEditCover && access.organizationId && (
                  <ProjectCoverEdit
                    organizationId={access.organizationId}
                    projectId={project.id}
                    hasCover={project.coverPath !== null}
                    variant="buttons"
                  />
                )}
                <HandoverFacts
                  project={project}
                  creatives={creatives}
                  titles={recap ? handoverTitlesOf(recap.titles) : null}
                  head={
                    project.ownerName ? (
                      <BlockFact label={t.owner}>{project.ownerName}</BlockFact>
                    ) : undefined
                  }
                />
              </div>
            </ProjectInfoButton>
            {/* Her project's deal, opened from here (Ibé 30/11/2026): whoever
                opens deals, and its owner or the direction. */}
            {canOpenDeal && <ProjectDealButton projectId={project.id} />}
            {/* The whole project's closing (ticket « Suivi & bilan »), apart
                from the Marketing's: not in the proto, kept reachable here. */}
            {launchedAt && (
              <ViewLink
                href={routes.projectClosure(project.id)}
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                <ButtonRoll>{fr.projectReview.stage}</ButtonRoll>
              </ViewLink>
            )}
          </>
        }
      />
      <ContractGapsCallout
        projectId={project.id}
        shoot={shootGaps}
        release={releaseGaps}
        canOpenLegal={can(access, "manage_legal")}
      />
      {/* Two zones, one title each (retour d'Akili du 05/11/2026, proto
          « Vue d'ensemble » validated 10/11): what the viewer does now,
          where the project stands. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <OverviewNow
          mine={all.mine}
          waiting={all.waiting}
          finished={workflowsFinished(cards)}
        />
        {launchedAt && flows ? (
          <OverviewProgress workflows={cards} />
        ) : (
          <OverviewProgress framing={framing} />
        )}
      </div>
      {!(launchedAt && flows) && brief && <FramingDeliverable brief={brief} />}
      {/* Its titles, one line each with its next gesture (Ibé « PDS MIC 3 »,
          subject 01). */}
      {titleLines && (
        <PageSection
          id="title-lines"
          title={fr.projectTitles.lines.title}
          action={
            <ViewLink
              href={routes.projectTracks(project.id)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ButtonRoll>{fr.projectTitles.recap.overview.seeAll}</ButtonRoll>
            </ViewLink>
          }
        >
          <TitleLines
            projectId={project.id}
            lines={titleLines}
            mainArtist={project.artistName}
            canManage={canEditProject(access, project)}
          />
        </PageSection>
      )}
      {/* Last (retour de Maël du 23/11/2026): long, it hid the rest. */}
      {recap && (
        <PageSection
          id="titles"
          title={fr.projectTitles.recap.overview.title}
          action={
            <ViewLink
              href={routes.projectTitles(project.id)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ButtonRoll>{fr.projectTitles.recap.overview.seeAll}</ButtonRoll>
            </ViewLink>
          }
        >
          <TitlesRecapCompact
            projectId={project.id}
            recap={recap}
            href={routes.projectTitles(project.id)}
            masterHref={
              flows?.workflows.includes("master")
                ? routes.projectMaster(project.id)
                : null
            }
          />
        </PageSection>
      )}
    </div>
  );
}

/** « Mona Lys · Single »: who and what, under the project's name. */
function projectSubtitle(project: ProjectDetail): string {
  return [
    project.artistName,
    projectKindLabel({
      type: project.type,
      musicFormat: project.musicFormat,
      contentFormatName: project.contentFormat?.name ?? null,
    }),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Before its acceptance, a collective has no sections (no « Titres et
 * artistes » page): its recap (docs/pds-mic-plan.md, lot 6; retours d'Ibé
 * du 18/11/2026, lot 2) shows here, last — the same table and
 * gestures, written by whoever creates projects (same rule as
 * add_project_title and add_title_participation, which enforce it); its
 * main artist is changed in the project's form. With it, who is invited on
 * which title, for « Ce qui est transmis » (03/12/2026). Nothing for any
 * other project.
 */
async function collectiveTitles(project: ProjectDetail, access: Access) {
  if (!project.collective) return { section: null, handover: null };
  const canManage = can(access, "create_projects");
  const board = await loadTitleRecap(project, access);
  const { masterOptions, artists } = await titleBoardChoices(
    project,
    board.titles,
    canManage,
  );
  const section = (
    <PageSection
      id="titles"
      // Its titles and their artists, edited here before the launch.
      title={fr.titleTracks.title}
      action={
        canManage ? (
          <TitlesActions
            projectId={project.id}
            masterOptions={masterOptions}
            artists={artists}
            mainArtist={false}
          />
        ) : undefined
      }
    >
      <TitlesBoard
        projectId={project.id}
        recap={board}
        canManage={canManage}
        artists={artists}
        masterOptions={masterOptions}
        // No workflow before the launch: nothing to open yet.
        links={{ master: null, distribution: null }}
        notes={false}
      />
    </PageSection>
  );
  return { section, handover: handoverTitlesOf(board.titles) };
}

/** « Projet collectif » on the right of the project's name (lot 1 of
 * docs/pds-mic-plan.md); nothing for any other project. */
function collectiveStatus(project: ProjectDetail) {
  return project.collective
    ? { label: fr.shell.projectCollective, tone: projectCollectiveHue }
    : undefined;
}

/** What the cover is read from: its image, else its first title's. */
function coverSource(project: ProjectDetail) {
  return {
    id: project.id,
    coverPath: project.coverPath,
    firstMasterId: project.masters[0]?.id ?? null,
  };
}

/** The cover at the head, with its button for whoever may change it
 * (`organizationId` given: can_edit_project_cover). */
function OverviewCover({
  project,
  url,
  organizationId,
}: {
  project: ProjectDetail;
  url: string | null;
  organizationId: string | null;
}) {
  return (
    <ProjectCover title={project.title} url={url} className="group/cover">
      {organizationId && (
        <ProjectCoverEdit
          organizationId={organizationId}
          projectId={project.id}
          hasCover={project.coverPath !== null}
        />
      )}
    </ProjectCover>
  );
}
