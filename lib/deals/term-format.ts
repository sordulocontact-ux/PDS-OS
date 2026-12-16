// A term's value in words (BIZ 3), for the page, the memo, its PDF, the
// contract and the journal. Client-safe.

import {
  formatPoints,
  rightsRest,
  type RightsPublisher,
  type RightsValue,
} from "@/lib/deals/term-rights";
import type { PartiesValue, TermParty } from "@/lib/deals/term-shares";
import { TERM_READS, type TermFormat, type TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { formatShare } from "@/lib/legal/splits/shares";
import { formatAmount } from "@/lib/utils/money";

const fr = { dealTerms, deals };

/** The stored value read back, or null when it does not fit its format
 * (a term whose format changed in the configuration: shown « À définir »).
 * A split written before 02/12/2026 is read with its parties unknown. */
export function parseTermValue(
  format: TermFormat,
  raw: unknown,
): TermValue | null {
  if (raw === null || raw === undefined) return null;
  const parsed = TERM_READS[format].safeParse(raw);
  return parsed.success ? (parsed.data as TermValue) : null;
}

/** A term's label: the configured one, or the one a person gave. */
export function termLabel(term: {
  key: string;
  format: TermFormat;
  value: TermValue | null;
}): string {
  if (term.format === "custom" && term.value)
    return (term.value as TermValue<"custom">).label;
  return fr.deals.terms.labels[term.key] ?? term.key;
}

/** A party's name (PDS Records, the artist, a contact). */
export function partyName(party: TermParty | null): string {
  if (!party) return fr.dealTerms.parties.unknown;
  return party.kind === "pds" ? fr.dealTerms.parties.pds : party.name;
}

/** One line of a split as it is read: who, how much. */
export type ShareLine = {
  key: string;
  name: string;
  share: string;
  // A line written before 02/12/2026: its party unknown.
  named: boolean;
};

/** The lines of a split, for a list (proto `termValue`: one line a party,
 * its share in bold). */
export function shareLines(value: PartiesValue): ShareLine[] {
  return value.shares.map((s, i) => ({
    key: `${i}-${s.party ? partyName(s.party) : ""}`,
    name: s.party ? partyName(s.party) : "",
    share: formatShare(s.units),
    named: s.party !== null,
  }));
}

// « BOBYTO 50 % », « 50 % » for a line whose party is unknown.
const lineText = (line: ShareLine) =>
  line.named ? `${line.name} ${line.share}` : line.share;

/** The artist's publisher by its name (« PDS », « Aucun », a contact). */
export function publisherName(publisher: RightsPublisher): string {
  const t = fr.dealTerms.rights.publishers;
  return publisher.kind === "contact" ? publisher.name : t[publisher.kind];
}

/** « 25 points », a share of the artist's rights; null when not given. */
export const pointsText = (units: number | null) =>
  units === null ? null : fr.dealTerms.rights.points(formatPoints(units));

/** The artist's rights in lines (spec PDS of 15/12/2026): its role and
 * share, its publisher, « Non attribué » for the rest (never anyone's),
 * its status. */
export function rightsLines(value: RightsValue): string[] {
  const t = fr.dealTerms.rights;
  const rest = rightsRest(value);
  return [
    value.creatorUnits === null
      ? t.roles[value.role]
      : t.creatorLine(
          t.roles[value.role],
          pointsText(value.creatorUnits) ?? "",
        ),
    t.publisherLine(
      publisherName(value.publisher),
      pointsText(value.publisherUnits),
    ),
    ...(rest > 0 ? [t.restLine(pointsText(rest) ?? "")] : []),
    t.statusLine(t.statuses[value.status]),
  ];
}

/** A term's value as lines (the memo's PDF: one bullet a line). */
export function termLines(
  format: TermFormat,
  value: TermValue | null,
): string[] {
  if (!value) return [];
  if (format === "parties")
    return shareLines(value as PartiesValue).map(lineText);
  if (format === "rights") return rightsLines(value as RightsValue);
  const text = displayTermValue(format, value) ?? "";
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** A term's value shown on its own (a card, a memo line): its first letter
 * upper-case, as PO reads it lower-case from a call (« licence », Sacha
 * 23/11/2026). A contract keeps formatTermValue, the value may fall mid
 * sentence there. */
export function displayTermValue(
  format: TermFormat,
  value: TermValue | null,
): string | null {
  const text = formatTermValue(format, value);
  return text ? text.charAt(0).toLocaleUpperCase("fr") + text.slice(1) : text;
}

/** « 25 % », « Avance de 2 000 € HT », « Oui · 12 mois »,
 * « PDS Records 50 % · BOBYTO 50 % ». */
export function formatTermValue(
  format: TermFormat,
  value: TermValue | null,
): string | null {
  if (!value) return null;
  const t = fr.deals.terms;
  switch (format) {
    case "text":
      return (value as TermValue<"text">).text;
    case "custom":
      return (value as TermValue<"custom">).text;
    case "percent":
      return formatShare((value as TermValue<"percent">).units);
    case "money": {
      const v = value as TermValue<"money">;
      if (v.mode === "advance" && v.cents === 0) return t.money.none;
      return t.money[v.mode](formatAmount(v.cents));
    }
    case "amount":
      return formatAmount((value as TermValue<"amount">).cents);
    case "yesno": {
      const v = value as TermValue<"yesno">;
      return [v.yes ? t.yes : t.no, v.detail].filter(Boolean).join(" · ");
    }
    case "parties":
      return shareLines(value as PartiesValue)
        .map(lineText)
        .join(" · ");
    case "rights":
      return rightsLines(value as RightsValue).join(" · ");
  }
}
