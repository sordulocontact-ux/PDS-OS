// A term's value in words (BIZ 3), for the page, the memo, its PDF, the
// contract and the journal. Client-safe.

import type {
  PartiesValue,
  SplitValue,
  TermParty,
  TermShare,
} from "@/lib/deals/term-shares";
import { TERM_READS, type TermFormat, type TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { formatShare, type SplitRole } from "@/lib/legal/splits/shares";
import { formatAmount } from "@/lib/utils/money";

const fr = { dealTerms, deals, legalSplits };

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

/** One line of a split as it is read: who, in what role, how much. */
export type ShareLine = {
  key: string;
  name: string;
  // Its role in a songwriting split (« Paroles et musique »).
  role: string | null;
  share: string;
  // A line written before 02/12/2026: its party unknown.
  named: boolean;
};

/** The lines of a split, for a list (proto `termValue`: one line a party,
 * its share in bold). */
export function shareLines(value: PartiesValue | SplitValue): ShareLine[] {
  return value.shares.map((s, i) => {
    const role: SplitRole | undefined = (s as TermShare).role;
    return {
      key: `${i}-${s.party ? partyName(s.party) : ""}`,
      name: s.party ? partyName(s.party) : "",
      role: role ? fr.legalSplits.roles[role] : null,
      share: formatShare(s.units),
      named: s.party !== null,
    };
  });
}

// « BOBYTO 50 % », « BOBYTO (Paroles et musique) 50 % », « Paroles 25 % »
// for a line whose party is unknown.
const lineText = (line: ShareLine) => {
  const who = line.named
    ? line.role
      ? `${line.name} (${line.role})`
      : line.name
    : line.role;
  return who ? `${who} ${line.share}` : line.share;
};

/** A term's value as lines (the memo's PDF: one bullet a line). */
export function termLines(
  format: TermFormat,
  value: TermValue | null,
): string[] {
  if (!value) return [];
  if (format === "parties" || format === "split")
    return shareLines(value as PartiesValue | SplitValue).map(lineText);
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
      return t.money[v.mode](formatAmount(v.cents));
    }
    case "amount":
      return formatAmount((value as TermValue<"amount">).cents);
    case "yesno": {
      const v = value as TermValue<"yesno">;
      return [v.yes ? t.yes : t.no, v.detail].filter(Boolean).join(" · ");
    }
    case "parties":
    case "split":
      return shareLines(value as PartiesValue | SplitValue)
        .map(lineText)
        .join(" · ");
  }
}
