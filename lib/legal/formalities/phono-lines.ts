// The Phono share of each line of the SACEM bulletin, typed as the bulletin
// prints it (proto « Le bulletin SACEM », Sacha 02/01/2027): one number per
// person and role, 100 % in all, instead of the parts between categories and
// then the shares inside each. What is stored stays the same (each
// category's part, `phono_split.custom`, and the shares within it): both are
// derived from the lines, exactly. Pure, client-safe.

import type {
  Creator,
  PhonoSplit,
  Publisher,
  Quality,
} from "@/lib/legal/formalities/definition";
import {
  CATEGORIES,
  bulletinShares,
  categoryParts,
  categoryTotal,
  equalShares,
  membersOf,
  type Member,
  type ShareCategory,
} from "@/lib/legal/formalities/participants";
import { allocate } from "@/lib/legal/formalities/sharing-rule";
import { FULL, shareOf, totalUnits } from "@/lib/legal/splits/shares";

export type Shared = {
  creators: Creator[];
  publishers: Publisher[];
  split: PhonoSplit;
};

/** A line of the bulletin: a participant in a role, or a publisher. */
export type LineRef =
  { creator: number; role: Quality } | { publisher: number };

const text = (units: number) => shareOf(units).replace(/\.?0+$/, "");

const isLine = (m: Member, ref: LineRef) =>
  "publisher" in ref
    ? m.publisher === ref.publisher
    : m.creator === ref.creator && m.role === ref.role;

/** The Phono units of a line. */
export function lineUnits(s: Shared, ref: LineRef): number {
  const all = bulletinShares(s.creators, s.publishers, s.split);
  return "publisher" in ref
    ? (all.publishers[ref.publisher] ?? 0)
    : (all.creators[ref.creator]?.find((l) => l.quality === ref.role)?.phono ??
        0);
}

export const linesTotal = (s: Shared): number =>
  bulletinShares(s.creators, s.publishers, s.split).total;

// The shares of a category's members, written on them.
function withShares(s: Shared, list: Member[], values: string[]): Shared {
  const creators = s.creators.map((c) => ({ ...c, shares: { ...c.shares } }));
  const publishers = s.publishers.map((p) => ({ ...p }));
  list.forEach((m, k) => {
    if (m.publisher !== undefined) publishers[m.publisher].share = values[k];
    else creators[m.creator!].shares[m.role!] = values[k];
  });
  return { ...s, creators, publishers };
}

/** One line given `units`, every other line kept as it reads. The parts
 * between categories become what the lines make; back on the usual ones,
 * they are no longer a contract's. */
export function withLine(s: Shared, ref: LineRef, units: number): Shared {
  const members = membersOf(s.creators, s.publishers);
  const usual = categoryParts(members, null);
  const parts: Record<ShareCategory, number> = {
    author: 0,
    composer: 0,
    publisher: 0,
  };
  let next = s;
  for (const category of CATEGORIES) {
    const list = members[category];
    if (list.length === 0) continue;
    const lines = list.map((m) =>
      isLine(m, ref)
        ? units
        : lineUnits(
            s,
            m.publisher !== undefined
              ? { publisher: m.publisher }
              : { creator: m.creator!, role: m.role! },
          ),
    );
    parts[category] = totalUnits(lines);
    next = withShares(
      next,
      list,
      parts[category] > 0
        ? allocate(FULL, lines).map(text)
        : equalShares(list.length),
    );
  }
  return {
    ...next,
    split: {
      ...s.split,
      custom: CATEGORIES.every((c) => parts[c] === usual[c])
        ? null
        : {
            author: text(parts.author),
            composer: text(parts.composer),
            publisher: text(parts.publisher),
          },
    },
  };
}

/** The usual parts between categories again, each category still shared as
 * it was (equally when its shares made nothing of it). */
export function usualLines(s: Shared): Shared {
  const members = membersOf(s.creators, s.publishers);
  let next: Shared = { ...s, split: { ...s.split, custom: null } };
  for (const category of CATEGORIES) {
    const list = members[category];
    const total = categoryTotal(list);
    if (list.length === 0 || total === FULL) continue;
    next = withShares(
      next,
      list,
      total > 0
        ? allocate(
            FULL,
            list.map((m) => categoryTotal([m])),
          ).map(text)
        : equalShares(list.length),
    );
  }
  return next;
}

/** Whether the lines follow the usual parts, every category whole. */
export function isUsual(s: Shared): boolean {
  const members = membersOf(s.creators, s.publishers);
  return (
    !s.split.custom &&
    CATEGORIES.every(
      (c) => members[c].length === 0 || categoryTotal(members[c]) === FULL,
    )
  );
}

/** Everyone equal inside their category, the parts between them kept. */
export function equalLines(s: Shared): Shared {
  const members = membersOf(s.creators, s.publishers);
  return CATEGORIES.reduce(
    (next, c) =>
      members[c].length > 1
        ? withShares(next, members[c], equalShares(members[c].length))
        : next,
    s,
  );
}

/** Whether « Parts égales » would change something. */
export function canEqualize(s: Shared): boolean {
  const before = bulletinShares(s.creators, s.publishers, s.split);
  const next = equalLines(s);
  const after = bulletinShares(next.creators, next.publishers, next.split);
  return JSON.stringify(before) !== JSON.stringify(after);
}

/** Who joins or leaves a whole category makes the parts usual again: a
 * contract's parts named the categories held then. */
export function withPeople(
  s: Shared,
  people: Pick<Shared, "creators" | "publishers">,
): Shared {
  const held = (x: Pick<Shared, "creators" | "publishers">) => {
    const members = membersOf(x.creators, x.publishers);
    return CATEGORIES.filter((c) => members[c].length > 0).join();
  };
  return {
    ...people,
    split:
      s.split.custom && held(s) !== held(people)
        ? { ...s.split, custom: null }
        : s.split,
  };
}
