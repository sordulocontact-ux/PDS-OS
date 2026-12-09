"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// « Déplacer sur un son » (03/12/2026): a guest the creation put on a title
// « à nommer » beside their son moves onto it, the same participation (its
// id never changes: deals, waivers, the Juridique point at it). The
// database decides everything (move_title_participation): who may (the
// titles' writer), from which title, onto which, the credits of a
// confirmed guest, and abandons the title left without a guest; this only
// checks the shape and words the reason kept with that title.

const idSchema = z.uuid();
const nameSchema = z.string().trim().min(1).max(400);

function moveError(error: { code?: string; message: string }): string {
  const t = fr.projectTitles.participations.errors;
  const titles = fr.projectTitles.errors;
  const message = error.message;
  if (error.code === "42501") return fr.auth.errors.forbidden;
  if (message.includes("participation_not_found")) return t.notFound;
  if (
    message.includes("title_not_found") ||
    message.includes("project_not_found")
  )
    return titles.notFound;
  if (message.includes("title_abandoned")) return titles.abandoned;
  if (message.includes("participation_exists")) return t.exists;
  if (message.includes("source_title_named")) return t.sourceNamed;
  if (message.includes("same_title")) return t.sameTitle;
  console.error("moveTitleParticipation:", message);
  return t.failed;
}

/** Moves a guest's participation onto another title of the project. */
export async function moveTitleParticipation(input: {
  projectId: string;
  participationId: string;
  titleId: string;
  // Names for the reason and the toast, as the screen shows them.
  artistName: string;
  titleLabel: string;
}): Promise<WriteResult> {
  const t = fr.projectTitles.participations;
  await requireApproved();
  const projectId = idSchema.safeParse(input.projectId);
  const participationId = idSchema.safeParse(input.participationId);
  const artist = nameSchema.safeParse(input.artistName);
  const label = nameSchema.safeParse(input.titleLabel);
  if (
    !projectId.success ||
    !participationId.success ||
    !artist.success ||
    !label.success
  )
    return { ok: false, error: t.errors.failed };
  const titleId = idSchema.safeParse(input.titleId);
  if (!titleId.success) return { ok: false, error: t.move.targetRequired };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("move_title_participation", {
    p_participation_id: participationId.data,
    p_title_id: titleId.data,
    p_abandon_reason: t.move.reason(label.data),
  });
  if (error) return { ok: false, error: moveError(error) };
  const result = data?.[0];
  // The titles, their artists and the Activité; a credit written changes
  // the Catalogue's title too.
  revalidatePath(routes.project(projectId.data), "layout");
  revalidatePath(routes.artists, "layout");
  if ((result?.credited ?? 0) > 0) revalidatePath(routes.masters, "layout");
  return {
    ok: true,
    done: result?.source_abandoned
      ? t.move.doneAbandoned(artist.data, label.data)
      : t.move.done(artist.data, label.data),
  };
}
