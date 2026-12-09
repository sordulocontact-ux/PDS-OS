"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { auth } from "@/lib/i18n/fr/auth";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { decideAgreement as decide } from "@/lib/legal/confirmation/decide";
import type { SlotChoice } from "@/lib/legal/confirmation/sons";
import { loadSonsConfirmation } from "@/lib/legal/confirmation/sons-queries";
import { slotErrors } from "@/lib/legal/confirmation/sons-slots";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

const fr = { auth, legalCollective };

const choiceSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("agreement"),
    nature: z.enum(AGREEMENT_NATURES),
  }),
  z.object({
    decision: z.literal("not_needed"),
    reason: z.string().trim().max(500),
  }),
]);

const schema = z.object({
  projectId: catalogIdSchema,
  choices: z.record(z.string().min(1).max(200), choiceSchema),
});

type Result = { ok: true } | { ok: false; error: string };

/**
 * Before « Confirmer le dossier » of a project of its own (Sacha, 04/12/2026:
 * its main artist has a real contract): each main artist that nothing made
 * a party yet (no credit, not in the legal file) and whose card was chosen
 * goes into the legal file as a performer (add_legal_project_contact), their
 * agreement decided as chosen. Its own request, so that the confirmation
 * after it reads the legal file afresh and the plan it launches holds their
 * contract. Nothing to do: ok. The cards still to choose are said by the
 * confirmation itself.
 */
export async function prepareSonsDossier(
  input: z.input<typeof schema>,
): Promise<Result> {
  const t = fr.legalCollective.confirmation;
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const access = await requireApproved();
  if (!can(access, "manage_legal"))
    return { ok: false, error: fr.auth.errors.forbidden };
  const project = await getProject(parsed.data.projectId);
  if (!project) return { ok: false, error: fr.auth.errors.forbidden };
  if (project.collective) return { ok: true };
  const view = await loadSonsConfirmation(project.id);
  if (view.open || !view.editable) return { ok: true };
  const choices = parsed.data.choices as Record<string, SlotChoice | undefined>;
  const leads = view.cards
    .flatMap((card) => card.lines)
    .filter((line) => line.addContact && choices[line.personKey]);
  if (leads.length === 0) return { ok: true };
  // A choice still incomplete (« Pas d'accord » without why) is said by
  // the confirmation, which reads the same rule.
  const errors = slotErrors(view.cards, choices);
  if (leads.some((line) => errors[line.personKey])) return { ok: true };
  const supabase = await createClient();
  for (const line of leads) {
    const contactId = line.addContact as string;
    const added = await supabase.rpc("add_legal_project_contact", {
      p_project_id: project.id,
      p_contact_id: contactId,
      p_role: "performer",
    });
    if (
      added.error &&
      !added.error.message.includes("legal_contact_already_added")
    ) {
      console.error("prepareSonsDossier add:", added.error.message);
      return { ok: false, error: t.failed };
    }
    const { error } = await decide(supabase, project.id, {
      key: line.personKey,
      contactId,
      roles: ["performer"],
      decision: choices[line.personKey] as SlotChoice,
      template: null,
    });
    if (error) {
      console.error("prepareSonsDossier decide:", error.message);
      return { ok: false, error: t.failed };
    }
  }
  revalidatePath(routes.projectLegal(project.id), "layout");
  return { ok: true };
}
