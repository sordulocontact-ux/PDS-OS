import "server-only";

import { isPlatform, type Platform } from "@/lib/design/sheet-fields";
import { createClient } from "@/lib/supabase/server";

import type { MarketingAction } from "./types";

// The publication of a content (Sacha, 07/12/2026): PDS OS publishes and
// schedules nothing on YouTube, Instagram or TikTok; the owner says « C'est
// programmé ». The screen reads where (the Fiche's platforms) and what (the
// delivered file).

export type PublishFacts = {
  // Null: a cover, published nowhere of these.
  platforms: Platform[] | null;
  sheetId: string | null;
  file: { url: string; name: string } | null;
};

/** « ffff-final-v1.mov » from its link, else null. */
function fileName(url: string): string | null {
  try {
    const last = new URL(url).pathname.split("/").filter(Boolean).pop();
    return last ? decodeURIComponent(last) : null;
  } catch {
    return null;
  }
}

/** The platforms written in the action's Fiche and its delivered file,
 * read with the viewer's session. */
export async function loadPublishFacts(
  action: MarketingAction,
): Promise<PublishFacts> {
  const supabase = await createClient();
  const { designSheetId, strategyDeliverableId } = action.refs;
  const [sheet, delivery] = await Promise.all([
    designSheetId
      ? supabase
          .from("design_sheets")
          .select("platforms")
          .eq("id", designSheetId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    strategyDeliverableId
      ? supabase
          .from("deliverable_deliveries")
          .select("final_url")
          .eq("deliverable_id", strategyDeliverableId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const url = delivery.data?.final_url ?? null;
  return {
    platforms:
      action.type === "cover"
        ? null
        : (sheet.data?.platforms ?? []).filter(isPlatform),
    sheetId: designSheetId,
    file: url ? { url, name: fileName(url) ?? url } : null,
  };
}
