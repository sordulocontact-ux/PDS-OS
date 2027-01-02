import "server-only";

import { requireApproved } from "@/lib/auth/dal";
import { personName } from "@/lib/projects/types";
import type { RecordList, RecordListKind } from "@/lib/record-lists/types";
import { createClient } from "@/lib/supabase/server";

const SELECT =
  "id, name, shared, owner_person_id, owner:people!record_lists_owner_person_id_fkey(first_name, last_name), items:record_list_items!record_list_items_list_same_org(position, artist_id, session_id, deal_id)";

/** The lists of one kind the viewer reads (RLS: theirs and the shared
 * ones), the latest changed first. */
export async function listRecordLists(kind: RecordListKind): Promise<{
  lists: RecordList[];
  error: boolean;
}> {
  const [access, supabase] = await Promise.all([
    requireApproved(),
    createClient(),
  ]);
  const { data, error } = await supabase
    .from("record_lists")
    .select(SELECT)
    .eq("kind", kind)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("listRecordLists:", error.message);
    return { lists: [], error: true };
  }
  return {
    error: false,
    lists: data.map((row) => ({
      id: row.id,
      name: row.name,
      shared: row.shared,
      mine: row.owner_person_id === access.personId,
      owner: {
        personId: row.owner_person_id,
        name: row.owner
          ? personName(row.owner.first_name, row.owner.last_name)
          : "",
      },
      recordIds: [...row.items]
        .sort((a, b) => a.position - b.position)
        .flatMap((i) => i.artist_id ?? i.session_id ?? i.deal_id ?? []),
    })),
  };
}
