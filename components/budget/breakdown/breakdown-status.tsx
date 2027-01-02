import { ReturnCallout } from "@/components/ui/return-callout";
import { ToneCallout } from "@/components/ui/tone-callout";
import {
  changesSince,
  type BreakdownChange,
  type BreakdownReview,
} from "@/lib/budget/breakdown";
import type { BudgetLine } from "@/lib/budget/types";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import type { Tone } from "@/lib/ui/state-tones";
import { formatAmount } from "@/lib/utils/money";

const fr = { budgetBreakdown };

const amount = (cents: number) => formatAmount(cents, { ht: false });

/** Where the breakdown stands, beside the title; nothing while it is being
 * prepared. */
export function breakdownState(
  review: BreakdownReview,
  lines: BudgetLine[],
): { label: string; tone: Tone } | undefined {
  const t = fr.budgetBreakdown.review.badge;
  switch (review.status) {
    case "draft":
      return undefined;
    case "submitted":
      return { label: t.submitted, tone: "info" };
    case "changes":
      return { label: t.changes, tone: "warning" };
    case "approved":
      return changesSince(review.approved, lines).length > 0
        ? { label: t.modified, tone: "warning" }
        : { label: t.approved, tone: "success" };
  }
}

/** What the direction asked, then what changed since it approved. */
export function BreakdownNotes({
  review,
  changes,
}: {
  review: BreakdownReview;
  changes: BreakdownChange[];
}) {
  const t = fr.budgetBreakdown.review;
  return (
    <>
      {review.status === "changes" && review.reason && (
        <ReturnCallout
          by={review.decidedByName ?? ""}
          outcome={t.outcome}
          note={review.reason}
        />
      )}
      {changes.length > 0 && (
        <ToneCallout tone="info" as="div" role="note">
          <strong className="font-semibold">{t.since}</strong>
          <ul className="mt-1 flex flex-col gap-0.5">
            {changes.map((c, i) => (
              <li key={`${c.label}-${i}`}>
                {c.before === null
                  ? t.added(c.label, amount(c.after ?? 0))
                  : c.after === null
                    ? t.removed(c.label, amount(c.before))
                    : t.changed(c.label, amount(c.before), amount(c.after))}
              </li>
            ))}
          </ul>
        </ToneCallout>
      )}
    </>
  );
}
