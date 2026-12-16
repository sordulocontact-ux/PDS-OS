// A split's form, line by line (proto « Parcours d'un deal » v5, fiche
// `term`): the lines as typed, their value, what is wrong said in words.
// Client-safe.

import { partyName } from "@/lib/deals/term-format";
import {
  MIN_SHARES,
  sharesProblem,
  type PartiesValue,
  type SharesProblem,
  type TermParty,
} from "@/lib/deals/term-shares";
import type { TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import {
  FULL,
  exactShare,
  formatShare,
  unitsOf,
} from "@/lib/legal/splits/shares";

const t = dealTerms;

// The master's share; the songwriting split was one too until 15/12/2026.
export type SplitFormat = "parties";

/** A line of the form: its party (null: to choose), the caption under its
 * name, its share as typed. */
export type ShareRow = {
  id: string;
  party: TermParty | null;
  caption: string | null;
  share: string;
};

let next = 0;
const rowId = () => `row-${(next += 1)}`;

const captionOf = (party: TermParty | null): string | null =>
  party?.kind === "pds"
    ? t.parties.pdsRole
    : party?.kind === "artist"
      ? t.parties.artistRole
      : null;

export const rowOf = (
  party: TermParty | null,
  caption: string | null = captionOf(party),
): ShareRow => ({ id: rowId(), party, caption, share: "" });

/** The lines to start from: the value written, else PDS Records and the
 * artist. A master with PDS's line only (written before 02/12/2026, or PO
 * read only it) gets the artist's line, its share to give. */
export function startRows(
  format: SplitFormat,
  value: TermValue | null,
  artist: string,
): ShareRow[] {
  const theArtist: TermParty = { kind: "artist", name: artist };
  const shares = (value as PartiesValue | null)?.shares ?? [];
  if (shares.length === 0) return [rowOf({ kind: "pds" }), rowOf(theArtist)];
  const rows = shares.map((s) => ({
    ...rowOf(s.party),
    share: exactShare(s.units),
  }));
  return rows.length < MIN_SHARES[format] &&
    !rows.some((r) => r.party?.kind === "artist")
    ? [...rows, rowOf(theArtist)]
    : rows;
}

/** The total typed so far, in units (a share not readable counts 0). */
export const rowsTotal = (rows: ShareRow[]) =>
  rows.reduce((sum, r) => sum + (unitsOf(r.share) ?? 0), 0);

export const totalComplete = (rows: ShareRow[]) => rowsTotal(rows) === FULL;

/** The value of the lines, or what is wrong with them. */
export function sharesFromRows(
  format: SplitFormat,
  rows: ShareRow[],
): { value: TermValue } | { problem: SharesProblem } {
  const lines = rows.map((r) => ({
    party: r.party,
    units: unitsOf(r.share),
  }));
  const problem = sharesProblem(lines, MIN_SHARES[format]);
  if (problem) return { problem };
  const shares = rows.map((r) => ({
    party: r.party as TermParty,
    units: unitsOf(r.share) as number,
  }));
  return { value: { shares } as TermValue };
}

/** What is wrong, in words (proto: « La répartition doit faire 100 % : il
 * manque 10 % »). */
export function sharesMessage(problem: SharesProblem): string {
  switch (problem.kind) {
    case "few":
      return t.errors.few(problem.min);
    case "party":
      return t.errors.party;
    case "share":
      return t.errors.share;
    case "twice":
      return t.errors.twice;
    case "missing":
      return t.errors.missing(formatShare(problem.units));
    case "over":
      return t.errors.over(formatShare(problem.units));
  }
}

/** A line's name in the form. */
export const rowName = (row: ShareRow) =>
  row.party ? partyName(row.party) : t.parties.unknown;
