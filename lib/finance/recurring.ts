// Recurring charges of Finance (Ibé, 17/11/2026: « des charges répétitives…
// qui apparaissent dans le planning »): a model whose due days become real
// spends, created by the database on their day
// (20261130100101_finance_recurring_charges.sql). The days still to come
// are forecast here, never stored. Client-safe, pure code.

import { budgetLineTtcCents } from "@/lib/budget/types";
import { addMonths } from "@/lib/finance/engines";

export const RECURRING_FREQUENCIES = [
  "monthly",
  "quarterly",
  "yearly",
] as const;
export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number];

export const isRecurringFrequency = (
  value: string,
): value is RecurringFrequency =>
  (RECURRING_FREQUENCIES as readonly string[]).includes(value);

/** Months between two due days. */
export const FREQUENCY_MONTHS: Record<RecurringFrequency, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

export type RecurringCharge = {
  id: string;
  label: string;
  // HT, as every spend; its VAT when given.
  cents: number;
  vatBp: number | null;
  // Only the Finance's own budgets: a cost center, or « hors budget ».
  target: { kind: "cost_center"; id: string } | { kind: "off_budget" };
  supplierContactId: string | null;
  // The contact's name, else the name typed.
  supplier: string | null;
  frequency: RecurringFrequency;
  firstOn: string;
  // The last day a due day may fall on (null: no end).
  endsOn: string | null;
  // « Prélevée automatiquement »: its spends are born paid.
  autopaid: boolean;
  // No due day before it: the day the charge was entered.
  startsGeneratingOn: string;
  // The last due day already handed to a spend (null: none yet).
  lastGeneratedOn: string | null;
};

export type RecurringOccurrence = {
  key: string;
  day: string;
  chargeId: string;
  label: string;
  // TTC (HT + VAT when known), as the treasury counts what goes out.
  cents: number;
};

// A guard: a monthly charge over a century.
const MAX_OCCURRENCES = 1200;

/**
 * The due days of a charge between two days (both included): the k-th is
 * firstOn + k × (1, 3 or 12) months, the day cut to the month's end, always
 * counted from firstOn (no drift), as the SQL. Up to its end.
 */
export function occurrencesOf(
  charge: Pick<RecurringCharge, "frequency" | "firstOn" | "endsOn">,
  from: string,
  until: string,
): string[] {
  const step = FREQUENCY_MONTHS[charge.frequency];
  const last = charge.endsOn && charge.endsOn < until ? charge.endsOn : until;
  const days: string[] = [];
  for (let k = 0; k < MAX_OCCURRENCES; k++) {
    const day = addMonths(charge.firstOn, k * step);
    if (day > last) break;
    if (day >= from) days.push(day);
  }
  return days;
}

type Schedule = Pick<RecurringCharge, "frequency" | "firstOn" | "endsOn"> &
  Partial<Pick<RecurringCharge, "lastGeneratedOn">>;

/** Its next due day from today (included) that no spend holds yet, or null
 * once it is over (today's, once created, is behind it). */
export function nextOccurrence(charge: Schedule, today: string): string | null {
  const step = FREQUENCY_MONTHS[charge.frequency];
  const after = charge.lastGeneratedOn ?? null;
  for (let k = 0; k < MAX_OCCURRENCES; k++) {
    const day = addMonths(charge.firstOn, k * step);
    if (charge.endsOn && day > charge.endsOn) return null;
    if (day >= today && (after === null || day > after)) return day;
  }
  return null;
}

/** Still to cost something: a due day remains that no spend holds yet. */
export const isActive = (charge: Schedule, today: string) =>
  nextOccurrence(charge, today) !== null;

/** What it costs a month, HT: a quarter's a third, a year's a twelfth. */
export const monthlyCents = (
  charge: Pick<RecurringCharge, "cents" | "frequency">,
) => Math.round(charge.cents / FREQUENCY_MONTHS[charge.frequency]);

/**
 * The due days to come that no spend holds yet, from today to `until`
 * (both included): on or after the day the charge was entered, after the
 * last one handed. A day come whose spend the night's run has not created
 * yet stays forecast today; once created, the spend counts instead (no
 * double count). TTC, sorted by day.
 */
export function recurringForecast(
  charges: RecurringCharge[],
  today: string,
  until: string,
): RecurringOccurrence[] {
  return charges
    .flatMap((charge) => {
      const ttc = budgetLineTtcCents(charge.cents, charge.vatBp);
      return occurrencesOf(charge, today, until)
        .filter(
          (day) =>
            day >= charge.startsGeneratingOn &&
            (charge.lastGeneratedOn === null || day > charge.lastGeneratedOn),
        )
        .map((day) => ({
          key: `recurring:${charge.id}:${day}`,
          day,
          chargeId: charge.id,
          label: charge.label,
          cents: ttc,
        }));
    })
    .sort((a, b) => a.day.localeCompare(b.day) || a.key.localeCompare(b.key));
}

/** The charges of the « Récurrentes » view: the running ones (next due day
 * first), the stopped ones (last ended first), and the monthly total of the
 * running ones. */
export function splitCharges(charges: RecurringCharge[], today: string) {
  const running = charges
    .filter((c) => isActive(c, today))
    .sort(
      (a, b) =>
        (nextOccurrence(a, today) ?? "").localeCompare(
          nextOccurrence(b, today) ?? "",
        ) || a.label.localeCompare(b.label, "fr"),
    );
  const stopped = charges
    .filter((c) => !isActive(c, today))
    .sort((a, b) => (b.endsOn ?? "").localeCompare(a.endsOn ?? ""));
  return {
    running,
    stopped,
    monthly: running.reduce((sum, c) => sum + monthlyCents(c), 0),
  };
}
