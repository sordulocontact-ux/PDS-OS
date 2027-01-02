"use server";

import { z } from "zod";

import { todayInParis } from "@/lib/insights/dates";
import { PLANCHE_TYPES } from "@/lib/marketing/planche/types";
import { ownedProject, writeDone } from "@/lib/marketing/strategy/action-rows";
import { createClient } from "@/lib/supabase/server";
import type { WriteDone, WriteResult } from "@/lib/utils/write-result";

import { bornDays } from "./born";
import { failure, refused } from "./refusal";
import { loadMarketingReleases } from "./releases";
import { defaultOffset, placeRelease } from "./title-of";

// An action added once the Stratégie is validated, for the whole show or for
// a title (« Pousser un titre », Sacha 30/12/2026), and its « Annuler ».
// add_marketing_action and remove_marketing_action check the owner, the
// validated Stratégie and the title again.

const Input = z
  .object({
    type: z.enum(PLANCHE_TYPES),
    name: z.string().trim().min(1).max(200),
    titleId: z.uuid().nullable(),
  })
  .strict();
export type AddActionInput = z.input<typeof Input>;

export type AddedRef = { kind: "deliverable" | "lever"; id: string };

export async function addMarketingAction(
  projectId: string,
  raw: AddActionInput,
): Promise<(WriteDone & { ref: AddedRef }) | { ok: false; error: string }> {
  const parsed = Input.safeParse(raw);
  if (!parsed.success) return failure("invalid_input");
  if (!(await ownedProject(projectId))) return failure("not_the_project_owner");
  const { type, name, titleId } = parsed.data;
  // Its day is the code's: never born in the past (born.ts, bornLate).
  const releases = await loadMarketingReleases(projectId);
  const { offset } = bornDays(
    { offset: defaultOffset(type, titleId !== null), end: null },
    placeRelease(releases, null, titleId).date,
    todayInParis(),
  );
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("add_marketing_action", {
      p_project_id: projectId,
      p_action_type: type,
      p_name: name,
      p_title_id: titleId ?? undefined,
      p_offset_days: offset ?? undefined,
    })
    .single();
  if (error) return refused(error);
  writeDone(projectId);
  return {
    ok: true,
    ref: { kind: data.kind as AddedRef["kind"], id: data.id },
  };
}

/** « Annuler » after an action added: refused once work exists on it. */
export async function removeAddedAction(
  projectId: string,
  ref: AddedRef,
): Promise<WriteResult> {
  const ok =
    z.uuid().safeParse(projectId).success &&
    z.uuid().safeParse(ref.id).success &&
    (ref.kind === "deliverable" || ref.kind === "lever");
  if (!ok) return failure("invalid_input");
  if (!(await ownedProject(projectId))) return failure("not_the_project_owner");
  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_marketing_action", {
    p_kind: ref.kind,
    p_id: ref.id,
  });
  if (error) return refused(error);
  return writeDone(projectId);
}
