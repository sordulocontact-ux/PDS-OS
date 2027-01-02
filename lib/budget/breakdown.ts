// « Découper le budget » of a project (Ibé, 21/12/2026, D1), after his own
// sheet: bands of categories, a line per poste, its amount incl. tax, green
// once paid, orange while a payment is awaited. A category is a part of the
// budget, a line is one of the project's spends: nothing is typed twice.
// Client-safe, pure code: every total is computed here (CLAUDE.md, rule 6).

import {
  budgetLineTtcCents,
  type BudgetLine,
  type BudgetStatus,
} from "@/lib/budget/types";
import type { Tone } from "@/lib/ui/state-tones";

/** The three states of Ibé's sheet, read from the five of a spend. */
export const PAYMENT_STATES = ["planned", "pending", "paid"] as const;
export type PaymentState = (typeof PAYMENT_STATES)[number];

const STATE_OF: Record<BudgetStatus, PaymentState> = {
  planned: "planned",
  proposed: "planned",
  committed: "pending",
  invoiced: "pending",
  paid: "paid",
};
export const paymentStateOf = (status: BudgetStatus) => STATE_OF[status];

/** What a spend becomes when its state is chosen in the breakdown. */
export const STATUS_OF_STATE: Record<PaymentState, BudgetStatus> = {
  planned: "planned",
  pending: "committed",
  paid: "paid",
};

export const paymentTone: Record<PaymentState, Tone> = {
  planned: "neutral",
  pending: "warning",
  paid: "success",
};

export const lineTtc = (line: Pick<BudgetLine, "amountCents" | "vatBp">) =>
  budgetLineTtcCents(line.amountCents, line.vatBp);

/** The amount kept (excl. tax) for what was typed incl. tax. Without a VAT
 * given, both are the same. */
export const htOfTtc = (ttcCents: number, vatBp: number | null) =>
  Math.round((ttcCents * 10000) / (10000 + (vatBp ?? 0)));

export const BREAKDOWN_STATUSES = [
  "draft",
  "submitted",
  "changes",
  "approved",
] as const;
export type BreakdownStatus = (typeof BREAKDOWN_STATUSES)[number];

/** A line as the direction approved it. */
export type ApprovedLine = { id: string; label: string; cents: number };

/** Where the breakdown stands with the direction. */
export type BreakdownReview = {
  status: BreakdownStatus;
  submittedBy: string | null;
  decidedByName: string | null;
  reason: string | null;
  // The last version approved; null before the first.
  approved: ApprovedLine[] | null;
};

export type BreakdownCategory = {
  // Null: the spends filed in no category.
  id: string | null;
  name: string;
  // The amount the Finance gave it (Finance › Budgets), if any.
  ceilingCents: number | null;
  lines: BudgetLine[];
  totalCents: number;
};

export type Breakdown = {
  categories: BreakdownCategory[];
  totalCents: number;
  paidCents: number;
  pendingCents: number;
  // Budget less total; null without a budget, negative: over it.
  restCents: number | null;
};

const sum = (lines: BudgetLine[]) =>
  lines.reduce((total, line) => total + lineTtc(line), 0);

export function buildBreakdown(
  parts: { id: string; name: string; amountCents: number }[],
  lines: BudgetLine[],
  budgetCents: number | null,
  looseName: string,
): Breakdown {
  const known = new Set(parts.map((p) => p.id));
  const loose = lines.filter((l) => !l.partId || !known.has(l.partId));
  const categories = parts.map((part): BreakdownCategory => {
    const own = lines.filter((l) => l.partId === part.id);
    return {
      id: part.id,
      name: part.name,
      ceilingCents: part.amountCents > 0 ? part.amountCents : null,
      lines: own,
      totalCents: sum(own),
    };
  });
  if (loose.length > 0)
    categories.push({
      id: null,
      name: looseName,
      ceilingCents: null,
      lines: loose,
      totalCents: sum(loose),
    });
  const inState = (state: PaymentState) =>
    sum(lines.filter((l) => paymentStateOf(l.status) === state));
  const totalCents = sum(lines);
  return {
    categories,
    totalCents,
    paidCents: inState("paid"),
    pendingCents: inState("pending"),
    restCents: budgetCents === null ? null : budgetCents - totalCents,
  };
}

export type BreakdownChange = {
  label: string;
  // Null before: added; null after: removed.
  before: number | null;
  after: number | null;
};

/** What changed since the direction approved it (a name alone is no
 * change: the amounts are what was approved). */
export function changesSince(
  approved: ApprovedLine[] | null,
  lines: BudgetLine[],
): BreakdownChange[] {
  if (!approved) return [];
  const before = new Map(approved.map((l) => [l.id, l]));
  const now = new Set(lines.map((l) => l.id));
  return [
    ...lines.flatMap((line): BreakdownChange[] => {
      const was = before.get(line.id);
      const after = lineTtc(line);
      if (!was) return [{ label: line.label, before: null, after }];
      return was.cents === after
        ? []
        : [{ label: line.label, before: was.cents, after }];
    }),
    ...approved
      .filter((l) => !now.has(l.id))
      .map((l) => ({ label: l.label, before: l.cents, after: null })),
  ];
}
