// What PO read in a deal's call, made a term's value by code (BIZ 6): the
// passage found in the transcript, every figure taken from it, each party
// of a split named for sure. Nothing here is the model's own: a value the
// code cannot verify is not proposed.

import type { DealCallProposalsOutput } from "@/lib/ai/schemas/deal-call-proposals";
import { locateQuote } from "@/lib/ai/provenance";
import type { Transcript } from "@/lib/ai/schemas/transcript";
import { parseSaidEuros } from "@/lib/assistant/verbatim";
import { figuresFrom, quoteInText, saidFigures } from "@/lib/deals/term-said";
import { partyKey, type TermParty } from "@/lib/deals/term-shares";
import {
  TERM_READS,
  TERM_VALUES,
  type TermDefinition,
  type TermValue,
} from "@/lib/deals/terms";
import { SPLIT_ROLES, unitsOf } from "@/lib/legal/splits/shares";
import { normalizeSearch } from "@/lib/utils/search";

type Said = DealCallProposalsOutput["terms"][number];

const MAX_QUOTE = 1000;

export const fold = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** A quote of at least three words, found in the transcript: verbatim
 * (punctuation, case and accents aside), else every word in order, a
 * figure in words or digits, a filler word or two left out
 * (lib/deals/term-said.ts). Never a word the transcript does not have. */
export function verified(quote: string, transcript: Transcript): string | null {
  const q = quote.trim();
  if (q.split(/\s+/).length < 3 || q.length > MAX_QUOTE) return null;
  if (locateQuote(q, transcript).status !== "missing") return q;
  return quoteInText(q, transcript.text) ? q : null;
}

/** Who a split's line names: PDS, the deal's artist, or a contact of the
 * Réseau known by that exact name; null when nobody is sure. */
export type Parties = {
  artist: string;
  contacts: Map<string, { id: string; name: string }>;
};
function partyOf(said: string, parties: Parties): TermParty | null {
  const key = normalizeSearch(said);
  if (!key) return null;
  if (key === "pds" || key.startsWith("pdsrecords")) return { kind: "pds" };
  if (key === "artist" || key === normalizeSearch(parties.artist))
    return { kind: "artist", name: parties.artist };
  const contact = parties.contacts.get(key);
  return contact
    ? { kind: "contact", contactId: contact.id, name: contact.name }
    : null;
}

/** « 50-50 », « moitié-moitié » said of the master, with no party named:
 * PDS and the deal's artist, half each (the deal is between them). Any
 * other pair of figures (« 60-40 ») does not say who has which: no line. */
function halves(said: Said, quote: string): Said["parts"] {
  const figures = saidFigures(said.value);
  return figures.length === 2 &&
    figures.every((n) => n === "50") &&
    figuresFrom(said.value, quote)
    ? [
        { party: "pds", role: "", percent: "50" },
        { party: "artist", role: "", percent: "50" },
      ]
    : [];
}

/** A split as said, each line a party named for sure and its share taken
 * from the quote; a line that is not sure (its party, its share, its role)
 * is left out, never guessed. Never completed: the share not said stays to
 * give by a person (the card shows the total). */
function sharesOf(
  format: "parties" | "split",
  said: Said,
  quote: string,
  parties: Parties,
) {
  const parts =
    said.parts.length === 0 && format === "parties"
      ? halves(said, quote)
      : said.parts;
  const seen = new Set<string>();
  const lines = parts.flatMap((part) => {
    const [figure] = saidFigures(part.percent);
    const units = figure ? unitsOf(figure) : null;
    const party = partyOf(part.party, parties);
    const role = SPLIT_ROLES.find((r) => r === part.role.trim()) ?? null;
    if (units === null || !party || !figuresFrom(part.percent, quote))
      return [];
    if ((format === "split" && !role) || seen.has(partyKey(party))) return [];
    seen.add(partyKey(party));
    return [{ party, units, ...(format === "split" ? { role } : {}) }];
  });
  return lines.length > 0 ? { shares: lines } : null;
}

/** The value said, in its term's shape, every figure taken from the quote.
 * A split may be partial (only PDS's share said): a person completes it. */
export function valueOf(
  term: TermDefinition,
  said: Said,
  quote: string,
  parties: Parties,
): TermValue | null {
  const value = said.value.trim();
  const split = term.format === "parties" || term.format === "split";
  if (!split && (!value || !figuresFrom(value, quote))) return null;
  const parsed = (() => {
    switch (term.format) {
      case "text":
        return { text: value };
      case "custom":
        return null;
      case "percent": {
        const [n] = saidFigures(value);
        const units = n ? unitsOf(n) : null;
        return units === null ? null : { units };
      }
      case "money": {
        const cents = parseSaidEuros(value);
        const mode = said.mode.trim();
        return cents === null
          ? null
          : { mode: mode === "fee" ? "fee" : "advance", cents };
      }
      case "amount": {
        const cents = parseSaidEuros(value);
        return cents === null ? null : { cents };
      }
      case "yesno": {
        const yes = said.yes.trim();
        return yes === "yes" || yes === "no"
          ? { yes: yes === "yes", detail: value === yes ? null : value }
          : null;
      }
      case "parties":
      case "split":
        return sharesOf(term.format, said, quote, parties);
    }
  })();
  const checked = (split ? TERM_READS : TERM_VALUES)[term.format].safeParse(
    parsed,
  );
  return checked.success ? (checked.data as TermValue) : null;
}
