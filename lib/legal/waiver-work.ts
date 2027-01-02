import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { createClient } from "@/lib/supabase/server";

/** A waiver asked and not answered, on the direction's Travail. */
export type WaiverWork = {
  id: string;
  projectId: string;
  projectTitle: string;
  artist: string;
};

export async function loadWaiverWork(access: Access): Promise<{
  items: WaiverWork[];
  error: boolean;
}> {
  if (!can(access, "validate")) return { items: [], error: false };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("participation_waiver_requests")
    .select(
      "id, project_id, project:projects!participation_waiver_requests_project_same_org(title), participation:title_participations!participation_waiver_requests_participation(status, artist:artists!title_participations_artist_same_org(name), contract:contracts(status))",
    )
    .eq("status", "pending")
    .order("requested_at");
  if (error) console.error("loadWaiverWork:", error.message);
  return {
    error: Boolean(error),
    items: (data ?? []).flatMap((r) =>
      // Moot once the contract is signed or the participation withdrawn.
      r.participation?.status === "confirmed" &&
      r.participation.contract?.status !== "signed"
        ? [
            {
              id: r.id,
              projectId: r.project_id,
              projectTitle: r.project?.title ?? "",
              artist: r.participation.artist?.name ?? "",
            },
          ]
        : [],
    ),
  };
}
