"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { setTitleParticipationStatus } from "@/lib/projects/participation-actions";
import { canEditProject } from "@/lib/projects/edit-access";
import { abandonProjectTitle } from "@/lib/projects/title-actions";
import { createClient } from "@/lib/supabase/server";

const idSchema = z.uuid();

/** What a refused deal would leave behind: its artist's title with nobody
 * else and no sound. */
export type EmptiedTitle = {
  projectId: string;
  titleId: string;
  participationId: string;
};

/**
 * The title a deal's end would empty, for whoever writes the project (null
 * otherwise, and when someone else is on it or it has a sound: an audio file
 * in the Catalogue or a version in the Master).
 */
export async function emptiedTitleOfDeal(
  dealId: string,
): Promise<EmptiedTitle | null> {
  const access = await requireApproved();
  const id = idSchema.safeParse(dealId);
  if (!id.success) return null;
  const supabase = await createClient();
  const { data: deal } = await supabase
    .from("deals")
    .select("participation_id")
    .eq("id", id.data)
    .maybeSingle();
  if (!deal?.participation_id) return null;
  const { data: own } = await supabase
    .from("title_participations")
    .select("id, project_id, title_id")
    .eq("id", deal.participation_id)
    .maybeSingle();
  if (!own) return null;
  const [{ data: project }, { data: title }, { data: others }] =
    await Promise.all([
      supabase
        .from("projects")
        .select("owner_person_id, archived_at")
        .eq("id", own.project_id)
        .maybeSingle(),
      supabase
        .from("project_titles")
        .select("status, master_id")
        .eq("id", own.title_id)
        .maybeSingle(),
      supabase
        .from("title_participations")
        .select("id")
        .eq("title_id", own.title_id)
        .neq("id", own.id)
        .not("status", "in", "(declined,withdrawn)"),
    ]);
  if (
    !project ||
    !title ||
    title.status === "abandoned" ||
    others?.length !== 0 ||
    project.archived_at ||
    !canEditProject(access, { ownerPersonId: project.owner_person_id })
  )
    return null;
  if (title.master_id) {
    const [{ data: master }, { data: versions }] = await Promise.all([
      supabase
        .from("masters")
        .select("audio_state")
        .eq("id", title.master_id)
        .maybeSingle(),
      supabase
        .from("master_mix_versions")
        .select("id")
        .eq("master_id", title.master_id)
        .limit(1),
    ]);
    if (master?.audio_state || versions?.length) return null;
  }
  return {
    projectId: own.project_id,
    titleId: own.title_id,
    participationId: own.id,
  };
}

/** After the deal's end, the box ticked: the artist has refused, his title
 * is abandoned (nothing removed). */
export async function abandonEmptiedTitle(input: EmptiedTitle) {
  await requireApproved();
  const refused = await setTitleParticipationStatus({
    projectId: input.projectId,
    participationId: input.participationId,
    status: "declined",
  });
  if (!refused.ok) return refused;
  return abandonProjectTitle({
    projectId: input.projectId,
    titleId: input.titleId,
    reason: fr.projectTitles.guest.abandonedReason,
  });
}
