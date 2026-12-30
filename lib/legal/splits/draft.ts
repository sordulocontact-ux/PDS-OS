// The split editor's model (recette Juridique V1, JUR-01): who created the
// work, who publishes each creator's share, then the parts typed by a person.
// Publishers are never typed: they follow from each creator's publishing
// (PDS Éditions, another publisher picked in the Réseau, coedition, none);
// a publisher's part follows its creators' until a person types another one
// (publisher-share.ts). Client-safe.

import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import {
  computedPublisherShare,
  publisherShareOf,
} from "@/lib/legal/splits/publisher-share";
import type { SplitLine } from "@/lib/legal/splits/queries";
import {
  FULL,
  exactShare,
  isCreatorRole,
  shareOf,
  totalUnits,
  unitsOf,
  type CreatorRole,
} from "@/lib/legal/splits/shares";

const fr = { legalSplits };

export type PublishingMode = "house" | "other" | "none";

/** What PDS OS knows of a creator's publishing, and from where. */
export type PublishingHint = {
  mode: PublishingMode | null;
  coedition: boolean;
  source: string | null;
};

export type CreatorDraft = {
  key: number;
  name: string;
  role: CreatorRole | null;
  contactId: string | null;
  creditId: string | null;
  share: string;
  mode: PublishingMode | null;
  publisher: { contactId: string; name: string } | null;
  coedition: boolean;
  // « Proposé : … », under the choice.
  source: string | null;
  // « Issu du deal »: taken from the artist's deal (deal-import.ts); kept
  // when its share is changed, lost when another person is picked.
  fromDeal: boolean;
};

export type PublisherDraft = {
  // "house" or "contact:<id>".
  key: string;
  name: string;
  house: boolean;
  contactId: string | null;
  // The creators it represents, by key.
  represents: number[];
};

export type SplitDraft = {
  creators: CreatorDraft[];
  // The part typed (or saved apart from the computed one) for a publisher,
  // by its key; read through publisherShareOf.
  publisherShares: Record<string, string>;
  // The publishers (by key) whose line came from a deal.
  publishersFromDeal: string[];
  note: string;
};

export const HOUSE_KEY = "house";

/** Who wrote the words / who made the music, from a creator's role: a
 * person who did both is one line (author and composer), in both lists. */
export const isLyricRole = (role: CreatorRole | null) =>
  role === "author" || role === "author_composer" || role === "adapter";
export const isMusicRole = (role: CreatorRole | null) =>
  role === "composer" || role === "arranger" || role === "author_composer";

/** The role of a person who did both, or the single one that remains. */
export function mergeRoles(
  a: CreatorRole | null,
  b: CreatorRole | null,
): CreatorRole | null {
  const lyric = isLyricRole(a) || isLyricRole(b);
  const music = isMusicRole(a) || isMusicRole(b);
  if (lyric && music) return "author_composer";
  if (lyric) return a === "author" || b === "author" ? "author" : "adapter";
  return a === "arranger" || b === "arranger" ? "arranger" : (a ?? b);
}

/** Two lists' lines of one person become one line, unless one adapted the
 * words: there is no « adaptateur-compositeur » role, they stay two lines. */
export const canMergeRoles = (a: CreatorRole | null, b: CreatorRole | null) =>
  !((a === "adapter" && isMusicRole(b)) || (b === "adapter" && isMusicRole(a)));

/** The publishers that follow from each creator's publishing: the house
 * first, then each publisher of the Réseau once. */
export function publishersOf(creators: CreatorDraft[]): PublisherDraft[] {
  const house: PublisherDraft = {
    key: HOUSE_KEY,
    name: fr.legalSplits.editor.house,
    house: true,
    contactId: null,
    represents: [],
  };
  const others = new Map<string, PublisherDraft>();
  for (const c of creators) {
    if (c.mode === "house" || (c.mode === "other" && c.coedition))
      house.represents.push(c.key);
    if (c.mode === "other" && c.publisher) {
      const key = `contact:${c.publisher.contactId}`;
      const known = others.get(key) ?? {
        key,
        name: c.publisher.name,
        house: false,
        contactId: c.publisher.contactId,
        represents: [],
      };
      known.represents.push(c.key);
      others.set(key, known);
    }
  }
  return [...(house.represents.length ? [house] : []), ...others.values()];
}

/** The draft a version starts from: its creators, and who publishes each
 * one's share, read from its publishers; else what PDS OS knows. */
export function draftOf(
  lines: SplitLine[],
  hintOf: (line: SplitLine) => PublishingHint | null,
): SplitDraft {
  const creators = lines.filter((l) => l.role !== "publisher");
  const publishers = lines.filter(
    (l) => l.role === "publisher" && (l.house || l.represents),
  );
  const positionOf = new Map(lines.map((l, i) => [l, i + 1]));
  const by = (line: SplitLine) =>
    publishers.filter((p) => p.represents?.includes(positionOf.get(line)!));
  const publisherShares: Record<string, string> = {};
  const publishersFromDeal: string[] = [];
  // A version written says who has no publisher; a proposal (a deal's
  // publisher only, deal-import.ts) leaves the others to what PDS OS knows.
  const decided = publishers.length > 0 && lines.some((l) => l.id !== null);
  const draft: SplitDraft = {
    note: "",
    publisherShares,
    publishersFromDeal,
    creators: creators.map((line, key) => {
      const theirs = by(line);
      const other = theirs.find((p) => !p.house && p.contactId);
      const inHouse = theirs.some((p) => p.house);
      const hint = decided || theirs.length > 0 ? null : hintOf(line);
      const mode: PublishingMode | null = other
        ? "other"
        : inHouse
          ? "house"
          : decided
            ? "none"
            : (hint?.mode ?? null);
      return {
        key,
        name: line.name,
        role: isCreatorRole(line.role) ? line.role : null,
        contactId: line.contactId,
        creditId: line.creditId,
        share: line.units > 0 ? exactShare(line.units) : "",
        mode,
        publisher: other
          ? { contactId: other.contactId!, name: other.name }
          : null,
        coedition: other ? inHouse : (hint?.coedition ?? false),
        source: hint?.source ?? null,
        fromDeal: line.origin === "deal",
      };
    }),
  };
  const represented = publishersOf(draft.creators);
  for (const p of publishers) {
    const key = p.house ? HOUSE_KEY : `contact:${p.contactId}`;
    const fromDeal = p.origin === "deal";
    if (fromDeal) publishersFromDeal.push(key);
    if (p.units <= 0) continue;
    // A saved part equal to the computed one keeps following the creators;
    // another one was typed. A deal's was negotiated: always kept.
    const represents = represented.find((r) => r.key === key)?.represents;
    const computed = computedPublisherShare(draft.creators, represents ?? []);
    if (fromDeal || unitsOf(computed) !== p.units)
      publisherShares[key] = exactShare(p.units);
  }
  return draft;
}

export type DraftErrors = {
  creators: Record<
    number,
    {
      person?: string;
      role?: string;
      mode?: string;
      publisher?: string;
      share?: string;
    }
  >;
  publishers: Record<string, string>;
  // Nobody made the music. Nobody on the words is no miss: the title is
  // instrumental, deduced (holders.ts isInstrumental, Sacha 17/12/2026).
  music: string | null;
  total: string | null;
  note: string | null;
  count: number;
};

/** On « Enregistrer en brouillon » or « Envoyer pour confirmation » only:
 * each miss on its field, and the total — over 100 % refused for both,
 * under 100 % for sending only (`sending`). */
export function draftErrors(
  draft: SplitDraft,
  withNote: boolean,
  sending = false,
): DraftErrors {
  const t = fr.legalSplits.editor;
  const out: DraftErrors = {
    creators: {},
    publishers: {},
    music: null,
    total: null,
    note: null,
    count: 0,
  };
  if (!draft.creators.some((c) => isMusicRole(c.role))) {
    out.music = t.musicMissing;
    out.count += 1;
  }
  const publishers = publishersOf(draft.creators);
  let shareMissing = false;
  for (const c of draft.creators) {
    const e: DraftErrors["creators"][number] = {};
    if (!c.name.trim()) e.person = t.personMissing;
    if (!c.role) e.role = t.roleMissing;
    if (!c.mode) e.mode = t.modeMissing;
    if (c.mode === "other" && !c.publisher) e.publisher = t.publisherMissing;
    if (unitsOf(c.share) === null) {
      e.share = t.shareMissing(c.name || t.thisCreator, false);
      shareMissing = true;
    }
    const n = Object.keys(e).length;
    if (n) out.creators[c.key] = e;
    out.count += n;
  }
  for (const p of publishers)
    if (unitsOf(publisherShareOf(draft, p)) === null) {
      out.publishers[p.key] = t.shareMissing(p.name, true);
      shareMissing = true;
      out.count += 1;
    }
  // Under 100 %, a draft is saved with what is left to give (spec PDS of
  // 15/12/2026, § 5); above, refused with the points too many.
  const total = totalOf(draft);
  if (!shareMissing && total > FULL) {
    out.total = t.totalOver(pointsOf(total - FULL));
    out.count += 1;
  }
  // Sent at exactly 100 % (spec PDS, § 5).
  if (!shareMissing && sending && total < FULL) {
    out.total = fr.legalSplits.send.under(pointsOf(FULL - total));
    out.count += 1;
  }
  if (withNote && !draft.note.trim()) {
    out.note = t.noteMissing;
    out.count += 1;
  }
  return out;
}

/** « 12,5 points », exact: what is left to give, or too many. */
export const pointsOf = (units: number) =>
  fr.legalSplits.editor.points(exactShare(units), units >= 20_000);

export function totalOf(draft: SplitDraft): number {
  const publishers = publishersOf(draft.creators);
  return totalUnits([
    ...draft.creators.map((c) => unitsOf(c.share)),
    ...publishers.map((p) => unitsOf(publisherShareOf(draft, p))),
  ]);
}

/** The lines saved: the creators first, then each publisher with the
 * positions of the creators it represents. */
export function entriesOf(draft: SplitDraft) {
  const position = new Map(draft.creators.map((c, i) => [c.key, i + 1]));
  return [
    ...draft.creators.map((c) => ({
      name: c.name,
      role: c.role!,
      share: shareOf(unitsOf(c.share)!),
      contactId: c.contactId,
      creditId: c.creditId,
      represents: null,
      house: false,
      origin: c.fromDeal ? ("deal" as const) : null,
    })),
    ...publishersOf(draft.creators).map((p) => ({
      name: p.name,
      role: "publisher" as const,
      share: shareOf(unitsOf(publisherShareOf(draft, p))!),
      contactId: p.contactId,
      creditId: null,
      represents: p.represents.map((k) => position.get(k)!),
      house: p.house,
      origin: draft.publishersFromDeal.includes(p.key)
        ? ("deal" as const)
        : null,
    })),
  ];
}

/** What a line is, said in full: « Éditeur · représente Mona Lys et Sami
 * Kader » for a publisher, else its role. */
export function roleOfLine(
  line: Pick<SplitLine, "role" | "represents">,
  lines: Array<Pick<SplitLine, "name">>,
): string {
  if (line.role === "publisher" && line.represents?.length)
    return fr.legalSplits.editor.represents(
      line.represents.map((p) => lines[p - 1]?.name ?? ""),
    );
  return fr.legalSplits.roles[line.role];
}
