import { SheetActions } from "@/components/finance/sheet-actions";
import type { RowAction } from "@/components/ui/row-actions";
import { SheetFacts, SheetHead } from "@/components/ui/side-sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { budgetLineTtcCents } from "@/lib/budget/types";
import {
  monthlyCents,
  nextOccurrence,
  type RecurringCharge,
} from "@/lib/finance/recurring";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const t = financeRecurring;
const amount = (cents: number) => formatAmount(cents, { ht: false });

/** A recurring charge in Finance's side sheet: its amount, when it comes
 * next, what it is filed on, then its gestures. */
export function RecurringSheet({
  charge,
  envelope,
  today,
  actions,
}: {
  charge: RecurringCharge;
  envelope: string;
  today: string;
  actions: RowAction[];
}) {
  const next = nextOccurrence(charge, today);
  const day = (value: string) => formatDay(value, { weekday: false });
  return (
    <>
      <SheetHead
        eyebrow={envelope}
        amount={
          charge.vatBp === null
            ? amount(charge.cents)
            : t.amountTtc(
                amount(budgetLineTtcCents(charge.cents, charge.vatBp)),
              )
        }
        caption={
          <>
            {charge.vatBp !== null && (
              <span>{t.amountHt(amount(charge.cents))}</span>
            )}
            <StatusBadge tone="neutral">
              {t.frequencies[charge.frequency]}
            </StatusBadge>
          </>
        }
      />
      <SheetFacts
        facts={[
          // A monthly charge's amount already says it.
          ...(charge.frequency === "monthly"
            ? []
            : [
                {
                  label: t.sheet.perMonth,
                  value: t.amountHt(amount(monthlyCents(charge))),
                },
              ]),
          { label: t.sheet.next, value: next ? day(next) : t.sheet.over },
          { label: t.sheet.first, value: day(charge.firstOn) },
          ...(charge.endsOn
            ? [{ label: t.sheet.ends, value: day(charge.endsOn) }]
            : []),
          ...(charge.supplier
            ? [{ label: t.sheet.supplier, value: charge.supplier }]
            : []),
          {
            label: t.sheet.payment,
            value: charge.autopaid ? t.sheet.autopaid : t.sheet.manual,
          },
        ]}
      />
      <SheetActions actions={actions} />
    </>
  );
}
