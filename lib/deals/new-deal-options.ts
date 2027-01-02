import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

/** What « Nouveau deal » chooses from, always among what exists (never a
 * name typed for a person): a participation of a collective, else a
 * project and/or an artist, and a member who negotiates. */
export type NewDealOptions = {
  // Collective project → its artists, the latest first.
  projectGuests: Record<string, string[]>;
  projects: Record<string, string>;
  // Each project's artist, filled in when the project is chosen (Sacha
  // 23/11/2026).
  projectArtists: Record<string, string>;
  artists: Record<string, string>;
  negotiators: Record<string, string>;
  // The direction may open a deal on an artist alone; a project manager
  // opens one on a project he runs.
  artistAlone: boolean;
  // The business manager (open_deals, Ibé 12/11/2026): an artist's deal,
  // his own — no project, nobody else to give it to.
  own: boolean;
};

/**
 * Read with the user's session (BIZ 4), for the direction and the project
 * managers: the projects not archived (all for the direction, their own for
 * a project manager), a collective's artists; the artists; the negotiators
 * (list_deal_negotiators). Null for anyone else.
 */
export async function loadNewDealOptions(
  access: Access,
): Promise<NewDealOptions | null> {
  const director = can(access, "validate");
  const own =
    !director && !can(access, "pilot_projects") && can(access, "open_deals");
  if (!director && !can(access, "pilot_projects") && !own) return null;
  const me = access.personId;
  const supabase = await createClient();
  const [projectsRes, partsRes, artistsRes, negotiatorsRes] = await Promise.all(
    [
      supabase
        .from("projects")
        .select("id, title, owner_person_id, collective, artist_id")
        .is("archived_at", null)
        .order("title"),
      supabase
        .from("title_participations")
        .select("project_id, artist_id")
        .order("created_at", { ascending: false }),
      supabase
        .from("artists")
        .select("id, name")
        .is("archived_at", null)
        .order("name"),
      supabase.rpc("list_deal_negotiators"),
    ],
  );
  const failed = [projectsRes, partsRes, artistsRes, negotiatorsRes].find(
    (r) => r.error,
  );
  if (failed) console.error("loadNewDealOptions:", failed.error?.message);

  const projects = (projectsRes.data ?? []).filter(
    (p) => director || (me !== null && p.owner_person_id === me),
  );
  const solo = projects.filter((p) => !p.collective).map((p) => p.id);
  const { data: projectMasters } = solo.length
    ? await supabase
        .from("project_masters")
        .select("project_id, master_id, position")
        .in("project_id", solo)
        .order("position")
    : { data: [] as { project_id: string; master_id: string }[] };
  const firstMaster = new Map<string, string>();
  for (const pm of projectMasters ?? [])
    if (!firstMaster.has(pm.project_id))
      firstMaster.set(pm.project_id, pm.master_id);
  const { data: masterArtists } = firstMaster.size
    ? await supabase
        .from("master_artists")
        .select("master_id, artist_id, position")
        .in("master_id", [...firstMaster.values()])
        .order("position")
    : { data: [] as { master_id: string; artist_id: string }[] };
  const masterArtist = new Map<string, string>();
  for (const ma of masterArtists ?? [])
    if (!masterArtist.has(ma.master_id))
      masterArtist.set(ma.master_id, ma.artist_id);
  const artistIds = new Set((artistsRes.data ?? []).map((a) => a.id));

  return {
    // A collective too: createDeal finds or opens the participation.
    projects: Object.fromEntries(projects.map((p) => [p.id, p.title])),
    // A collective's artists, to lead its list.
    projectGuests: Object.fromEntries(
      projects
        .filter((p) => p.collective)
        .map((p) => [
          p.id,
          (partsRes.data ?? []).flatMap((part) =>
            part.project_id === p.id ? [part.artist_id] : [],
          ),
        ]),
    ),
    // The project's artist as project_artist_id reads it: the first
    // artist of its first master, else projects.artist_id.
    projectArtists: Object.fromEntries(
      projects.flatMap((p) => {
        const master = firstMaster.get(p.id);
        const id = (master && masterArtist.get(master)) || p.artist_id;
        return id && artistIds.has(id) ? [[p.id, id] as const] : [];
      }),
    ),
    artists: Object.fromEntries(
      (artistsRes.data ?? []).map((a) => [a.id, a.name]),
    ),
    negotiators: Object.fromEntries(
      (negotiatorsRes.data ?? []).map((n) => [
        n.person_id,
        personName(n.first_name, n.last_name),
      ]),
    ),
    artistAlone: director || own,
    own,
  };
}
