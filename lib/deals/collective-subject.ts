import "server-only";

import { addProjectGuest } from "@/lib/projects/guest-actions";
import { setTitleParticipationStatus } from "@/lib/projects/participation-actions";
import { createClient } from "@/lib/supabase/server";

/**
 * A collective's music deal goes through a participation: the one a project
 * and an artist name. In play without a live deal first; else a refused or
 * withdrawn one comes back « À contacter »; else the artist is added as a
 * guest. Null: not a collective (the project and the artist stand alone).
 */
export async function collectiveParticipation(
  projectId: string,
  artistId: string,
): Promise<{ participationId: string } | { error: string } | null> {
  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("collective")
    .eq("id", projectId)
    .maybeSingle();
  if (!project?.collective) return null;
  const read = async () => {
    const { data } = await supabase
      .from("title_participations")
      .select(
        "id, status, title:project_titles!title_participations_title(status), deals(stage)",
      )
      .eq("project_id", projectId)
      .eq("artist_id", artistId)
      .order("created_at");
    const live = (data ?? []).filter((p) => p.title?.status !== "abandoned");
    return {
      inPlay: live.filter(
        (p) => p.status !== "declined" && p.status !== "withdrawn",
      ),
      out: live.filter(
        (p) => p.status === "declined" || p.status === "withdrawn",
      ),
    };
  };
  const { inPlay, out } = await read();
  const free =
    inPlay.find((p) => p.deals.every((d) => d.stage === "abandoned")) ??
    inPlay[0];
  if (free) return { participationId: free.id };
  const done = out[0]
    ? await setTitleParticipationStatus({
        projectId,
        participationId: out[0].id,
        status: "proposed",
      })
    : await addProjectGuest({ projectId, artistId });
  if (!done.ok) return { error: done.error };
  const added = (await read()).inPlay[0];
  return added ? { participationId: added.id } : null;
}
