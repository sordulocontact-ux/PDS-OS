"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { withOutcome } from "@/lib/journey/outcome";
import { MASTER_STARTS } from "@/lib/master-workflow/title-audio";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// A title's point of departure and its master final received from outside
// (subjects 03 and 12): SQL functions decide, the owner's session writes
// (supabase/migrations/20261128190201_master_title_start.sql).

const t = masterReceived;

const refresh = (projectId: string) =>
  revalidatePath(routes.projectMaster(projectId), "layout");

const errorOf = (error: { code?: string; message: string }) =>
  error.code === "42501"
    ? t.errors.forbidden
    : error.message.includes("reason_required")
      ? t.errors.reason
      : error.message.includes("workflow_started")
        ? t.errors.started
        : error.message.includes("not_a_master_final")
          ? t.errors.notFinal
          : t.errors.failed;

const titleSchema = z.object({ projectId: z.uuid(), masterId: z.uuid() });

const startSchema = titleSchema.extend({
  start: z.enum(MASTER_STARTS).nullable(),
});

/** « D'où part ce titre ? », asked once when the title has no audio. */
export async function setTitleStart(
  input: z.input<typeof startSchema>,
): Promise<WriteResult> {
  const parsed = startSchema.safeParse(input);
  await requireApproved();
  if (!parsed.success) return { ok: false, error: t.errors.failed };
  const v = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_master_title_start", {
    p_project_id: v.projectId,
    p_master_id: v.masterId,
    // The SQL argument takes null: forget the answer.
    p_start: v.start as string,
  });
  if (error) {
    console.error("setTitleStart:", error.code, error.message);
    return { ok: false, error: errorOf(error) };
  }
  refresh(v.projectId);
  return { ok: true };
}

const creditSchema = z
  .object({
    contactId: z.uuid().nullable(),
    name: z.string().trim().max(200),
  })
  .nullable();

const checkSchema = titleSchema.extend({
  fileId: z.uuid(),
  mix: creditSchema,
  mastering: creditSchema,
});

/**
 * « Valider le master final »: who mixed and who mastered it, for the
 * credits only (no task), then the received file checked. A credit of
 * that role already on the title is changed, never doubled.
 */
export async function checkReceivedMaster(
  input: z.input<typeof checkSchema>,
): Promise<WriteResult> {
  const parsed = checkSchema.safeParse(input);
  const access = await requireApproved();
  if (!parsed.success || !access.organizationId)
    return { ok: false, error: t.errors.failed };
  const v = parsed.data;
  return withOutcome(v.projectId, ["master"], t.check.done, async () => {
    const supabase = await createClient();
    for (const [role, credit] of [
      ["mix_engineer", v.mix],
      ["mastering_engineer", v.mastering],
    ] as const) {
      if (!credit?.name) continue;
      const written = await writeCredit(
        supabase,
        access.organizationId!,
        v.masterId,
        role,
        credit,
      );
      if (!written) return { ok: false, error: t.errors.credit };
    }
    const { error } = await supabase.rpc("check_received_master", {
      p_project_id: v.projectId,
      p_master_id: v.masterId,
      p_file_id: v.fileId,
    });
    if (error) {
      console.error("checkReceivedMaster:", error.code, error.message);
      return { ok: false, error: errorOf(error) };
    }
    refresh(v.projectId);
    return { ok: true };
  });
}

/** The title's credit of that role: changed when there is one, else added
 * (RLS: manage_catalog). */
async function writeCredit(
  supabase: Awaited<ReturnType<typeof createClient>>,
  organizationId: string,
  masterId: string,
  role: "mix_engineer" | "mastering_engineer",
  credit: { contactId: string | null; name: string },
): Promise<boolean> {
  const { data: current } = await supabase
    .from("master_contributors")
    .select("id")
    .eq("master_id", masterId)
    .eq("role", role)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  const row = { name: credit.name, contact_id: credit.contactId };
  const { error } = current
    ? await supabase
        .from("master_contributors")
        .update({ ...row, from_brief: false })
        .eq("id", current.id)
    : await supabase.from("master_contributors").insert({
        ...row,
        organization_id: organizationId,
        master_id: masterId,
        role,
      });
  if (error) console.error("writeCredit:", error.code, error.message);
  return !error;
}

const reopenSchema = titleSchema.extend({
  stage: z.enum(["mix", "mastering"]),
  reason: z.string().trim().min(1).max(2000),
});

/** « Rouvrir le mixage » / « Rouvrir le mastering », its reason said. */
export async function reopenReceivedMaster(
  input: z.input<typeof reopenSchema>,
): Promise<WriteResult> {
  const parsed = reopenSchema.safeParse(input);
  await requireApproved();
  if (!parsed.success) return { ok: false, error: t.errors.reason };
  const v = parsed.data;
  return withOutcome(
    v.projectId,
    ["master"],
    t.reopen.done[v.stage],
    async () => {
      const supabase = await createClient();
      const { error } = await supabase.rpc("reopen_received_master", {
        p_project_id: v.projectId,
        p_master_id: v.masterId,
        p_stage: v.stage,
        p_reason: v.reason,
      });
      if (error) {
        console.error("reopenReceivedMaster:", error.code, error.message);
        return { ok: false, error: errorOf(error) };
      }
      refresh(v.projectId);
      return { ok: true };
    },
  );
}

/** « Garder le master reçu »: the reopening undone while nothing started. */
export async function keepReceivedMaster(
  input: z.input<typeof titleSchema>,
): Promise<WriteResult> {
  const parsed = titleSchema.safeParse(input);
  await requireApproved();
  if (!parsed.success) return { ok: false, error: t.errors.failed };
  const v = parsed.data;
  return withOutcome(v.projectId, ["master"], t.reopen.kept, async () => {
    const supabase = await createClient();
    const { error } = await supabase.rpc("reopen_received_master", {
      p_project_id: v.projectId,
      p_master_id: v.masterId,
      // The SQL argument takes null: back to the received master.
      p_stage: null as unknown as string,
    });
    if (error) {
      console.error("keepReceivedMaster:", error.code, error.message);
      return { ok: false, error: errorOf(error) };
    }
    refresh(v.projectId);
    return { ok: true };
  });
}
