// The guests of a collective, each chosen on their son in the creation form
// (03/12/2026, proto docs/protos/juridique-par-son.html « Proposition »):
// an artist on a master chosen, or on none (« Invité sans son », the only
// case where create_collective_project makes a title « à nommer »). Pure:
// read by the form and by the server's schema.

import type { MasterOption } from "@/lib/catalog/types";

/** An artist on a son (`masterId`), or on none (null). */
export type GuestPlacement = { artistId: string; masterId: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The placements a JSON text holds (the form's hidden field, a draft),
 * the malformed ones left out, each once. */
export function parsePlacements(raw: string | undefined): GuestPlacement[] {
  let value: unknown;
  try {
    value = JSON.parse(raw || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  return dedupe(
    value.flatMap((item): GuestPlacement[] => {
      if (!item || typeof item !== "object") return [];
      const { artistId, masterId } = item as Record<string, unknown>;
      if (typeof artistId !== "string" || !UUID.test(artistId)) return [];
      if (masterId === null || masterId === undefined)
        return [{ artistId, masterId: null }];
      return typeof masterId === "string" && UUID.test(masterId)
        ? [{ artistId, masterId }]
        : [];
    }),
  );
}

const keyOf = (p: GuestPlacement) => `${p.artistId}:${p.masterId ?? ""}`;

function dedupe(placements: GuestPlacement[]): GuestPlacement[] {
  const seen = new Set<string>();
  return placements.filter((p) => {
    const key = keyOf(p);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** An artist placed on a son: their « sans son » placement goes (an
 * artist is on sons or on none). Already there: nothing changes. */
export function placeGuest(
  placements: GuestPlacement[],
  artistId: string,
  masterId: string | null,
): GuestPlacement[] {
  if (masterId === null)
    return placements.some((p) => p.artistId === artistId)
      ? placements
      : [...placements, { artistId, masterId: null }];
  return dedupe([
    ...placements.filter(
      (p) => !(p.artistId === artistId && p.masterId === null),
    ),
    { artistId, masterId },
  ]);
}

export function removeGuest(
  placements: GuestPlacement[],
  artistId: string,
  masterId: string | null,
): GuestPlacement[] {
  return placements.filter(
    (p) => !(p.artistId === artistId && p.masterId === masterId),
  );
}

/**
 * The sons chosen changed: the guests of a son removed leave with it; a son
 * added brings the artists it credits (Maël 23/11/2026), the main artist
 * apart, each on that son (no title « à nommer » for them).
 */
export function syncSons(
  placements: GuestPlacement[],
  previous: readonly MasterOption[],
  chosen: readonly MasterOption[],
  mainArtistId: string | null,
): GuestPlacement[] {
  const chosenIds = new Set(chosen.map((m) => m.id));
  const before = new Set(previous.map((m) => m.id));
  let next = placements.filter(
    (p) => p.masterId === null || chosenIds.has(p.masterId),
  );
  for (const master of chosen) {
    if (before.has(master.id)) continue;
    for (const artist of master.credited)
      if (artist.id !== mainArtistId)
        next = placeGuest(next, artist.id, master.id);
  }
  return next;
}

/** What is sent: never the main artist; a son not chosen any more is
 * dropped, and every son on a project without titles (a content). */
export function sentPlacements(
  placements: GuestPlacement[],
  masterIds: readonly string[] | null,
  mainArtistId: string | null,
): GuestPlacement[] {
  const sons = new Set(masterIds ?? []);
  return dedupe(
    placements.filter(
      (p) =>
        p.artistId !== mainArtistId &&
        (p.masterId === null || sons.has(p.masterId)),
    ),
  );
}
