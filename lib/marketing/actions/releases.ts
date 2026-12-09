import "server-only";

import { trackedCache } from "@/lib/projects/live-deps";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

import type { ActionRelease } from "./types";

/** A release an action may be for, with what places it. */
export type MarketingRelease = ActionRelease & {
  id: string;
  // Null: the project's own release (a single's, a collective's compilation).
  titleId: string | null;
};

export type MarketingReleases = {
  // Live releases, by date (no date last).
  list: MarketingRelease[];
  // What an action « pour tout le projet » counts from.
  main: ActionRelease;
};

const byDate = (a: { date: string | null }, b: { date: string | null }) =>
  (a.date ?? "9999") < (b.date ?? "9999") ? -1 : (a.date ?? "9999") > (b.date ?? "9999") ? 1 : 0;

/**
 * The project's live releases (« Sorties »), the ones its actions count
 * their J-n from: one per title in a collective (« singles »), the
 * compilation (the project's release), or both — the mode is the rows that
 * exist (lot 13). A title abandoned has no release here. Without any
 * release, the project's own date. Read with the viewer's session (RLS).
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
    const list: MarketingRelease[] = (data ?? [])
      .filter((r) => r.title_row?.status !== "abandoned")
      .map((r) => ({
        id: r.id,
        titleId: r.project_title_id,
        name: r.title_row?.working_title || r.title || projectTitle,
        date: r.planned_release_date,
      }))
      .sort(byDate);
    const own = list.find((r) => r.titleId === null);
    const main: ActionRelease = own ??
      list[0] ?? {
        id: null,
        name: projectTitle,
        date: project?.dueDate ?? null,
      };
    return { list, main };
  },
);
