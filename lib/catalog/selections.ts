import "server-only";

import type { SelectionOption } from "@/lib/projects/collective-rules";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

const OPTION_SELECT =
  "id, name, owner_person_id, owner:people!record_lists_owner_person_id_fkey(first_name, last_name), items:record_list_items!record_list_items_list_same_org(position, artist:artists!record_list_items_artist_same_org(id, name, archived_at))";

/** The lists of artists as the project form offers them (lot 5 of
 * docs/pds-mic-plan.md; lists since 31/12/2026), read with the viewer's
 * session: who made each and its live artists in order, by name. */
export async function listSelectionOptions(): Promise<SelectionOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("record_lists")
    .select(OPTION_SELECT)
    .eq("kind", "artist")
    .order("name");
  if (error) {
    console.error("listSelectionOptions:", error.message);
    return [];
  }
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    holder: {
      personId: row.owner_person_id,
      name: row.owner
        ? personName(row.owner.first_name, row.owner.last_name)
        : "",
    },
    artists: [...row.items]
      .sort((a, b) => a.position - b.position)
      .flatMap((item) =>
        item.artist && !item.artist.archived_at
          ? [{ id: item.artist.id, name: item.artist.name }]
          : [],
      ),
  }));
}
