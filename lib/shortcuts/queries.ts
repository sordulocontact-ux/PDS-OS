import "server-only";

import { readShortcuts, type ShortcutSettings } from "@/lib/shortcuts/settings";
import { createClient } from "@/lib/supabase/server";

/** The reader's shortcuts (their own row only, RLS), defaults otherwise. */
export async function loadMyShortcuts(): Promise<ShortcutSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("account_shortcuts")
    .select("shortcuts")
    .maybeSingle();
  return readShortcuts(data?.shortcuts);
}
