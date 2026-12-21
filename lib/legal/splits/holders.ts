// The split as one list of right holders (Répartition, proto « Proposé v3 »
// validated by Sacha on 17/12/2026): each creator, and each publisher once,
// right under the creator(s) it represents. Creators who share a publisher
// stay together; a creator without one stands alone. Client-safe, pure.

import {
  HOUSE_KEY,
  isLyricRole,
  isMusicRole,
  type CreatorDraft,
} from "@/lib/legal/splits/draft";
import type { CreatorRole } from "@/lib/legal/splits/shares";

/** A block of the list: creators, then the publishers listed under them. */
export type HolderGroup<C> = { creators: C[]; publishers: string[] };

/**
 * Groups creators by the publisher that represents them (`keysOf`: the
 * publishers of a creator, its own first, the coediting house after). Each
 * publisher is listed once: under the group it is the own publisher of,
 * else (a house that only coedits) under the first group that names it.
 */
export function groupHolders<C>(
  creators: C[],
  keysOf: (creator: C) => string[],
): HolderGroup<C>[] {
  const groups: Array<HolderGroup<C> & { own: string | null }> = [];
  const byOwn = new Map<string, HolderGroup<C> & { own: string | null }>();
  for (const creator of creators) {
    const own = keysOf(creator)[0] ?? null;
    const known = own ? byOwn.get(own) : undefined;
    if (known) {
      known.creators.push(creator);
      continue;
    }
    const group = { own, creators: [creator], publishers: [] as string[] };
    if (own) byOwn.set(own, group);
    groups.push(group);
  }
  const placed = new Set<string>();
  for (const group of groups) {
    if (group.own) {
      group.publishers.push(group.own);
      placed.add(group.own);
    }
    for (const creator of group.creators)
      for (const key of keysOf(creator).slice(1))
        if (!placed.has(key) && !byOwn.has(key)) {
          group.publishers.push(key);
          placed.add(key);
        }
  }
  return groups.map(({ creators: c, publishers }) => ({
    creators: c,
    publishers,
  }));
}

/** The publishers of a creator of the draft: its own, then the house when
 * it coedits. */
export function publisherKeysOf(creator: CreatorDraft): string[] {
  if (creator.mode === "house") return [HOUSE_KEY];
  if (creator.mode !== "other" || !creator.publisher) return [];
  const own = `contact:${creator.publisher.contactId}`;
  return creator.coedition ? [own, HOUSE_KEY] : [own];
}

/** What a creator made, as the two chips « Paroles » and « Musique ». */
export const chipsOf = (role: CreatorRole | null) => ({
  lyrics: isLyricRole(role),
  music: isMusicRole(role),
});

/** The role the chips say, keeping an adapter or an arranger while their
 * side stays alone (spec PDS of 15/12/2026, § 5); both = one line
 * « Paroles et musique »; neither = nothing said yet. */
export function roleOfChips(
  lyrics: boolean,
  music: boolean,
  current: CreatorRole | null,
): CreatorRole | null {
  if (lyrics && music) return "author_composer";
  if (lyrics) return current === "adapter" ? "adapter" : "author";
  if (music) return current === "arranger" ? "arranger" : "composer";
  return null;
}

/** A title is instrumental when nobody of its split wrote words: deduced,
 * never ticked (Sacha, 17/12/2026). */
export const isInstrumental = (roles: Array<CreatorRole | null>) =>
  !roles.some(isLyricRole);

/** The value of a creator's « Éditeur » choice: the house, a publisher of
 * the Réseau (`contact:<id>`), « Sans éditeur », or nothing chosen yet. */
export function publisherChoiceOf(creator: CreatorDraft): string | null {
  if (creator.mode === "house") return HOUSE_KEY;
  if (creator.mode === "none") return "none";
  if (creator.mode === "other" && creator.publisher)
    return `contact:${creator.publisher.contactId}`;
  return null;
}
