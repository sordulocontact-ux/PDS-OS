import { SheetFactBlocks } from "@/components/ui/record-sheet";
import { SheetHead } from "@/components/ui/side-sheet";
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
import { recurringHref } from "@/lib/finance/spend-links";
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

/** A spend in Finance's side sheet (lot 3): what it is, its amount, the
 * gestures of its row (« Modifier », « Planifier le remboursement »), then
 * its facts in two blocks, the spend and its follow-up. */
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
      <SheetActions actions={actions} />
      <SheetFactBlocks
        blocks={[
          {
            title: t.blocks.spend,
            lines: [
              {
                icon: "item",
                label: t.post,
                value: post ? (
                  <PostLabel family={spend.family} label={post} />
                ) : (
                  financeSheet.none
                ),
              },
              part ? { icon: "item", label: t.part, value: part } : null,
              spend.recurringChargeId
                ? {
                    icon: "link",
                    label: fr.financeRecurring.spend.fact,
                    value: (
                      <ViewLink
                        href={recurringHref(spend.recurringChargeId)}
                        className="underline underline-offset-4"
                      >
                        {fr.financeRecurring.spend.open}
                      </ViewLink>
                    ),
                  }
                : null,
              {
                icon: "contact",
                label: t.supplier,
                value: spend.supplier ?? financeSheet.none,
              },
              { icon: "date", label: t.date, value: sheetDay(spend.spentOn) },
              spend.dueOn
                ? {
                    icon: "date",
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
                  }
                : null,
            ],
          },
          {
            title: t.blocks.follow,
            lines: [
              {
                icon: "amount",
                label: t.rebill,
                value: spend.rebillable
                  ? spend.rebillIncomeId
                    ? t.rebillPlanned
                    : t.rebillMissing
                  : financeSheet.no,
              },
              {
                icon: "attached",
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
              spend.paidByBank
                ? { icon: "status", label: t.status, value: t.bank }
                : null,
              spend.note
                ? { icon: "note", label: t.note, value: spend.note }
                : null,
            ],
          },
        ]}
      />
    </>
  );
}
