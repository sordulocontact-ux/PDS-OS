import "server-only";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { projectTitleLabel, titleGuestNames } from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";
import { trackedCache } from "@/lib/projects/live-deps";
import { createClient } from "@/lib/supabase/server";
import type { WaiverScope } from "@/lib/projects/title-board-rules";

/** A participation not covered for a scope (lot 12): its artist
 * and its title's name in the project. */
export type ContractGap = {
  participationId: string;
  // Its title in the project (project_titles.id).
  titleId: string;
  artist: string;
  title: string;
  // The title has a name of its own (a working title or a named master):
  // else `title` only repeats its guests (« Titre de Jay (à nommer) »).
  named: boolean;
  // Who reads it: the direction decides, the project's owner asks.
  viewer: "direction" | "owner" | null;
  // Only a confirmed participation takes a waiver.
  confirmed: boolean;
  // Else its deal, when the viewer may read it: where the accord is got.
  dealId: string | null;
  // The waiver asked and not answered yet, one per contract.
  request: WaiverRequest | null;
};

export type WaiverRequest = {
  id: string;
  scope: WaiverScope;
  reason: string;
  dueOn: string | null;
  by: string;
  at: string;
};

/**
 * What blocks a collective's shoot or release (list_contract_gaps, the
 * locks' own rule): the confirmed participations (for a release, those still
 * proposed or invited too) of the titles concerned
 * (a deliverable's targets, else every title not abandoned) with neither
 * their contract signed nor an open waiver of the scope. Empty for any
 * other project. Names only, never a contact.
 */
export const loadContractGaps = trackedCache(
  async (
    projectId: string,
    scope: WaiverScope,
    deliverableId: string | null = null,
  ): Promise<ContractGap[]> => {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("list_contract_gaps", {
      p_project_id: projectId,
      p_scope: scope,
      ...(deliverableId ? { p_strategy_deliverable_id: deliverableId } : {}),
    });
    if (error) {
      console.error("loadContractGaps:", error.message);
      return [];
    }
    if (!data?.length) return [];
    // A title still to be named is called by its guests (Ibé 18/11): the
    // title's, not only the gap's artist; one read for every title.
    // Unread titles: the labels fall back to their number, never a crash of
    // the page that shows the callout.
    const titles = await loadProjectTitles(projectId).catch((cause) => {
      console.error("loadContractGaps titles:", cause);
      return [];
    });
    const guests = new Map(
      titles.map((t) => [t.id, titleGuestNames(t.participations)]),
    );
    const [access, project, requests, participations, deals] =
      await Promise.all([
        requireApproved(),
        supabase
          .from("projects")
          .select("owner_person_id")
          .eq("id", projectId)
          .maybeSingle(),
        loadPendingWaiverRequests(supabase, projectId),
        supabase
          .from("title_participations")
          .select("id")
          .eq("project_id", projectId)
          .eq("status", "confirmed"),
        supabase
          .from("deals")
          .select("id, participation_id")
          .in(
            "participation_id",
            data.map((row) => row.participation_id),
          )
          .neq("stage", "abandoned"),
      ]);
    const viewer = can(access, "validate")
      ? "direction"
      : project.data?.owner_person_id === access.personId
        ? "owner"
        : null;
    if (participations.error)
      console.error("loadContractGaps:", participations.error.message);
    const confirmed = new Set(participations.data?.map((p) => p.id));
    const dealOf = new Map(
      (deals.data ?? []).map((d) => [d.participation_id, d.id]),
    );
    return data.map((row) => ({
      viewer,
      confirmed: confirmed.has(row.participation_id),
      dealId: dealOf.get(row.participation_id) ?? null,
      request: requests.get(row.participation_id) ?? null,
      participationId: row.participation_id,
      titleId: row.title_id,
      artist: row.artist_name,
      named: Boolean(row.working_title || row.master_title),
      title: projectTitleLabel({
        position: row.title_position,
        workingTitle: row.working_title,
        masterTitle: row.master_title,
        artists: guests.get(row.title_id),
      }),
    }));
  },
);

/** « Nadia Benali (Titre 2 · Néons), Lou »: the title only when it has a
 * name (a title still to be named is its guests: nothing to add), each
 * entry once. */
export const gapNames = (gaps: ContractGap[]) =>
  [
    ...new Set(
      gaps.map((gap) =>
        gap.named ? `${gap.artist} (${gap.title})` : gap.artist,
      ),
    ),
  ].join(", ");

async function loadPendingWaiverRequests(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string,
): Promise<Map<string, WaiverRequest>> {
  const { data, error } = await supabase
    .from("participation_waiver_requests")
    .select(
      "id, participation_id, scope, reason, due_on, requested_at, requester:people!participation_waiver_requests_requested_by_fkey(first_name, last_name)",
    )
    .eq("project_id", projectId)
    .eq("status", "pending");
  if (error) console.error("loadPendingWaiverRequests:", error.message);
  return new Map(
    (data ?? []).map((r) => [
      r.participation_id,
      {
        id: r.id,
        scope: r.scope as WaiverScope,
        reason: r.reason,
        dueOn: r.due_on,
        by: [r.requester?.first_name, r.requester?.last_name]
          .filter(Boolean)
          .join(" "),
        at: r.requested_at,
      },
    ]),
  );
}
