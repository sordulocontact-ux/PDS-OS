"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { CONTRIBUTOR_ROLES } from "@/lib/catalog/master/rules";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { CONTRACT_TYPES } from "@/lib/contracts/types";
import { auth } from "@/lib/i18n/fr/auth";
import { legal } from "@/lib/i18n/fr/legal";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { yesNoAnswers } from "@/lib/legal/intake/sons-answers";
import { loadSonsForm } from "@/lib/legal/intake/sons-queries";
import { rolesText, sonsErrors, type SonCard } from "@/lib/legal/intake/sons";
import {
  THIRD_PARTY_ELEMENTS,
  type QuestionKey,
} from "@/lib/legal/intake/types";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

const fr = { auth, legal, legalCollective };

const yesNo = z.enum(["yes", "no"]).nullable();
const personSchema = z.object({
  key: z.string().min(1).max(200),
  kind: z.enum(["main", "guest", "credit", "known", "added"]),
  name: z.string().trim().max(200),
  contactId: z.uuid().nullable(),
  roles: z.array(z.enum(CONTRIBUTOR_ROLES)).max(CONTRIBUTOR_ROLES.length),
  itemIds: z.array(z.uuid()).max(20),
  removed: z.boolean().optional(),
  quote: z.string().max(500).nullable().optional(),
  artistId: z.uuid().nullable().optional(),
});
const saveSchema = z.object({
  projectId: catalogIdSchema,
  sons: z
    .array(
      z.object({
        masterId: catalogIdSchema,
        titleId: catalogIdSchema,
        label: z.string().max(300),
        people: z.array(personSchema).max(40),
      }),
    )
    .max(60),
  answers: z.object({
    reprise: z.object({
      answer: yesNo,
      masterId: catalogIdSchema.nullable(),
      element: z.enum(THIRD_PARTY_ELEMENTS),
      work: z.string().trim().max(300),
      author: z.string().trim().max(300),
    }),
    publisher: z.object({ answer: yesNo, name: z.string().trim().max(200) }),
    agreements: z.object({
      answer: yesNo,
      party: z.string().trim().max(200),
      type: z.enum(CONTRACT_TYPES).nullable(),
    }),
  }),
});

export type SaveSonsResult =
  { ok: true } | { ok: false; error: string; fields?: Record<string, string> };

async function guard(projectId: string) {
  const access = await requireApproved();
  if (!can(access, "manage_legal")) return null;
  const project = await getProject(projectId);
  return project ? { access, project } : null;
}

/**
 * « Passer à la confirmation » (a collective or a project of its own, one
 * Dossier since 04/12/2026): every line of every son kept as the title's
 * credits (set_master_contributor_roles, one person at a time; a line
 * removed deleted), then each answer recorded as the Cadrage juridique
 * records it (record_legal_answer): the people of each son, and the Oui /
 * Non asked, « none » or what « Oui » names, for each son. What is missing
 * is read again here, by the same rule as the form (sonsErrors). The son
 * list and the questions asked are read again, never taken from the
 * browser.
 */
export async function saveSonsAnswers(
  input: z.input<typeof saveSchema>,
): Promise<SaveSonsResult> {
  const t = fr.legalCollective;
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const loaded = await guard(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const { projectId, answers } = parsed.data;
  const form = await loadSonsForm(projectId);
  if (!form.editable) return { ok: false, error: fr.auth.errors.forbidden };
  // Only the project's live sons, as the server reads them.
  const known = new Map(form.sons.map((s) => [s.masterId, s]));
  const sons: SonCard[] = parsed.data.sons.flatMap((son) => {
    const own = known.get(son.masterId);
    return own ? [{ ...son, titleId: own.titleId, label: own.label }] : [];
  });
  const fields = sonsErrors(sons, form.ask, answers);
  if (Object.keys(fields).length > 0)
    return { ok: false, error: t.missing(Object.keys(fields).length), fields };

  const supabase = await createClient();
  const failed = (scope: string, message: string): SaveSonsResult => {
    console.error(`saveSonsAnswers ${scope}:`, message);
    revalidatePath(routes.projectLegal(projectId), "layout");
    return { ok: false, error: t.failed };
  };

  // 1. The credits of each son (a guest's featuring is the creation's).
  for (const son of sons)
    for (const person of son.people) {
      if (person.kind === "guest") continue;
      const roles = person.removed ? [] : person.roles;
      if (roles.length === 0) {
        if (person.itemIds.length === 0) continue;
        const { error } = await supabase
          .from("master_contributors")
          .delete()
          .in("id", person.itemIds)
          .eq("master_id", son.masterId);
        if (error) return failed("remove", error.message);
        continue;
      }
      const { error } = await supabase.rpc("set_master_contributor_roles", {
        p_master_id: son.masterId,
        p_item_ids: person.itemIds,
        p_name: person.name.trim(),
        p_contact_id: person.contactId as string,
        p_roles: roles,
        p_detail: null as unknown as string,
      });
      if (error) return failed("credits", error.message);
    }

  // 2. The answers, as the Cadrage juridique records them.
  const record = async (
    key: QuestionKey,
    masterId: string | null,
    text: string,
    facts: unknown[],
  ) =>
    supabase.rpc("record_legal_answer", {
      p_project_id: projectId,
      p_question_key: key,
      p_master_id: masterId as string,
      p_text: text,
      p_facts: facts as never,
    });
  for (const son of sons) {
    const people = son.people.filter(
      (p) => !p.removed && p.kind !== "guest" && p.roles.length > 0,
    );
    const text =
      son.people
        .filter((p) => !p.removed)
        .map((p) => `${p.name} : ${rolesText(p)}`)
        .join(" · ") || fr.legal.intake.facts.none.contributors;
    const facts = people.flatMap((p) =>
      p.roles.map((role) => ({
        kind: "contribution",
        value: { name: p.name.trim(), role },
        quote: p.quote ?? null,
        contact_id: p.contactId,
      })),
    );
    const { error } = await record("contributors", son.masterId, text, facts);
    if (error) return failed("contributors", error.message);
  }
  for (const yes of yesNoAnswers(form, answers)) {
    const { error } = await record(yes.key, yes.masterId, yes.text, yes.facts);
    if (error) return failed(yes.key, error.message);
  }

  revalidatePath(routes.projectLegal(projectId), "layout");
  revalidatePath(routes.projectWork(projectId));
  for (const son of sons) revalidatePath(routes.master(son.masterId), "layout");
  return { ok: true };
}
