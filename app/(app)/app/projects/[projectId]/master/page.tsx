import { redirect } from "next/navigation";

import { MasterTitlesPage } from "@/components/master-workflow/master-titles-page";
import { masterEntry } from "@/lib/journey/landing";
import { withTitre } from "@/lib/legal/title-groups";
import {
  masterJourneyContext,
  masterTitleJourney,
  masterTitleJourneys,
} from "@/lib/master-workflow/journey-context";
import { journeyStand } from "@/lib/overview/cards";
import { carriedTitle } from "@/lib/projects/title-carry";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";

// The Master's entry (proto `master-v2.html`): it opens the step that waits
// for the person looking, else the one in progress, else the Master final.
// The old État du master and « Où en est la préparation » live in the
// Source step now. A collective (Sacha, 28/11/2026): the list of its titles
// (MasterTitlesPage), never a title chosen by the code; a title named in
// the address (« Titres », the navigation from another workflow of the same
// title: lib/projects/title-carry-rules.ts), or its only title, opens on
// its own journey's step (Maël 23/11/2026, « 1 par son »); an abandoned one
// is said above the list, never replaced by another title (audit du
// 29/11/2026). Any other project of several titles (no list of titles):
// the one named, else the first where the viewer acts, else the first not
// done, on its own journey's step.
export default async function ProjectMasterPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/master">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const { steps, project } = await masterJourneyContext(projectId);
  if (!project.collective) {
    const titles = await masterTitleJourneys(projectId);
    if (!titles) redirect(masterEntry(projectId, steps));
    const asked = typeof query.titre === "string" ? query.titre : null;
    const title =
      titles.find((x) => x.masterId === asked) ??
      titles.find((x) => journeyStand(x.steps).mine) ??
      titles.find((x) => !journeyStand(x.steps).done) ??
      titles[0];
    redirect(withTitre(masterEntry(projectId, title.steps), title.masterId));
  }
  const [named, all] = await Promise.all([
    carriedTitle(projectId, query),
    loadProjectTitles(projectId),
  ]);
  const live = all.filter(
    (title) => title.master && title.status !== "abandoned",
  );
  const asked = typeof query.titre === "string" ? query.titre : null;
  const abandoned = asked
    ? all.find(
        (title) =>
          title.status === "abandoned" &&
          (title.id === asked || title.master?.id === asked),
      )
    : undefined;
  const masterId = abandoned
    ? null
    : (named?.master?.id ?? (live.length === 1 ? live[0].master?.id : null));
  if (!masterId)
    return (
      <MasterTitlesPage
        projectId={projectId}
        abandoned={
          abandoned
            ? projectTitleLabel({
                position: abandoned.position,
                workingTitle: abandoned.workingTitle,
                masterTitle: masterNameOf(abandoned.master),
                artists: titleGuestNames(abandoned.participations),
              })
            : null
        }
      />
    );
  const entry = masterEntry(
    projectId,
    await masterTitleJourney(projectId, masterId),
  );
  redirect(withTitre(entry, masterId));
}
