import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ParticipationsModal } from "@/components/legal/participations/participations-modal";
import { TitleCodes } from "@/components/projects/titles/title-codes";
import {
  TitlesHeader,
  TitlesViewsSwitch,
} from "@/components/projects/titles/titles-head";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { canEditProject } from "@/lib/projects/edit-access";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { titleBoardChoices } from "@/lib/projects/title-board";
import { loadTitleCodes } from "@/lib/projects/title-codes";
import { loadProjectTitles } from "@/lib/projects/titles";
import { PARTICIPATIONS_PARAM } from "@/lib/ui/legal-steps";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: fr.projectTitles.board.views.codes };

/**
 * « Titres » of a launched collective, « ISRC et ISWC » (01/01/2027, proto
 * « Les derniers formulaires »): every title's two codes in their fields,
 * typed line after line or pasted from a list, instead of a title's page and
 * its window for each. Written by whoever edits the Catalogue, read by the
 * others.
 */
export default async function ProjectTitleCodesPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/titles/codes">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  if (!project.collective) notFound();
  const canManage = canEditProject(access, project);
  const titles = await loadProjectTitles(project.id);
  const [choices, rows] = await Promise.all([
    titleBoardChoices(project, titles, canManage),
    loadTitleCodes(titles),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <TitlesHeader
        titles={titles}
        project={project}
        canManage={canManage}
        canOpenLegal={can(access, "manage_legal")}
        choices={choices}
        view="titles"
      />
      {query[PARTICIPATIONS_PARAM] !== undefined &&
        can(access, "manage_legal") && (
          <Suspense fallback={null}>
            <ParticipationsModal project={project} access={access} />
          </Suspense>
        )}
      <TitleCodes
        views={<TitlesViewsSwitch projectId={project.id} current="codes" />}
        rows={rows}
        canEdit={can(access, "manage_catalog")}
        canManage={canManage}
      />
    </div>
  );
}
