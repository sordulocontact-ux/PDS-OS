import "server-only";

import { fr } from "@/lib/i18n/fr";
import { createClient } from "@/lib/supabase/server";

/**
 * An influence campaign run by PDS is not launched with nobody to run it:
 * it waits for at least one creator and one concept (PDS Mic audit,
 * 01/01/2027). Null: nothing to say (another kind, an agency's, or ready).
 */
export async function influenceLaunchRefusal(
  activationId: string,
): Promise<string | null> {
  const supabase = await createClient();
  const { data: activation } = await supabase
    .from("marketing_activations")
    .select("kind, mode")
    .eq("id", activationId)
    .maybeSingle();
  if (activation?.kind !== "influence" || activation.mode !== "internal")
    return null;
  const [targets, concepts] = await Promise.all([
    supabase
      .from("activation_targets")
      .select("id", { count: "exact", head: true })
      .eq("activation_id", activationId),
    supabase
      .from("activation_sheets")
      .select("id", { count: "exact", head: true })
      .eq("activation_id", activationId)
      .eq("kind", "concept"),
  ]);
  const missing = [
    targets.count ? null : ("creator" as const),
    concepts.count ? null : ("concept" as const),
  ].filter((m) => m !== null);
  const t = fr.activationJourney.launchRefusal;
  return missing.length
    ? t.message(missing.map((m) => t[m]).join(" et "))
    : null;
}
