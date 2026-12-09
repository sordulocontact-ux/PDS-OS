"use server";

import { revalidatePath } from "next/cache";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { auth } from "@/lib/i18n/fr/auth";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { decideAgreement } from "@/lib/legal/confirmation/decide";
import { loadLeadLines } from "@/lib/legal/lead-contracts";
import { addLegalPlanItems } from "@/lib/legal/plan/actions";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { auth, legalDemarches };

/**
 * « Ajouter son contrat au plan » on the card of a main artist whose dossier
 * was confirmed before 04/12/2026 (lib/legal/lead-contracts.ts): their Réseau
 * contact goes into the legal file as a performer, their agreement is a
 * « Contrat d'artiste » (changeable on their card, « Changer l'accord »), and
 * their démarche (fiche, then contract) joins the launched plan. Only on that
 * gesture, never by itself.
 */
export async function addLeadContract(
  projectId: string,
  personKey: string,
): Promise<WriteResult> {
  const id = catalogIdSchema.safeParse(projectId);
  const access = await requireApproved();
  if (!id.success || !can(access, "manage_legal"))
    return { ok: false, error: fr.auth.errors.forbidden };
  const line = (await loadLeadLines(id.data)).find(
    (l) => l.personKey === personKey,
  );
  if (!line?.contactId) return { ok: false, error: fr.auth.errors.forbidden };
  const supabase = await createClient();
  const added = await supabase.rpc("add_legal_project_contact", {
    p_project_id: id.data,
    p_contact_id: line.contactId,
    p_role: "performer",
  });
  if (added.error && !added.error.message.includes("already_added")) {
    console.error("addLeadContract add:", added.error.message);
    return { ok: false, error: fr.legalDemarches.cards.leadFailed };
  }
  const { error } = await decideAgreement(supabase, id.data, {
    key: line.personKey,
    contactId: line.contactId,
    roles: ["performer"],
    decision: { decision: "agreement", nature: "artist_contract" },
    template: null,
  });
  if (error) {
    console.error("addLeadContract decide:", error.message);
    return { ok: false, error: fr.legalDemarches.cards.leadFailed };
  }
  const planned = await addLegalPlanItems(id.data);
  if (!planned.ok) return { ok: false, error: planned.error };
  revalidatePath(routes.projectLegal(id.data), "layout");
  return { ok: true, done: fr.legalDemarches.cards.leadAdded(line.name) };
}
