"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { dealFailure } from "@/lib/deals/errors";
import { loadDealNegotiators } from "@/lib/deals/project-schedules";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { todayInParis } from "@/lib/insights/dates";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// « Modifier les deals » of a PDS MIC (12/12/2026): every artist added to a
// collective has his deal at once (open_participation_deal, given to the
// business manager, due at the accords date); the project's owner or the
// direction changes who negotiates several of them, their date or a note.
// The form opens on what the deals have in common (loadDealsEditDefaults,
// « ne jamais faire retaper ») and sends only what changed:
// edit_participation_deals keeps each deal's own negotiator and date when
// none is given, and tells the negotiator once when a deal changes hands.

const t = pdsMic.transmit;

const ids = z.array(z.uuid()).max(200);
// An empty field is null: keep each deal's own.
const blank = z
  .string()
  .optional()
  .nullable()
  .transform((v) => v || null);

/** What the deals of the ticked artists have in common, to open the form
 * on: their negotiator if all the same, their date if all the same (passed
 * or not), the note of the last change when one artist is ticked. */
export type DealsEditDefaults = {
  assigneeId: string | null;
  dueOn: string | null;
  note: string | null;
};

const NO_DEFAULTS: DealsEditDefaults = {
  assigneeId: null,
  dueOn: null,
  note: null,
};

/** Read with the viewer's session: deals he does not read leave nothing in
 * common. */
export async function loadDealsEditDefaults(
  participationIds: string[],
): Promise<DealsEditDefaults> {
  await requireApproved();
  const p = ids.safeParse(participationIds);
  if (!p.success || p.data.length === 0) return NO_DEFAULTS;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deals")
    .select("id, participation_id, assignee_person_id, due_on")
    .in("participation_id", p.data)
    .neq("stage", "abandoned");
  if (error) console.error("loadDealsEditDefaults:", error.message);
  const rows = data ?? [];
  // A participation without a deal read: nothing is common to all.
  if (rows.length !== p.data.length) return NO_DEFAULTS;
  const common = <T>(values: T[]): T | null =>
    values.every((v) => v === values[0]) ? (values[0] ?? null) : null;
  let note: string | null = null;
  if (rows.length === 1) {
    const { data: event } = await supabase
      .from("deal_events")
      .select("reason")
      .eq("deal_id", rows[0].id)
      .eq("kind", "transmitted")
      .not("reason", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    note = event?.reason ?? null;
  }
  return {
    assigneeId: common(rows.map((r) => r.assignee_person_id)),
    dueOn: common(rows.map((r) => r.due_on)),
    note,
  };
}

const input = z.object({
  projectId: z.uuid(),
  participationIds: ids,
  // Each null: keep each deal's own.
  assigneeId: blank.pipe(z.uuid().nullable()),
  dueOn: blank.pipe(z.iso.date().nullable()),
  note: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .nullable()
    .transform((v) => v || null),
});
export type EditParticipationDealsInput = z.input<typeof input>;

export type EditParticipationDealsResult = WriteResult & {
  // The deals written.
  count?: number;
  fieldErrors?: Partial<
    Record<"participationIds" | "assigneeId" | "dueOn", string>
  >;
};

export async function editParticipationDeals(
  values: EditParticipationDealsInput,
): Promise<EditParticipationDealsResult> {
  await requireApproved();
  const p = input.safeParse(values);
  if (!p.success) return { ok: false, error: deals.errors.invalid };
  const { projectId, participationIds, assigneeId, dueOn, note } = p.data;
  const fieldErrors: EditParticipationDealsResult["fieldErrors"] = {};
  if (participationIds.length === 0)
    fieldErrors.participationIds = t.errors.participationsRequired;
  if (dueOn && dueOn < todayInParis()) fieldErrors.dueOn = t.errors.duePast;
  const first = Object.values(fieldErrors)[0];
  if (first) return { ok: false, error: first, fieldErrors };
  if (!assigneeId && !dueOn && !note)
    return { ok: false, error: deals.editDeals.nothing };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("edit_participation_deals", {
    p_project_id: projectId,
    p_participation_ids: participationIds,
    p_assignee: assigneeId ?? undefined,
    p_due_on: dueOn ?? undefined,
    p_note: note ?? undefined,
  });
  if (error) {
    if (error.message === "nothing_to_change")
      return { ok: false, error: deals.editDeals.nothing };
    return { ok: false, error: dealFailure("editParticipationDeals", error) };
  }
  await schedulePendingPushes();
  revalidatePath(routes.project(projectId), "layout");
  revalidatePath(routes.deals);
  revalidatePath(routes.work);
  revalidatePath(routes.app);
  const name = assigneeId
    ? ((await loadDealNegotiators()).find((n) => n.id === assigneeId)?.name ??
      "")
    : "";
  return {
    ok: true,
    count: data,
    done: name ? deals.editDeals.done(data, name) : deals.editDeals.saved(data),
  };
}
