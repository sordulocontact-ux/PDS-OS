import "server-only";

import { joinArtistNames } from "@/lib/projects/participation-rules";
import { trackedCache } from "@/lib/projects/live-deps";
import { getProject } from "@/lib/projects/queries";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";
import { createClient } from "@/lib/supabase/server";

import {
  buildReleases,
  type MarketingRelease,
  type MarketingReleases,
} from "./title-of";
import type { ActionTitle } from "./types";

export type { MarketingRelease, MarketingReleases };

/** A collective's titles as the Marketing names them: « Tempête », with who
 * is on it beside a title that has a name. */
async function loadActionTitles(projectId: string): Promise<ActionTitle[]> {
  // A failed read must not take down the pages that only count actions.
  const titles = await loadProjectTitles(projectId).catch((error: unknown) => {
    console.error("loadMarketingReleases titles:", error);
    return [];
  });
  return [...titles]
    .sort((a, b) => a.position - b.position)
    .map((title) => {
      const guests = titleGuestNames(title.participations);
      const masterTitle = masterNameOf(title.master);
      const named = Boolean(title.workingTitle || masterTitle);
      return {
        id: title.id,
        name: projectTitleLabel({
          position: title.position,
          workingTitle: title.workingTitle,
          masterTitle,
          artists: guests,
        }),
        artist: named && guests.length > 0 ? joinArtistNames(guests) : null,
        position: title.position,
        abandoned: title.status === "abandoned",
      };
    });
}

/**
 * The project's live releases (« Sorties »), the ones its actions count
 * their J-n from. A collective is one show: it shows the project's alone
 * (its compilation's, else its singles' day, all the same), its singles kept
 * in `all`; a title abandoned has no release here. Without any release, the
 * project's own date (title-of.ts). Read with the viewer's session (RLS).
 */
export const loadMarketingReleases = trackedCache(
  async (projectId: string): Promise<MarketingReleases> => {
    const supabase = await createClient();
    const [project, { data, error }] = await Promise.all([
      getProject(projectId),
      supabase
        .from("releases")
        .select(
          "id, title, planned_release_date, project_title_id, title_row:project_titles(status, working_title)",
        )
        .eq("project_id", projectId)
        .is("archived_at", null)
        .order("created_at"),
    ]);
    const projectTitle = project?.title ?? "";
    if (error) console.error("loadMarketingReleases:", error.message);
    const releases: MarketingRelease[] = (data ?? [])
      .filter((r) => r.title_row?.status !== "abandoned")
      .map((r) => ({
        id: r.id,
        titleId: r.project_title_id,
        name: r.title_row?.working_title || r.title || projectTitle,
        date: r.planned_release_date,
      }));
    const collective = Boolean(project?.collective);
    return buildReleases({
      releases,
      projectTitle,
      dueDate: project?.dueDate ?? null,
      collective,
      titles: collective ? await loadActionTitles(projectId) : [],
    });
  },
);
