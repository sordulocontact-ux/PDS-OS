import "server-only";

import { createClient } from "@/lib/supabase/server";

import { actionLine, leverResurfaces, type ActionLine } from "./removal";
import type { MarketingAction } from "./types";

/**
 * The row « Retirer du plan » would take, when nobody has worked on the
 * action (marketing_action_begun says false; unknown is not offered). The
 * caller has checked the owner and the validated Stratégie.
 */
export async function removableLine(
  action: MarketingAction,
): Promise<ActionLine | null> {
  const line = actionLine(action.refs);
  if (!line) return null;
  const supabase = await createClient();
  const leverId = action.refs.leverIds[0];
  if (line.kind === "deliverable" && leverId) {
    const [lever, contents] = await Promise.all([
      supabase.from("levers").select("state").eq("id", leverId).maybeSingle(),
      supabase
        .from("strategy_deliverables")
        .select("id", { count: "exact", head: true })
        .eq("lever_id", leverId),
    ]);
    if (lever.error || contents.error) return null;
    if (leverResurfaces(lever.data, contents.count ?? 0)) return null;
  }
  const { data, error } = await supabase.rpc("marketing_action_begun", {
    p_kind: line.kind,
    p_id: line.id,
  });
  return !error && data === false ? line : null;
}
