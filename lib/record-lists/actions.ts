"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { recordLists } from "@/lib/i18n/fr/record-lists";
import { recordListPath } from "@/lib/record-lists/view";
import {
  RECORD_LIST_KINDS,
  type RecordListKind,
} from "@/lib/record-lists/types";
import { createClient } from "@/lib/supabase/server";

// The gestures on the lists of artists, sessions and deals. The database
// decides who may (RLS: a private list, its author alone; a shared one, its
// records by the team, its name and its end by its author); these only
// check the shape of the input.

const t = recordLists.errors;
const idSchema = z.uuid();
const idsSchema = z.array(z.uuid()).min(1).max(500);
const nameSchema = z.string().trim().min(1).max(120);
const kindSchema = z.enum(RECORD_LIST_KINDS);

type Failed = { ok: false; error: string };
type Done = { ok: true };
const failed = (error: string = t.failed): Failed => ({ ok: false, error });

function dbError(where: string, error: { code?: string; message: string }) {
  if (error.code === "42501") return failed(t.forbidden);
  if (error.message.includes("list_not_found")) return failed(t.notFound);
  console.error(`${where}:`, error.message);
  return failed();
}

function refresh(kind: RecordListKind) {
  revalidatePath(recordListPath(kind));
}

/** « Nouvelle liste »: its id. */
export async function createRecordList(input: {
  kind: RecordListKind;
  name: string;
  shared: boolean;
  recordIds: string[];
}): Promise<{ ok: true; id: string } | Failed> {
  const access = await requireApproved();
  const kind = kindSchema.safeParse(input.kind);
  const name = nameSchema.safeParse(input.name);
  const ids = z.array(z.uuid()).max(500).safeParse(input.recordIds);
  if (!name.success)
    return failed(input.name.trim() ? t.nameTooLong : t.nameRequired);
  if (!kind.success || !ids.success || !access.organizationId) return failed();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_record_list", {
    p_organization_id: access.organizationId,
    p_kind: kind.data,
    p_name: name.data,
    p_shared: input.shared === true,
    p_record_ids: ids.data,
  });
  if (error || !data)
    return error ? dbError("createRecordList", error) : failed();
  refresh(kind.data);
  return { ok: true, id: data };
}

/** Records added: the ids that really joined (the others were in it). */
export async function addToRecordList(input: {
  kind: RecordListKind;
  listId: string;
  recordIds: string[];
}): Promise<{ ok: true; added: string[] } | Failed> {
  await requireApproved();
  const kind = kindSchema.safeParse(input.kind);
  const listId = idSchema.safeParse(input.listId);
  const ids = idsSchema.safeParse(input.recordIds);
  if (!kind.success || !listId.success || !ids.success) return failed();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_records_to_list", {
    p_list_id: listId.data,
    p_record_ids: ids.data,
  });
  if (error) return dbError("addToRecordList", error);
  refresh(kind.data);
  return { ok: true, added: data ?? [] };
}

export async function removeFromRecordList(input: {
  kind: RecordListKind;
  listId: string;
  recordIds: string[];
}): Promise<Done | Failed> {
  await requireApproved();
  const kind = kindSchema.safeParse(input.kind);
  const listId = idSchema.safeParse(input.listId);
  const ids = idsSchema.safeParse(input.recordIds);
  if (!kind.success || !listId.success || !ids.success) return failed();
  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_records_from_list", {
    p_list_id: listId.data,
    p_record_ids: ids.data,
  });
  if (error) return dbError("removeFromRecordList", error);
  refresh(kind.data);
  return { ok: true };
}

/** « Renommer », « Partager avec l'équipe », « Garder pour moi »: its
 * author. A row RLS hides is updated by nobody: said as such. */
export async function updateRecordList(input: {
  kind: RecordListKind;
  listId: string;
  name?: string;
  shared?: boolean;
}): Promise<Done | Failed> {
  await requireApproved();
  const kind = kindSchema.safeParse(input.kind);
  const listId = idSchema.safeParse(input.listId);
  const name = nameSchema.optional().safeParse(input.name);
  const shared = z.boolean().optional().safeParse(input.shared);
  if (!name.success)
    return failed(input.name?.trim() ? t.nameTooLong : t.nameRequired);
  if (!kind.success || !listId.success || !shared.success) return failed();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("record_lists")
    .update({ name: name.data, shared: shared.data })
    .eq("id", listId.data)
    .select("id");
  if (error) return dbError("updateRecordList", error);
  if (data.length === 0) return failed(t.forbidden);
  refresh(kind.data);
  return { ok: true };
}

/** « Supprimer la liste »: its author; its records stay. Back to the
 * page's folders in the same trip (redirected here, as deleteNetworkList). */
export async function deleteRecordList(input: {
  kind: RecordListKind;
  listId: string;
}): Promise<Done | Failed> {
  await requireApproved();
  const kind = kindSchema.safeParse(input.kind);
  const listId = idSchema.safeParse(input.listId);
  if (!kind.success || !listId.success) return failed();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("record_lists")
    .delete()
    .eq("id", listId.data)
    .select("id");
  if (error) return dbError("deleteRecordList", error);
  if (data.length === 0) return failed(t.forbidden);
  refresh(kind.data);
  redirect(recordListPath(kind.data));
}
