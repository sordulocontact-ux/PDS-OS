// The negotiation objective of a deal (lot 1 of Ibé's deal journey, réunion
// du 30/11/2026; migration 20261201130101): what the business manager is to
// obtain, written before the call, validated by the direction. Client-safe:
// the shapes, the reading of the form and the checks the database makes
// again (submit_deal_objective). Shares in ten-thousandths of a percent, as
// the deal's terms; the artist's rest is computed here, never stored.

import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { FULL, formatShare, unitsOf } from "@/lib/legal/splits/shares";
import { formatAmount, parseAmount } from "@/lib/utils/money";

const t = dealObjective.read;

/** Where the objective's gestures say their result (its own banner, apart
 * from the deal's other gestures: ResultBanner `at`). */
export const OBJECTIVE_RESULT_AT = "deal-objective";

export const OBJECTIVE_STATUSES = [
  "pending",
  "validated",
  "changes_requested",
  "replaced",
] as const;
export type ObjectiveStatus = (typeof OBJECTIVE_STATUSES)[number];

export const isObjectiveStatus = (value: unknown): value is ObjectiveStatus =>
  typeof value === "string" &&
  (OBJECTIVE_STATUSES as readonly string[]).includes(value);

/** A share as a range: at least, at most (ten-thousandths of a percent). */
export type ShareRange = { min: number; max: number };

/** Another party of the objective: a contact of the Réseau. */
export type ObjectiveParty = ShareRange & {
  contactId: string;
  name: string;
  // Its roles in the Réseau (« Beatmaker, Management »), if any.
  role: string | null;
};

/** One version of a deal's objective, as the page reads it. */
export type DealObjective = {
  id: string;
  number: number;
  status: ObjectiveStatus;
  pds: ShareRange;
  parties: ObjectiveParty[];
  // At most, excl. tax, in cents; null: no advance.
  advanceMaxCents: number | null;
  credits: string | null;
  why: string | null;
  writtenBy: { id: string; name: string } | null;
  decidedBy: string | null;
  changesReason: string | null;
};

/** What the deal's page shows of its objective, for the reader. */
export type ObjectiveStep = {
  // The version the reader sees as the objective: the latest one for its
  // writers and the direction, the latest validated one for the negotiator.
  current: DealObjective | null;
  // « Maintenant » asks the reader to write it (none yet, or sent back).
  asks: boolean;
  // The direction decides the latest version.
  decides: boolean;
  // Its writer waits for the direction.
  waits: boolean;
  // « Modifier » on the section (its writers, before the accord).
  canEdit: boolean;
  // The reader is the direction: what it writes is validated at once.
  director: boolean;
  // Prefilled in a first version (« Nadia en featuring »).
  defaultCredits: string;
  // The deal's artist, who keeps the rest.
  artist: string;
};

/** A share typed in the form (« 50 », « 33,5 », « 0 »), or null. */
export function shareUnits(text: string): number | null {
  const clean = text.trim().replace(/\s*%$/, "");
  if (/^0+(?:[.,]0+)?$/.test(clean)) return 0;
  return unitsOf(clean);
}

/** The artist keeps the rest: from 100 − Σmax to 100 − Σmin; null when the
 * minimums already pass 100 %. */
export function restOf(ranges: ShareRange[]): ShareRange | null {
  const min = ranges.reduce((sum, r) => sum + r.min, 0);
  const max = ranges.reduce((sum, r) => sum + r.max, 0);
  if (min > FULL) return null;
  return { min: Math.max(0, FULL - max), max: FULL - min };
}

/** A range as typed in the form (strings), one row of it. */
export type RangeInput = { min: string; max: string };
export type PartyInput = RangeInput & {
  contactId: string;
  name: string;
  role: string | null;
};

export type ObjectiveInput = {
  pds: RangeInput;
  parties: PartyInput[];
  advance: "none" | "max";
  advanceMax: string;
  credits: string;
  why: string;
};

/** What the form refuses, field by field: the PDS row, each party's row, the
 * whole split, the advance. */
export type ObjectiveErrors = {
  pds?: "range";
  parties?: Record<number, "range" | "twice">;
  split?: "over";
  advance?: "amount";
};

/** The objective sent to submit_deal_objective. */
export type ObjectivePayload = {
  pds_min: number;
  pds_max: number;
  parties: { contact_id: string; min: number; max: number }[];
  advance_max_cents: number | null;
  credits: string;
  why: string;
};

function rangeOf(input: RangeInput): ShareRange | null {
  const min = shareUnits(input.min);
  const max = shareUnits(input.max);
  return min === null || max === null || min > max ? null : { min, max };
}

/** The ranges of a form, when each is filled and readable (for the total
 * and the artist's rest while typing); null otherwise. */
export function rangesOf(input: ObjectiveInput): ShareRange[] | null {
  const all = [input.pds, ...input.parties].map(rangeOf);
  return all.every((r): r is ShareRange => r !== null) ? all : null;
}

/** The form checked as the database will (each range filled, 0 ≤ min ≤ max
 * ≤ 100 %, a party once, the minimums within 100 %, an advance at most is
 * an amount): the payload, or the errors. */
export function checkObjective(
  input: ObjectiveInput,
): { payload: ObjectivePayload } | { errors: ObjectiveErrors } {
  const errors: ObjectiveErrors = {};
  const pds = rangeOf(input.pds);
  if (!pds) errors.pds = "range";
  const parties: Record<number, "range" | "twice"> = {};
  const seen = new Set<string>();
  const ranges = input.parties.map((p, i) => {
    const range = rangeOf(p);
    if (!range) parties[i] = "range";
    else if (seen.has(p.contactId)) parties[i] = "twice";
    seen.add(p.contactId);
    return range;
  });
  if (Object.keys(parties).length > 0) errors.parties = parties;
  const all = [pds, ...ranges];
  if (all.every((r): r is ShareRange => r !== null) && restOf(all) === null)
    errors.split = "over";
  const advance =
    input.advance === "max" ? parseAmount(input.advanceMax) : null;
  if (input.advance === "max" && advance === null) errors.advance = "amount";
  if (Object.keys(errors).length > 0 || !pds) return { errors };
  return {
    payload: {
      pds_min: pds.min,
      pds_max: pds.max,
      parties: input.parties.map((p, i) => ({
        contact_id: p.contactId,
        min: (ranges[i] as ShareRange).min,
        max: (ranges[i] as ShareRange).max,
      })),
      advance_max_cents: advance,
      credits: input.credits.trim(),
      why: input.why.trim(),
    },
  };
}

/** How many fields the form refuses (the count above the button). */
export function objectiveErrorCount(errors: ObjectiveErrors): number {
  return (
    (errors.pds ? 1 : 0) +
    Object.keys(errors.parties ?? {}).length +
    (errors.split ? 1 : 0) +
    (errors.advance ? 1 : 0)
  );
}

const shown = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

/** « 33,33 », a share without its sign (a span says it once). */
export const shareNumber = (units: number) => shown.format(units / 10_000);

/** « entre 50 % et 70 % », a party's range read. */
export const rangeText = (r: ShareRange) =>
  t.between(formatShare(r.min), formatShare(r.max));

/** « 30 à 50 % », the artist's rest; null: the minimums pass 100 %. */
export const restText = (r: ShareRange | null) =>
  r ? t.span(shareNumber(r.min), shareNumber(r.max)) : null;

/** « Pas d'avance », « 1 500 € HT au plus ». */
export const advanceText = (cents: number | null) =>
  cents === null ? t.noAdvance : t.advanceMax(formatAmount(cents));
