"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { remindContactLink } from "@/lib/portal/contact-link-actions";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const ids = z.object({ projectId: z.uuid(), participationId: z.uuid() });

/**
 * « Relancer » from a late row of « Titres » (Ibé 09/12/2026, D9): the
 * person's private page — their fiche, their contract to sign — e-mailed
 * again with a short reminder, the one reminder that exists for them
 * (« Liens privés », remindContactLink: lib/email/send.ts through
 * emailContact, rights checked by the database). The person is the
 * artist's contact in the Réseau (network_contacts.artist_id, the oldest,
 * as the recap and the Juridique key them), read under RLS. Nothing is sent
 * automatically.
 */
export async function nudgeTitleParticipation(
  projectId: string,
  participationId: string,
): Promise<WriteResult> {
  const t = projectTitles.board.nudge;
  const input = ids.safeParse({ projectId, participationId });
  if (!input.success) return { ok: false, error: t.failed };
  await requireApproved();
  const supabase = await createClient();
  const { data: participation, error } = await supabase
    .from("title_participations")
    .select("artist_id")
    .eq("id", input.data.participationId)
    .eq("project_id", input.data.projectId)
    .maybeSingle();
  if (error) console.error("nudgeTitleParticipation:", error.message);
  if (!participation) return { ok: false, error: t.failed };
  const { data: person } = await supabase
    .from("network_contacts")
    .select("id")
    .eq("artist_id", participation.artist_id)
    .is("archived_at", null)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (!person) return { ok: false, error: t.noPerson };
  return remindContactLink(input.data.projectId, person.id);
}
