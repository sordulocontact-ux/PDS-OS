"use server";

import { z } from "zod";

import { saveField } from "@/lib/framing/actions/brief";
import { fr } from "@/lib/i18n/fr";
import { todayInParis } from "@/lib/insights/dates";
import { bornLate } from "@/lib/marketing/actions/born";
import { loadMarketingReleases } from "@/lib/marketing/actions/releases";
import { keepsStoredRelease } from "@/lib/marketing/actions/title-of";
import {
  endAfter,
  PLANCHE_TYPES,
  TIMING_KINDS,
  typeFamily,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import { dbWrite } from "@/lib/strategy/write";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

import {
  actionNow,
  contentToLever,
  insertDeliverable,
  insertLever,
  leverFamily,
  ownedProject,
  setEstimate,
  writeDone,
  type Dates,
  type Target,
} from "./action-rows";

// The gestures of the Brief de sortie (the Planche, proto briefs-moins-algo
// « Planche 3 »): the positioning and the public, the actions (type, name,
// Pour, J-n, budget) written from their panel, moved on the frieze, removed
// and put back. Every write goes through the session (RLS:
// strategy_is_editable for the Brief's tables, the owner for the budget).
// « Envoyer à … » is in send.ts.

const t = fr.marketingStrategy;
const uuid = z.uuid();
const invalid = { ok: false as const, error: fr.framing.errors.invalid_input };

/** « Positionnement » or « Public », written by the owner. */
export async function saveBriefText(
  projectId: string,
  key: "positioning" | "audiences",
  value: string,
): Promise<WriteResult> {
  if (!(await ownedProject(projectId))) return invalid;
  const result = await saveField(projectId, "strategy", key, value);
  if (!result.ok) return { ok: false, error: fr.framing.errors[result.error] };
  return writeDone(projectId);
}

const Ref = z
  .object({
    kind: z.enum(["deliverable", "lever", "need", "proposal", "new"]),
    id: z.uuid().optional(),
  })
  .strict();
const Offset = z.number().int().min(-365).max(365);
const Row = z
  .object({
    ref: Ref,
    name: z.string().trim().min(1).max(200),
    type: z.enum(PLANCHE_TYPES),
    releaseId: z.uuid().nullable(),
    offsetDays: Offset.nullable(),
    // Its sort and a period's end (12/12/2026); left out: kept as stored.
    timing: z.enum(TIMING_KINDS).optional(),
    endOffsetDays: Offset.nullable().optional(),
    budgetCents: z.number().int().min(0).max(100_000_000).nullable(),
    // « Annuler » only: the title of the content written again.
    titleId: z.uuid().nullable().optional(),
  })
  .refine(
    (r) =>
      r.endOffsetDays == null ||
      (r.offsetDays !== null && r.endOffsetDays >= r.offsetDays),
  );
export type BriefRowInput = z.input<typeof Row>;

/** The days written for an action: its release and J-n, and — when its
 * sort is given — its sort and a period's end (a dated period without one
 * runs DEFAULT_PERIOD_DAYS; « À dater », none). */
function datesOf(
  releaseId: string | null,
  offsetDays: number | null,
  timing?: TimingKind,
  end?: number | null,
): Dates {
  const dates: Dates = {
    release_id: releaseId,
    release_offset_days: offsetDays,
  };
  if (timing === undefined) return dates;
  return {
    ...dates,
    timing_kind: timing,
    release_end_offset_days:
      timing === "period" ? endAfter(offsetDays, end ?? null) : null,
  };
}

async function organizationOf(projectId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("organization_id")
    .eq("id", projectId)
    .single();
  return data ? { id: projectId, organizationId: data.organization_id } : null;
}

/**
 * « Enregistrer » in an action's panel: a new action (a content = a line of
 * strategy_deliverables, the others a lever with nothing under it), one
 * changed — its type too, unless it started (then said, never changed): a
 * content turned into an action without content moves to a lever —, a need
 * of the Cadrage or PO's proposal kept. Written for the first time, its day
 * is never past (lib/marketing/actions/born.ts).
 */
export async function saveBriefAction(
  projectId: string,
  raw: BriefRowInput,
): Promise<WriteResult> {
  return writeBriefAction(projectId, raw, false);
}

/** `restoring`: « Annuler » writes a removed content again, past days kept. */
async function writeBriefAction(
  projectId: string,
  raw: BriefRowInput,
  restoring: boolean,
): Promise<WriteResult> {
  const parsed = Row.safeParse(raw);
  if (!parsed.success || !(await ownedProject(projectId))) return invalid;
  const r = parsed.data;
  const born = !["deliverable", "lever"].includes(r.ref.kind);
  if (born && !restoring && r.offsetDays !== null) {
    const { list, main } = await loadMarketingReleases(projectId);
    const release = list.find((x) => x.id === r.releaseId) ?? main;
    if (bornLate(r.offsetDays, release.date, todayInParis()))
      return { ok: false, error: fr.marketingActions.dueInPast };
  }
  const p = await organizationOf(projectId);
  if (!p) return invalid;
  const supabase = await createClient();
  const dates = datesOf(r.releaseId, r.offsetDays, r.timing, r.endOffsetDays);
  if (
    (r.ref.kind === "deliverable" || r.ref.kind === "lever") &&
    keepsStoredRelease(await loadMarketingReleases(projectId), r.releaseId)
  )
    delete dates.release_id;
  const row = { name: r.name, type: r.type, dates };
  const content = typeFamily(r.type) === "content";
  const id = r.ref.id ?? "";
  let error: Parameters<typeof dbWrite>[0] = null;
  let target: Target = {};
  if (r.ref.kind === "deliverable" || r.ref.kind === "lever") {
    const now = await actionNow(projectId, id);
    if (now?.started && now.type !== r.type)
      return { ok: false, error: t.errors.typeLocked };
  }
  switch (r.ref.kind) {
    case "new": {
      const res = content
        ? await insertDeliverable(supabase, p, row)
        : await insertLever(supabase, p, row);
      error = res.error;
      if (res.id)
        target = content ? { deliverable_id: res.id } : { lever_id: res.id };
      // A content's title is a row of its own (the owner's function).
      if (restoring && content && r.titleId && res.id)
        error = (
          await supabase.rpc("set_marketing_title_scope", {
            p_scope: "titles",
            p_title_ids: [r.titleId],
            p_strategy_deliverable_id: res.id,
          })
        ).error;
      break;
    }
    case "need": {
      // Kept as a content: its lever says the need is answered.
      const lever = await insertLever(supabase, p, { ...row, needId: id });
      error = lever.error;
      if (!error && lever.id) {
        target = { lever_id: lever.id };
        if (content) {
          const d = await insertDeliverable(supabase, p, {
            ...row,
            leverId: lever.id,
          });
          error = d.error;
          if (d.id) target = { deliverable_id: d.id };
        }
      }
      break;
    }
    case "proposal": {
      const kept = await supabase.rpc("decide_strategy_proposal", {
        p_proposal_id: id,
        p_keep: true,
        p_text: r.name,
      });
      error = kept.error;
      if (error) break;
      const { data } = await supabase
        .from("strategy_proposals")
        .select("item_id")
        .eq("id", id)
        .single();
      if (!data?.item_id) break;
      if (content) {
        target = { deliverable_id: data.item_id };
        error = (
          await supabase
            .from("strategy_deliverables")
            .update({ ...dates, action_type: r.type })
            .eq("id", data.item_id)
        ).error;
      } else {
        const moved = await contentToLever(supabase, p, data.item_id, row);
        ({ target, error } = moved);
      }
      break;
    }
    case "deliverable":
      if (!content) {
        const moved = await contentToLever(supabase, p, id, row);
        ({ target, error } = moved);
        break;
      }
      target = { deliverable_id: id };
      error = (
        await supabase
          .from("strategy_deliverables")
          .update({ title: r.name, action_type: r.type, ...dates })
          .eq("id", id)
      ).error;
      break;
    case "lever":
      // A lever may hold a content still without its deliverable (a « Clip »
      // lever): the Fiche creates it when the action starts.
      target = { lever_id: id };
      error = (
        await supabase
          .from("levers")
          .update({
            label: r.name,
            action_type: r.type,
            family: leverFamily(r.type),
            no_deliverables: !content,
            state: "selected",
            review_status: "confirmed",
            ...dates,
          })
          .eq("id", id)
      ).error;
      break;
  }
  if (!error)
    error = await setEstimate(supabase, p, target, r.name, r.budgetCents);
  if (error) return dbWrite(error);
  return writeDone(projectId);
}

/** An action moved on the frieze or from the keyboard (« Annuler » moves it
 * back the same way): its release (« Pour ») and its J-n, null in « À
 * dater »; a period with its end (moved as a block, or stretched). A need
 * of the Cadrage is kept by saveBriefAction. */
export async function moveBriefAction(
  projectId: string,
  ref: { kind: "deliverable" | "lever"; id: string },
  releaseId: string | null,
  offsetDays: number | null,
  timing?: { kind: TimingKind; end: number | null },
): Promise<WriteResult> {
  const day = (n: number | null) =>
    n === null || (Number.isInteger(n) && Math.abs(n) <= 365);
  const ok =
    uuid.safeParse(ref.id).success &&
    (releaseId === null || uuid.safeParse(releaseId).success) &&
    day(offsetDays) &&
    (timing === undefined ||
      ((TIMING_KINDS as readonly string[]).includes(timing.kind) &&
        day(timing.end) &&
        (timing.end === null ||
          (offsetDays !== null && timing.end >= offsetDays))));
  if (!ok || !(await ownedProject(projectId))) return invalid;
  const supabase = await createClient();
  const dates = datesOf(releaseId, offsetDays, timing?.kind, timing?.end);
  if (keepsStoredRelease(await loadMarketingReleases(projectId), releaseId))
    delete dates.release_id;
  const { error } =
    ref.kind === "deliverable"
      ? await supabase
          .from("strategy_deliverables")
          .update(dates)
          .eq("id", ref.id)
      : await supabase.from("levers").update(dates).eq("id", ref.id);
  if (error) return dbWrite(error);
  return writeDone(projectId);
}

/** « Supprimer » in the panel: a content goes, a lever is set aside (never
 * deleted), a need is answered by a lever set aside, PO's proposal is
 * discarded. Its planned estimate goes with it, so that the rest of the
 * envelope does not count it any more. */
export async function removeBriefAction(
  projectId: string,
  ref: { kind: "deliverable" | "lever" | "need" | "proposal"; id: string },
): Promise<WriteResult> {
  if (!(await ownedProject(projectId)) || !uuid.safeParse(ref.id).success)
    return invalid;
  const supabase = await createClient();
  let error: Parameters<typeof dbWrite>[0] = null;
  if (ref.kind === "deliverable" || ref.kind === "lever") {
    let lines = supabase.from("budget_lines").delete().eq("status", "planned");
    lines =
      ref.kind === "deliverable"
        ? lines.eq("deliverable_id", ref.id)
        : lines.eq("lever_id", ref.id).is("deliverable_id", null);
    error = (await lines).error;
  }
  if (error) return dbWrite(error);
  if (ref.kind === "deliverable")
    error = (
      await supabase.from("strategy_deliverables").delete().eq("id", ref.id)
    ).error;
  else if (ref.kind === "lever")
    error = (
      await supabase
        .from("levers")
        .update({ state: "rejected" })
        .eq("id", ref.id)
    ).error;
  else if (ref.kind === "proposal")
    error = (
      await supabase.rpc("decide_strategy_proposal", {
        p_proposal_id: ref.id,
        p_keep: false,
      })
    ).error;
  else {
    const { data: need } = await supabase
      .from("needs")
      .select("label, organization_id")
      .eq("id", ref.id)
      .single();
    if (!need) return invalid;
    error = (
      await supabase.from("levers").insert({
        project_id: projectId,
        organization_id: need.organization_id,
        label: need.label,
        family: "other",
        state: "rejected",
        review_status: "confirmed",
        source_type: "manual",
        need_id: ref.id,
      })
    ).error;
  }
  if (error) return dbWrite(error);
  return writeDone(projectId);
}

/** « Annuler » after « Supprimer »: a lever set aside comes back as it was;
 * a content removed is written again (a new line, same name, type, dates
 * and estimate). */
export async function restoreBriefAction(
  projectId: string,
  ref: { kind: "deliverable" | "lever"; id: string },
  snapshot: Omit<BriefRowInput, "ref">,
): Promise<WriteResult> {
  if (ref.kind === "deliverable")
    return writeBriefAction(
      projectId,
      { ...snapshot, ref: { kind: "new" } },
      true,
    );
  if (!(await ownedProject(projectId)) || !uuid.safeParse(ref.id).success)
    return invalid;
  const p = await organizationOf(projectId);
  if (!p) return invalid;
  const supabase = await createClient();
  let error: Parameters<typeof dbWrite>[0] = (
    await supabase
      .from("levers")
      .update({ state: "selected", review_status: "confirmed" })
      .eq("id", ref.id)
  ).error;
  if (!error)
    error = await setEstimate(
      supabase,
      p,
      { lever_id: ref.id },
      snapshot.name,
      snapshot.budgetCents ?? null,
    );
  if (error) return dbWrite(error);
  return writeDone(projectId);
}
