"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { analyseForFraming } from "@/lib/framing/analyse";
import { assessFraming } from "@/lib/framing/assess";
import { decideFramingBrief } from "@/lib/framing/actions/brief-step";
import { sendFramingBrief } from "@/lib/framing/actions/brief-versions";
import { saveNeedsSelection } from "@/lib/framing/actions/needs-team";
import { assignRole } from "@/lib/framing/actions/team-roles";
import { FAMILIES, done, id, orgId } from "@/lib/framing/actions/shared";
import {
  BRIEF_DIMENSIONS,
  briefModel,
  type BriefFieldKey,
} from "@/lib/framing/brief-form";
import { confirmLines, confirmedRow } from "@/lib/framing/confirm";
import { loadFramingKnowledge } from "@/lib/framing/knowledge";
import { NEED_PRESETS } from "@/lib/framing/needs-presets";
import { fail, type ActionResult } from "@/lib/framing/result";
import { fr } from "@/lib/i18n/fr";
import { withOutcome } from "@/lib/journey/outcome";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearch } from "@/lib/utils/search";
import type { WriteResult } from "@/lib/utils/write-result";

// The gestures of the Brief de cadrage as the Cadrage's one form (proto
// « cadrage-simple.html », Sacha 04/12/2026): send it in one gesture (what
// is pre-filled is confirmed by it), « Dicter ou coller », the lines a
// sentence does not write alone (needs, constraints), and the direction's
// decision on the same page. States move in SQL only (send_framing_brief,
// decide_framing_brief); what is complete is said by code (briefModel).

const t = fr.framingBrief;

export type BriefSendResult =
  | WriteResult
  | {
      ok: false;
      error: string;
      // The lines missing, in reading order (red with their reason).
      missing?: BriefFieldKey[];
      // Nothing changed since the last version sent: a reason is asked.
      unchanged?: boolean;
    };

/** The pre-filled lines of the Brief confirmed, each as its own
 * « Confirmer » would (re-read here, never taken from the browser). */
async function confirmPrefilled(projectId: string): Promise<ActionResult> {
  const access = await requireApproved();
  const k = await loadFramingKnowledge(projectId, access);
  if (!k || !access.organizationId) return fail("not_found");
  const supabase = await createClient();
  const assessment = assessFraming(k);
  const states = assessment.dimensions.flatMap((d) => d.questions);
  for (const key of [
    "target_date",
    "budget_envelope",
    "calendar_constraints",
    "objective",
    "success_criteria",
    "main_priority",
  ] as const) {
    const state = states.find((q) => q.key === key);
    const row = state ? confirmedRow(state, k) : null;
    if (!row) continue;
    const { error } = await supabase.from("field_values").insert({
      organization_id: access.organizationId,
      project_id: projectId,
      deliverable: "brief",
      field_key: key,
      ...row,
      value: row.value as never,
    });
    if (error) return done(projectId, error);
  }
  for (const key of ["needs", "constraints", "deadlines"] as const) {
    const { error } = await confirmLines(supabase, projectId, key);
    if (error) return done(projectId, error);
  }
  // The team of the Brief: the roles it names, proposed by an exchange.
  const proposedRoles = k.framing.team
    .filter(
      (m) =>
        m.review_status === "proposed" &&
        ["creative_direction", "mix_engineer", "mastering_engineer"].includes(
          m.role_key ?? "",
        ),
    )
    .map((m) => m.id);
  if (proposedRoles.length) {
    const { error } = await supabase
      .from("project_team_members")
      .update({ review_status: "confirmed" })
      .eq("project_id", projectId)
      .in("id", proposedRoles);
    if (error) return done(projectId, error);
  }
  // The creative director named at the creation becomes the role's holder.
  const creative = k.creatives[0];
  if (
    creative &&
    !k.framing.team.some((m) => m.role_key === "creative_direction")
  ) {
    const given = await assignRole(projectId, "creative_direction", {
      personId: creative.personId,
    });
    if (!given.ok) return given;
  }
  return { ok: true };
}

/**
 * « Oui, c'est ça » under PO's recap (Brief in conversation, proto
 * brief-questions v13, 14/12/2026): what PO understood (the exchange, the
 * notes, the creation) confirmed now, exactly as the send would
 * (`confirmPrefilled`, re-read on the server), so the page coming back does
 * not ask it again. Nothing new is stored: the proposals become confirmed.
 */
export async function confirmBriefUnderstood(
  projectId: string,
): Promise<ActionResult> {
  if (!id.safeParse(projectId).success) return fail("invalid_input");
  const result = await confirmPrefilled(projectId);
  if (result.ok) revalidatePath(routes.project(projectId), "layout");
  return result;
}

/**
 * « Envoyer à X » (proto): refused with the lines missing, each said in red
 * by the page; else every pre-filled line confirmed, the version written by
 * the server and sent to the direction in one gesture. Nothing changed
 * since the last version sent: a reason (PROJ-BUG-05, checked again in SQL).
 */
export async function sendBrief(
  projectId: string,
  unchangedReason = "",
): Promise<BriefSendResult> {
  const p = z
    .object({ projectId: id, reason: z.string().trim().max(1000) })
    .safeParse({ projectId, reason: unchangedReason });
  if (!p.success) return { ok: false, error: fr.framing.errors.invalid_input };
  const access = await requireApproved();
  const k = await loadFramingKnowledge(projectId, access);
  if (!k) return { ok: false, error: fr.framing.errors.not_found };
  const missing = briefModel(k).missing;
  if (missing.length)
    return { ok: false, error: t.send.missing(missing.length), missing };
  let unchanged = false;
  const result = await withOutcome(
    projectId,
    ["framing"],
    fr.framingJourney.done.briefSent,
    async () => {
      const confirmed = await confirmPrefilled(projectId);
      if (!confirmed.ok)
        return { ok: false, error: fr.framing.errors[confirmed.error] };
      const sent = await sendFramingBrief(projectId, p.data.reason);
      if (sent.ok) return { ok: true };
      unchanged = sent.error === "brief_unchanged";
      return { ok: false, error: fr.framing.errors[sent.error] };
    },
  );
  return !result.ok && unchanged ? { ...result, unchanged } : result;
}

/**
 * The direction's decision, under the document (Sacha 04/12/2026):
 * « Valider le Brief », or « Demander une modification » with what to
 * change; the lines of the Brief reopen (its four dimensions).
 */
export async function decideBrief(
  projectId: string,
  validationId: string,
  approve: boolean,
  reason = "",
): Promise<WriteResult> {
  if (!approve && !reason.trim())
    return { ok: false, error: t.decide.reasonRequired };
  return decideFramingBrief(
    projectId,
    validationId,
    approve,
    reason,
    approve ? [] : BRIEF_DIMENSIONS,
  );
}

/** « Ce qu'il faut produire »: the needs chosen, in one save (the old ones
 * clicked off are set aside, the new ones added, every one confirmed). */
export async function saveBriefNeeds(
  projectId: string,
  labels: string[],
): Promise<ActionResult> {
  const p = z
    .object({
      projectId: id,
      labels: z.array(z.string().trim().min(1).max(200)).max(30),
    })
    .safeParse({ projectId, labels });
  if (!p.success) return fail("invalid_input");
  const access = await requireApproved();
  const k = await loadFramingKnowledge(projectId, access);
  if (!k) return fail("not_found");
  const wanted = new Map(p.data.labels.map((l) => [normalizeSearch(l), l]));
  const presets = fr.framing.needs.presets as Record<string, string>;
  const familyOf = (label: string): (typeof FAMILIES)[number] => {
    const preset = Object.keys(presets).find(
      (key) => normalizeSearch(presets[key]) === normalizeSearch(label),
    );
    const family = (
      Object.keys(NEED_PRESETS) as Array<keyof typeof NEED_PRESETS>
    ).find((f) =>
      (NEED_PRESETS[f] as readonly string[]).includes(preset ?? ""),
    );
    return family ?? "other";
  };
  const have = new Set(k.framing.needs.map((n) => normalizeSearch(n.label)));
  const remove = k.framing.needs
    .filter((n) => !wanted.has(normalizeSearch(n.label)))
    .map((n) => n.id);
  const add = [...wanted.entries()]
    .filter(([key]) => !have.has(key))
    .map(([, label]) => ({ label, family: familyOf(label) }));
  return saveNeedsSelection(projectId, add, remove);
}

/** « Contraintes »: the sentence of the Brief; emptied, « aucune » — the
 * lines an exchange proposed are set aside with it (never the rights). */
export async function saveBriefConstraints(
  projectId: string,
  text: string,
): Promise<ActionResult> {
  const p = z
    .object({ projectId: id, text: z.string().trim().max(2000) })
    .safeParse({ projectId, text });
  const organizationId = await orgId();
  if (!p.success || !organizationId) return fail("invalid_input");
  const supabase = await createClient();
  const { error } = await supabase.from("field_values").insert({
    organization_id: organizationId,
    project_id: projectId,
    deliverable: "brief",
    field_key: "calendar_constraints",
    value: (p.data.text || { none: true }) as never,
    status: "confirmed",
    source_type: "manual",
  });
  if (error || p.data.text) return done(projectId, error);
  const lines = await supabase
    .from("framing_constraints")
    .update({ review_status: "rejected" })
    .eq("project_id", projectId)
    .neq("type", "rights");
  return done(projectId, lines.error);
}

/**
 * « Dicter ou coller » (proto): PO reads the notes as it reads an
 * exchange — its quote found in the notes, a date or an amount read by
 * code — and fills only the lines still empty, each « Vos notes : « … » ».
 * Nothing confirmed: the send does it.
 */
export async function readBriefNotes(
  projectId: string,
  text: string,
): Promise<{ ok: true; filled: number } | { ok: false; error: string }> {
  const p = z
    .object({ projectId: id, text: z.string().trim().min(1).max(6000) })
    .safeParse({ projectId, text });
  if (!p.success) return { ok: false, error: t.notes.empty };
  const access = await requireApproved();
  const k = await loadFramingKnowledge(projectId, access);
  if (!k) return { ok: false, error: fr.framing.errors.not_found };
  const supabase = await createClient();
  const result = await analyseForFraming(supabase, k, {
    kind: "context",
    text: p.data.text,
    label: t.notes.sourceLabel,
  });
  if (!result.ok) return { ok: false, error: t.notes.failed };
  revalidatePath(routes.project(projectId), "layout");
  return { ok: true, filled: result.proposed };
}
