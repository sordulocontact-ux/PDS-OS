// The terms negotiated in a deal (BIZ 3): THE one place that lists them, by
// kind of deal, with the shape of each value. Ibé's Excel will adjust them:
// add, remove or reorder a term here, nothing else (the database checks only
// the key's form, 20261111231101_deal_terms.sql). Labels are in
// lib/i18n/fr/deals.ts under `terms`. Beside them, the terms a person adds
// (« Compte YouTube », Ibé 30/11/2026): a key `custom_…`, the label in the
// value. Client-safe.

import { z } from "zod";

import { rightsRead, rightsValue } from "@/lib/deals/term-rights";
import { partiesRead, partiesValue } from "@/lib/deals/term-shares";
import type { DealKind } from "@/lib/deals/types";

/** How a term's value is typed and stored. */
export type TermFormat =
  // Free words (« feat. dans le titre », « Monde hors Japon »).
  | "text"
  // A share, in ten-thousandths of a percent like the Juridique's splits.
  | "percent"
  // An advance or a fee, in cents.
  | "money"
  // An amount alone, in cents (a minimum guarantee, a brand's fee).
  | "amount"
  // Yes or no, with a detail (exclusivity: on what, how long).
  | "yesno"
  // A split between named parties, exactly 100 % (lib/deals/term-shares.ts).
  | "parties"
  // The artist's author rights and publishing (lib/deals/term-rights.ts):
  // its role, its PHONO points out of 100, its publisher, its status; the
  // rest « Non attribué » (spec PDS of 15/12/2026). Was « split », the
  // work's whole split, until then.
  | "rights"
  // A term a person added: its label and what is agreed, in words.
  | "custom";

export type TermDefinition = { key: string; format: TermFormat };

/** The terms of each kind of deal, in their order on the page. Label and
 * brand: the blocks of Ibé's ticket PDSBIZ (« Dossier Label / partenariat »,
 * « Dossier Influence »), 18/11/2026. */
export const DEAL_TERMS: Record<DealKind, readonly TermDefinition[]> = {
  music: [
    { key: "songwriting_split", format: "rights" },
    { key: "master_split", format: "parties" },
    { key: "royalties", format: "percent" },
    { key: "advance", format: "money" },
    { key: "credits", format: "text" },
    { key: "territories", format: "text" },
    { key: "duration", format: "text" },
    { key: "exclusivity", format: "yesno" },
    { key: "promo", format: "text" },
  ],
  label: [
    // Licence, distribution, catalogue, coproduction, partenariat…
    { key: "deal_nature", format: "text" },
    { key: "scope", format: "text" },
    { key: "minimum_guarantee", format: "amount" },
    { key: "royalties", format: "percent" },
    { key: "duration", format: "text" },
    { key: "territories", format: "text" },
    { key: "options", format: "text" },
    // Delivery, marketing, financing, approval and release.
    { key: "commitments", format: "text" },
    // Conditions précédentes, termination, renewal.
    { key: "conditions", format: "text" },
  ],
  brand_partnership: [
    // The campaign and its objective.
    { key: "campaign", format: "text" },
    // By channel, how many contents.
    { key: "deliverables", format: "text" },
    // Calendar and the brand's content approval.
    { key: "schedule", format: "text" },
    { key: "fee", format: "amount" },
    // Usage rights, their duration and territories.
    { key: "usage_rights", format: "text" },
    { key: "paid_media", format: "yesno" },
    { key: "exclusivity", format: "yesno" },
    // Cancellation, reporting, the brand's obligations.
    { key: "obligations", format: "text" },
  ],
};

// A term added by a person: « custom_ » and a short id (the database takes
// `^[a-z][a-z0-9_]{0,39}$`).
const CUSTOM_KEY = /^custom_[a-z0-9]{6,24}$/;
export const isCustomTermKey = (key: string) => CUSTOM_KEY.test(key);

/** A new key for a term a person adds: the instant first (eight base-36
 * digits until 2059), so the keys sort in the order the terms were added,
 * then four random ones. */
export const newCustomTermKey = () =>
  `custom_${Date.now().toString(36).padStart(8, "0")}${crypto
    .randomUUID()
    .replace(/-/g, "")
    .slice(0, 4)}`;

/** A configured term of the deal's kind, or a term a person added. */
export function termOf(kind: DealKind, key: string): TermDefinition | null {
  const configured = DEAL_TERMS[kind].find((term) => term.key === key);
  if (configured) return configured;
  return isCustomTermKey(key) ? { key, format: "custom" } : null;
}

/** Where a term stands, as the database keeps it. Since 15/12/2026 only
 * « written » or « to define » matter (Sacha: what confirms an agreement is
 * the counterpart's answer to the deal memo): a written term is stored
 * WRITTEN_STATE; the other values are those written before. */
export const TERM_STATES = [
  "pds_proposal",
  "counter_proposal",
  "confirmed",
  "to_define",
] as const;
export type TermState = (typeof TERM_STATES)[number];
export const WRITTEN_STATE = "pds_proposal" satisfies TermState;

/** A term with a value: anything but « to define ». */
export const isWritten = (term: { state: TermState }) =>
  term.state !== "to_define";

// 100 % in units (ten-thousandths of a percent).
const FULL = 1_000_000;
const units = z.number().int().positive().max(FULL);
const words = z.string().trim().min(1).max(1000);

/** The value of each format as it is written: the database keeps what
 * passes here (set_deal_term checks only its size). */
export const TERM_VALUES = {
  text: z.object({ text: words }),
  percent: z.object({ units }),
  money: z.object({
    mode: z.enum(["advance", "fee"]),
    cents: z.number().int().nonnegative().max(100_000_000_000),
  }),
  amount: z.object({
    cents: z.number().int().nonnegative().max(100_000_000_000),
  }),
  yesno: z.object({
    yes: z.boolean(),
    detail: z.string().trim().max(1000).nullable(),
  }),
  parties: partiesValue,
  rights: rightsValue,
  custom: z.object({ label: z.string().trim().min(1).max(80), text: words }),
} as const satisfies Record<TermFormat, z.ZodType>;

/** The value of each format as it is read back: as written, or a split
 * written before 02/12/2026 or read by PO with some parties unknown
 * (lib/deals/term-shares.ts), the artist's rights read by PO in part or
 * written as a whole split before 15/12/2026 (lib/deals/term-rights.ts). */
export const TERM_READS = {
  ...TERM_VALUES,
  parties: partiesRead,
  rights: rightsRead,
} as const satisfies Record<TermFormat, z.ZodType>;

export type TermValue<F extends TermFormat = TermFormat> = z.output<
  (typeof TERM_READS)[F]
>;

/** A term of a deal as the page reads it; never written: `value` null and
 * « to_define ». `state` is never shown (15/12/2026): written or not. */
export type DealTerm = {
  key: string;
  format: TermFormat;
  value: TermValue | null;
  state: TermState;
  changedBy: string | null;
  changedAt: string | null;
};
