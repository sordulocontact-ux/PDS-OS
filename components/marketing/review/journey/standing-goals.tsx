import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";
import { ResultRows } from "@/components/ui/result-rows";
import { reviewJourney } from "@/lib/i18n/fr/review-journey";
import type { BudgetBreakdown } from "@/lib/marketing/review/budget-breakdown";
import type { ObjectiveRow } from "@/lib/marketing/review/objectives";
import { money } from "@/lib/marketing/review/standing";
import { formatDay } from "@/lib/utils/day";

const fr = { reviewJourney };

const t = fr.reviewJourney.goals;
const numbers = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

const Title = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-[length:var(--type-body-md)] leading-[var(--type-body-md-lh)] font-semibold">
    {children}
  </h3>
);
const Rule = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[length:var(--type-micro)] leading-[var(--type-micro-lh)] text-[color:var(--text-tertiary)]">
    {children}
  </p>
);

/**
 * Under « Voir le détail » of « Où on en est » (recette of 23/10,
 * MKT-BIL-002): each objective of the Stratégie against the activations'
 * figures as a block of results (`ResultRows`, Sacha 07/12/2026: the figure,
 * its gauge, « Atteint »; why it cannot be read under its label), the budget
 * engaged last, then the budget
 * by activation — estimated, committed, invoiced, paid — and the gap to the
 * envelope. Computed by code at each opening; the budget only for its readers.
 */
export function StandingGoals({
  goals,
  budget,
}: {
  goals: ObjectiveRow[];
  budget: BudgetBreakdown | null;
}) {
  return (
    <div className="flex flex-col gap-5">
      {goals.length === 0 ? (
        <section className="flex flex-col gap-2">
          <Title>{t.objectives}</Title>
          <Rule>{t.objectivesNone}</Rule>
        </section>
      ) : (
        // One line per objective, the budget engaged last (Sacha,
        // 07/12/2026: a block of results, not a table of columns).
        <ResultRows
          source={t.source}
          rows={[
            ...goals.map((g) => ({
              key: g.id,
              label: g.label,
              got: g.declared,
              goal: g.target,
              unit: g.unit,
              note:
                [
                  g.reason ? t.reasons[g.reason] : null,
                  g.early && g.dueOn ? t.early(formatDay(g.dueOn)) : null,
                  g.verified !== null && g.verified !== g.declared
                    ? t.verifiedPart(numbers.format(g.verified))
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || null,
            })),
            ...(budget && budget.envelopeCents !== null
              ? [
                  {
                    key: "budget",
                    label: t.budgetEngaged,
                    got: budget.total.committedCents,
                    goal: budget.envelopeCents,
                    format: money,
                    plain: true,
                  },
                ]
              : []),
          ]}
        />
      )}
      {budget && (
        <section className="flex flex-col gap-2">
          <Title>{t.budget}</Title>
          {budget.rows.length === 0 ? (
            <Rule>{t.budgetNone}</Rule>
          ) : (
            <DataTable>
              <DataTableHeader>
                <DataTableHead icon="next" fill>
                  {t.activation}
                </DataTableHead>
                <DataTableHead icon="amount" align="end" hideBelow="md">
                  {t.estimated}
                </DataTableHead>
                <DataTableHead icon="amount" align="end">
                  {t.committed}
                </DataTableHead>
                <DataTableHead icon="amount" align="end" hideBelow="lg">
                  {t.invoiced}
                </DataTableHead>
                <DataTableHead icon="amount" align="end" hideBelow="lg">
                  {t.paid}
                </DataTableHead>
              </DataTableHeader>
              <DataTableBody>
                {[...budget.rows, budget.total].map((r, i) => (
                  <DataTableRow
                    key={r.activationId ?? `${r.title}-${i}`}
                    pinned={i === budget.rows.length}
                    className={
                      i === budget.rows.length ? "font-semibold" : undefined
                    }
                  >
                    <DataTableCell fill>
                      <span className="break-words">{r.title}</span>
                    </DataTableCell>
                    <DataTableCell align="end" hideBelow="md">
                      {money(r.estimatedCents)}
                    </DataTableCell>
                    <DataTableCell align="end">
                      {money(r.committedCents)}
                    </DataTableCell>
                    <DataTableCell align="end" hideBelow="lg">
                      {money(r.invoicedCents)}
                    </DataTableCell>
                    <DataTableCell align="end" hideBelow="lg">
                      {money(r.paidCents)}
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          )}
          <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]">
            {budget.envelopeCents === null || budget.gapCents === null
              ? t.noEnvelope
              : t.envelope(
                  money(budget.envelopeCents),
                  money(Math.abs(budget.gapCents)),
                  budget.gapCents < 0,
                )}
          </p>
          <Rule>{t.budgetRule}</Rule>
        </section>
      )}
    </div>
  );
}
