import "server-only";

import { isMainArtist, type MainArtist } from "@/lib/legal/main-artist";
import { legalProjectTitles } from "@/lib/legal/title-contracts";
import { titleLabelOf } from "@/lib/legal/title-contracts-rules";
import { createClient } from "@/lib/supabase/server";

// What the Dossier's questions are about, before their people
// (lib/legal/intake/sons-queries.ts): a collective's live sons, or a
// project of its own's titles (Sacha, 04/12/2026: one Dossier for every
// project). Read with the viewer's session.

/** A son or a title of the form before its people: its id, label, guests
 * (a collective's participations, a project of its own's featured artists)
 * and main artists (a collective's: the label's, said once; a project of
 * its own's: each one credited « main » on the title). */
export type SonBase = {
  masterId: string;
  titleId: string;
  label: string;
  mains: Array<{
    name: string;
    artistId: string | null;
    contactId: string | null;
  }>;
  guests: Array<{ artistId: string; name: string }>;
};

/** A collective's live sons, from its titles (participations). */
export async function collectiveSons(
  projectId: string,
  main: MainArtist | null,
): Promise<SonBase[]> {
  const titles = (await legalProjectTitles(projectId)).filter(
    (title) => title.master && title.status !== "abandoned",
  );
  return titles.flatMap((title): SonBase[] =>
    title.master
      ? [
          {
            masterId: title.master.id,
            titleId: title.id,
            label: titleLabelOf(title),
            mains: main
              ? [{ name: main.name, artistId: null, contactId: null }]
              : [],
            guests: title.participations
              .filter(
                (p) =>
                  p.status !== "declined" &&
                  p.status !== "withdrawn" &&
                  !isMainArtist(main, {
                    artistId: p.artist.id,
                    name: p.artist.name,
                  }),
              )
              .map((p) => ({ artistId: p.artist.id, name: p.artist.name })),
          },
        ]
      : [],
  );
}

/** A project of its own's titles (Sacha, 04/12/2026: one Dossier for every
 * project): its masters in its order, each with the artists its Catalogue
 * page credits — « main » ones as the main artists (a contract like anyone
 * else, so their Réseau contact is read), featured ones as guests. */
export async function ownSons(
  masters: Array<{ id: string; title: string }>,
): Promise<SonBase[]> {
  if (masters.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("master_artists")
    .select(
      "master_id, position, role, artist:artists!master_artists_artist_same_org(id, name)",
    )
    .in(
      "master_id",
      masters.map((m) => m.id),
    )
    .order("position");
  if (error) console.error("loadSonsForm artists:", error.message);
  const rows = (data ?? []).flatMap((row) =>
    row.artist ? [{ ...row, artist: row.artist }] : [],
  );
  const mainIds = [
    ...new Set(
      rows.filter((r) => r.role !== "featuring").map((r) => r.artist.id),
    ),
  ];
  const contacts = mainIds.length
    ? await supabase
        .from("network_contacts")
        .select("id, artist_id")
        .in("artist_id", mainIds)
        .is("archived_at", null)
        .order("created_at")
    : { data: [], error: null };
  if (contacts.error)
    console.error("loadSonsForm contacts:", contacts.error.message);
  const contactOf = new Map<string, string>();
  for (const row of contacts.data ?? [])
    if (row.artist_id && !contactOf.has(row.artist_id))
      contactOf.set(row.artist_id, row.id);
  return masters.map((master) => {
    const own = rows.filter((r) => r.master_id === master.id);
    return {
      masterId: master.id,
      titleId: master.id,
      label: master.title,
      mains: own
        .filter((r) => r.role !== "featuring")
        .map((r) => ({
          name: r.artist.name,
          artistId: r.artist.id,
          contactId: contactOf.get(r.artist.id) ?? null,
        })),
      guests: own
        .filter((r) => r.role === "featuring")
        .map((r) => ({ artistId: r.artist.id, name: r.artist.name })),
    };
  });
}
