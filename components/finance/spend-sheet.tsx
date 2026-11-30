import { SheetFacts, SheetHead } from "@/components/ui/side-sheet";
import type { RowAction } from "@/components/ui/row-actions";
import { DueDate } from "@/components/ui/due-date";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  proofExpected,
  sheetDay,
  spendAwaited,
  spendTtc,
  type FinanceSpend,
} from "@/lib/finance/spends";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { budget } from "@/lib/i18n/fr/budget";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { financeSheet } from "@/lib/i18n/fr/finance-home";
import { treasury } from "@/lib/i18n/fr/treasury";
import { spendCashTone } from "@/lib/ui/state-tones";
import { formatAmount } from "@/lib/utils/money";
import { PostLabel } from "@/components/finance/post-label";
import { SheetActions } from "@/components/finance/sheet-actions";
import { SpendProof } from "@/components/finance/spend-proof";

const fr = { financeRecurring };
const t = financeSheet.spend;
const amount = (cents: number) => formatAmount(cents, { ht: false });

/** A spend in Finance's side sheet (lot 3): what it is, its amount, its
 * facts, the gestures of its row (« Modifier », « Planifier le
 * remboursement »), then its history. */
export function SpendSheet({
  spend,
  envelope,
  part = null,
  actions,
  proofIn,
  today,
}: {
  spend: FinanceSpend;
  envelope: string;
  // The sub-budget it is filed in, when its budget is cut.
  part?: string | null;
  actions: RowAction[];
  // The organization its proof is kept in, when one may give it one (who
  // writes Finance): « Joindre le justificatif » right in the sheet.
  proofIn?: string;
  // The page's Paris day, for the awaited due day said in words.
  today?: string;
}) {
  const post = spend.family
    ? spend.family === "other"
      ? spend.familyDetail
      : budget.families[spend.family]
    : null;
  return (
    <>
      <SheetHead
        eyebrow={envelope}
        amount={
          spend.vatBp === null
            ? amount(spendTtc(spend))
            : t.ttc(amount(spendTtc(spend)))
        }
        caption={
          <>
            {spend.vatBp !== null && <span>{t.ht(amount(spend.cents))}</span>}
            <StatusBadge tone={spendCashTone[spend.status]}>
              {treasury.spendStates[spend.status]}
            </StatusBadge>
          </>
        }
      />
      <SheetFacts
        facts={[
          {
            label: t.post,
            value: post ? (
              <PostLabel family={spend.family} label={post} />
            ) : (
              financeSheet.none
            ),
          },
          ...(part ? [{ label: t.part, value: part }] : []),
          ...(spend.recurringChargeId
            ? [
                {
                  label: fr.financeRecurring.spend.fact,
                  value: (
                    <ViewLink
                      href={`${routes.financeRecurring}?ouvrir=${spend.recurringChargeId}`}
                      className="underline underline-offset-4"
                    >
                      {fr.financeRecurring.spend.open}
                    </ViewLink>
                  ),
                },
              ]
            : []),
          { label: t.supplier, value: spend.supplier ?? financeSheet.none },
          { label: t.date, value: sheetDay(spend.spentOn) },
          ...(spend.dueOn
            ? [
                {
                  label: t.due,
                  value: (
                    <DueDate
                      dueOn={spend.dueOn}
                      awaited={spendAwaited(spend)}
                      today={today}
                      showDate
                      fallback={sheetDay(spend.dueOn)}
                    />
                  ),
                },
              ]
            : []),
          {
            label: t.rebill,
            value: spend.rebillable
              ? spend.rebillIncomeId
                ? t.rebillPlanned
                : t.rebillMissing
              : financeSheet.no,
          },
          {
            label: t.proof,
            value: spend.proof?.name ?? (
              <span className="flex flex-wrap items-center gap-2">
                {proofExpected(spend) ? (
                  <StatusBadge tone="warning">{t.proofMissing}</StatusBadge>
                ) : (
                  <span className="text-[color:var(--text-secondary)]">
                    {t.proofLater}
                  </span>
                )}
                {proofIn && (
                  <SpendProof spend={spend} organizationId={proofIn} />
                )}
              </span>
            ),
          },
          ...(spend.paidByBank ? [{ label: t.status, value: t.bank }] : []),
          ...(spend.note ? [{ label: t.note, value: spend.note }] : []),
        ]}
      />
      <SheetActions actions={actions} />
    </>
  );
}
