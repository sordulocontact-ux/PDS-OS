"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { listError } from "@/lib/network/list-errors";
import { networkListRoutes } from "@/lib/network/lists-types";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// Several people of a list at once (Sacha, 09/12/2026; migration
// 20261209100101): the database decides who may, as for every gesture on a
// list's people.

const idSchema = z.uuid();
const idsSchema = z.array(z.uuid()).min(1).max(500);

/** « Retirer de la liste » on the ticked people: from this list only. */
export async function removeContactsFromNetworkList(input: {
  listId: string;
  contactIds: string[];
}): Promise<WriteResult> {
  const t = fr.network.lists;
  await requireApproved();
  const listId = idSchema.safeParse(input.listId);
  const contactIds = idsSchema.safeParse(input.contactIds);
  if (!listId.success || !contactIds.success)
    return { ok: false, error: t.errors.failed };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "remove_contacts_from_network_list",
    { p_list_id: listId.data, p_contact_ids: contactIds.data },
  );
  if (error)
    return {
      ok: false,
      error: listError("removeContactsFromNetworkList", error),
    };
  revalidatePath(networkListRoutes.lists, "layout");
  const done = t.removePeople.done(data ?? 0);
  return (data ?? 0) > 0 ? { ok: true, done } : { ok: true, notice: done };
}

/** « Déplacer » the ticked people to another list, with their follow-up. */
export async function moveContactsToNetworkList(input: {
  fromListId: string;
  toListId: string;
  toListName: string;
  contactIds: string[];
}): Promise<WriteResult> {
  const t = fr.network.lists;
  await requireApproved();
  const fromListId = idSchema.safeParse(input.fromListId);
  const toListId = idSchema.safeParse(input.toListId);
  const contactIds = idsSchema.safeParse(input.contactIds);
  if (!fromListId.success || !toListId.success || !contactIds.success)
    return { ok: false, error: t.errors.failed };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "move_contacts_between_network_lists",
    {
      p_from_list_id: fromListId.data,
      p_to_list_id: toListId.data,
      p_contact_ids: contactIds.data,
    },
  );
  if (error)
    return { ok: false, error: listError("moveContactsToNetworkList", error) };
  revalidatePath(networkListRoutes.lists, "layout");
  const done = t.move.done(data ?? 0, input.toListName);
  return (data ?? 0) > 0 ? { ok: true, done } : { ok: true, notice: done };
}
