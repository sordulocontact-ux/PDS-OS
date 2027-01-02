"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { addTitleParticipation } from "@/lib/projects/participation-actions";
import {
  abandonProjectTitle,
  addProjectTitle,
} from "@/lib/projects/title-actions";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const idSchema = z.uuid();

/**
 * « Ajouter un invité » of a collective (PDS MIC, 02/01/2027): his title
 * « à nommer » then his participation, the database opening his deal. The
 * rights are those of the two gestures it chains; a participation refused
 * takes the empty title back.
 */
export async function addProjectGuest(input: {
  projectId: string;
  artistId: string;
}): Promise<WriteResult> {
  await requireApproved();
  const projectId = idSchema.safeParse(input.projectId);
  const artistId = idSchema.safeParse(input.artistId);
  if (!projectId.success || !artistId.success)
    return { ok: false, error: fr.projectTitles.errors.failed };

  const supabase = await createClient();
  const titles = () =>
    supabase
      .from("project_titles")
      .select("id")
      .eq("project_id", projectId.data);
  const before = new Set((await titles()).data?.map((t) => t.id));
  const added = await addProjectTitle({
    projectId: projectId.data,
    workingTitle: null,
    masterId: null,
  });
  if (!added.ok) return added;
  const titleId = (await titles()).data?.find((t) => !before.has(t.id))?.id;
  if (!titleId) return { ok: false, error: fr.projectTitles.errors.failed };
  const joined = await addTitleParticipation({
    projectId: projectId.data,
    titleId,
    artistId: artistId.data,
    role: "featuring",
    status: "proposed",
  });
  if (!joined.ok)
    await abandonProjectTitle({
      projectId: projectId.data,
      titleId,
      reason: fr.projectTitles.guest.failedReason,
    });
  return joined;
}
