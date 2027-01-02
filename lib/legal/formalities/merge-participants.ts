// A dossier already saved (or generated) takes in what was credited or
// confirmed since: the new roles and people of `known` (read again from the
// credits and the confirmed split), nothing the person removed before their
// last save. A share is never made up: taken from the split when it knows
// the whole category, else left empty. Pure.

import type { Creator, Quality } from "@/lib/legal/formalities/definition";
import { CATEGORY_OF, onBulletin } from "@/lib/legal/formalities/participants";
import { shareOf, unitsOf } from "@/lib/legal/splits/shares";

const namesOf = (c: Creator) =>
  [c.pseudonym, `${c.first_name} ${c.last_name}`]
    .map((n) => n.trim().toLowerCase())
    .filter(Boolean);

// Two Réseau contacts are two people; else the same artist, or the same name
// without an IPI saying otherwise.
const samePerson = (a: Creator, b: Creator) =>
  a.contact_id && b.contact_id
    ? a.contact_id === b.contact_id
    : Boolean(a.artist_id && a.artist_id === b.artist_id) ||
      ((!a.ipi || !b.ipi || a.ipi === b.ipi) &&
        namesOf(a).some((n) => namesOf(b).includes(n)));

const addShares = (a: string | undefined, b: string | undefined) =>
  a && b
    ? shareOf((unitsOf(a) ?? 0) + (unitsOf(b) ?? 0)).replace(/\.?0+$/, "")
    : a || b;

/** One line per person: an author line and a composer line of the same
 * person become one, with both roles and both shares, signed once. */
export function onePerPerson(creators: Creator[]): Creator[] {
  const out: Creator[] = [];
  for (const c of creators) {
    const i = out.findIndex((o) => samePerson(o, c));
    if (i < 0) {
      out.push({ ...c, roles: [...c.roles], shares: { ...c.shares } });
      continue;
    }
    // The identity of the line linked to the Réseau, blanks filled.
    const [main, other] =
      !out[i].contact_id && c.contact_id ? [c, out[i]] : [out[i], c];
    const shares = { ...main.shares };
    for (const role of other.roles) {
      const share = addShares(shares[role], other.shares[role]);
      if (share) shares[role] = share;
    }
    out[i] = {
      ...other,
      ...main,
      last_name: main.last_name || other.last_name,
      first_name: main.first_name || other.first_name,
      pseudonym: main.pseudonym || other.pseudonym,
      ipi: main.ipi || other.ipi,
      signs: main.signs || other.signs,
      performer_only: Boolean(main.performer_only && other.performer_only),
      roles: [...new Set([...main.roles, ...other.roles])],
      shares,
    };
  }
  return out;
}

/** The participants with what is new, or null when nothing is. `isNew`: this
 * role of this person was credited after the last save. */
export function mergeParticipants(
  saved: Creator[],
  known: Creator[],
  isNew: (person: Creator, role: Quality) => boolean,
): Creator[] | null {
  const next = onePerPerson(saved);
  const collapsed = next.length < saved.length;
  const added: Array<{ person: Creator; role: Quality }> = [];
  for (const k of known) {
    const roles = k.roles.filter((r) => isNew(k, r));
    if (roles.length === 0) continue;
    let person = next.find((c) => samePerson(c, k));
    if (!person) {
      person = { ...k, roles: [], shares: {} };
      next.push(person);
    }
    for (const role of roles) {
      if (person.roles.includes(role)) continue;
      person.performer_only = false;
      person.roles.push(role);
      added.push({ person, role });
    }
  }
  if (added.length === 0) return collapsed ? next : null;
  const knownShare = (c: Creator, role: Quality) =>
    known.find((k) => samePerson(c, k))?.shares[role];
  for (const category of new Set(added.map((a) => CATEGORY_OF[a.role]))) {
    const members = next.flatMap((c) =>
      onBulletin(c)
        ? c.roles
            .filter((r) => CATEGORY_OF[r] === category)
            .map((role) => ({ c, role }))
        : [],
    );
    // The split knows the whole category: its shares. Else the new lines
    // wait for theirs.
    if (members.every((m) => knownShare(m.c, m.role)))
      for (const m of members) m.c.shares[m.role] = knownShare(m.c, m.role);
  }
  return next;
}

/** « Interprètes » is read again from the title unless a person corrected
 * it. Before 02/01/2027 a confirmed value was written as typed: the title's
 * artists without their guests is what PDS OS had proposed. */
export const performersToReread = (
  stored: { value: unknown; source: string } | undefined,
  titleArtists: string | undefined,
) =>
  Boolean(stored) &&
  (stored!.source !== "Saisi" || stored!.value === titleArtists);
