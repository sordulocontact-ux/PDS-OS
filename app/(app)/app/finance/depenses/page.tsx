import { IconMoneyBillCoin } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { QuickExpenseButton } from "@/components/budget/quick-expense-button";
import { FinanceFrame } from "@/components/finance/finance-frame";
import {
  RecurringStateViews,
  STOPPED_VIEW,
} from "@/components/finance/recurring/recurring-tools";
import { RecurringView } from "@/components/finance/recurring/recurring-view";
import { SpendsList } from "@/components/finance/spends-list";
import { EmptyNote, EmptyState } from "@/components/shell/empty-state";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { UrlFilters } from "@/components/ui/url-filters";
import { can } from "@/lib/auth/access";
import { requirePermission } from "@/lib/auth/dal";
import {
  OFF_BUDGET_SLUG,
  SPEND_STATUS_SLUGS,
  recurringHref,
  spendsHref,
  type SpendStatusSlug,
} from "@/lib/finance/spend-links";
import { splitCharges } from "@/lib/finance/recurring";
import { loadRecurringCharges } from "@/lib/finance/recurring-queries";
import { loadSpendPartNames } from "@/lib/finance/budget-envelope-queries";
import { loadSpends } from "@/lib/finance/spend-queries";
import {
  proofExpected,
  rebillMissing,
  spendDay,
  spendStage,
  type FinanceSpend,
  type SpendStage,
} from "@/lib/finance/spends";
import { loadTreasury } from "@/lib/finance/treasury-queries";
import { financeRecurring as recurring } from "@/lib/i18n/fr/finance-recurring";
import { financeSpends as t } from "@/lib/i18n/fr/finance-spends";
import { budget } from "@/lib/i18n/fr/budget";
import { filterParamOf, filterValues } from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import { createClient } from "@/lib/supabase/server";
import { parisPlace } from "@/lib/utils/calendar-period";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: t.title };

const STAGE_OF: Partial<Record<SpendStatusSlug, SpendStage>> = {
  prevu: "planned",
  engage: "committed",
  facture: "invoiced",
  paye: "paid",
};
const isStatus = (value: string): value is SpendStatusSlug =>
  (SPEND_STATUS_SLUGS as readonly string[]).includes(value);

/**
 * Finance › Dépenses (Ibé's ticket, maquette 4, lot 3), laid out as the
 * proto's page (Sacha 15/11/2026): every spend of the label in one list,
 * the latest due first, filtered in the address by envelope (« Hors budget »
 * among them), by status (« À refacturer » among them) and « Sans
 * justificatif » (invoiced or paid without its proof); the search beside;
 * « prévu, engagé, facturé et payé » in the total under the list. Not the
 * team's Dépenses page (/app/expenses), which stays apart.
 *
 * `?vue=recurrentes` (Sacha 30/11/2026: spends and recurring charges on one
 * page, one « + »): the charges in place of the table, under the same tools;
 * `?vue=arretees` the stopped ones; a sheet asked for by `?charge=<id>`.
 */
export default async function FinanceSpendsPage({
  searchParams,
}: PageProps<"/app/finance/depenses">) {
  const today = parisPlace(new Date()).day;
  const [access, params, data, treasury, partNames, charges] = await allInOrder(
    [
      requirePermission("read_finance"),
      searchParams,
      loadSpends(),
      loadTreasury(today),
      loadSpendPartNames(),
      createClient().then(loadRecurringCharges),
    ],
  );
  const canManage = can(access, "manage_finance");
  const live = data.spends.filter((s) => !s.refused);
  // Several envelopes or statuses: any of them.
  const statuses = filterValues(params.statut).filter(isStatus);
  const envelopes = filterValues(params.enveloppe);
  const withoutProof = params.justificatif === "sans";
  const missing = (s: FinanceSpend) => !s.hasProof && proofExpected(s);

  const shown = live
    .filter(
      (s) =>
        envelopes.length === 0 ||
        envelopes.some((envelope) =>
          envelope === OFF_BUDGET_SLUG
            ? s.target.kind === "off_budget"
            : s.target.id === envelope,
        ),
    )
    .filter(
      (s) =>
        statuses.length === 0 ||
        statuses.some((status) =>
          status === "a-refacturer"
            ? rebillMissing(s)
            : spendStage(s.status) === STAGE_OF[status],
        ),
    )
    .filter((s) => !withoutProof || missing(s))
    .sort((a, b) => spendDay(b).localeCompare(spendDay(a)));

  // The envelopes some spend is on, named, then « Hors budget ».
  const names = new Map(treasury.targets.map((x) => [x.id, x.name]));
  const envelopeOptions = [
    ...new Set(
      live
        .filter((s) => s.target.kind !== "off_budget")
        .map((s) => s.target.id),
    ),
  ]
    .map((id) => ({ value: id, label: names.get(id) ?? id }))
    .sort((a, b) => a.label.localeCompare(b.label, "fr"));
  const keep = {
    enveloppe: filterParamOf(envelopes),
    statut: filterParamOf(statuses),
    justificatif: withoutProof ? "sans" : null,
  };
  // The « Récurrentes » view: shown to whoever may add a charge (to find
  // where) and to whoever reads one.
  const { running, stopped, monthly } = splitCharges(charges.charges, today);
  const wanted = typeof params.charge === "string" ? params.charge : null;
  const inRecurring =
    (canManage || charges.charges.length > 0) &&
    (params.vue === "recurrentes" ||
      params.vue === STOPPED_VIEW ||
      charges.charges.some((c) => c.id === wanted));
  const showStopped =
    inRecurring &&
    stopped.length > 0 &&
    (params.vue === STOPPED_VIEW || stopped.some((c) => c.id === wanted));
  const tab = (
    key: string,
    href: string,
    label: React.ReactNode,
    on: boolean,
  ) => ({
    key,
    href,
    label,
    current: on,
  });
  const views = (
    <SegmentedLinks
      label={t.proofView.label}
      options={[
        tab(
          "all",
          viewHref(spendsHref({}), {
            enveloppe: keep.enveloppe,
            statut: keep.statut,
          }),
          t.proofView.all,
          !inRecurring && !withoutProof,
        ),
        ...(canManage || charges.charges.length > 0
          ? [tab("recurring", recurringHref(), recurring.tab, inRecurring)]
          : []),
        tab(
          "missing",
          viewHref(spendsHref({}), {
            enveloppe: keep.enveloppe,
            statut: keep.statut,
            justificatif: "sans",
          }),
          <>
            {t.proofView.missing}
            <span className="text-[color:var(--text-tertiary)] tabular-nums">
              {live.filter(missing).length}
            </span>
          </>,
          !inRecurring && withoutProof,
        ),
      ]}
    />
  );
  // « + » at the end of the tools: the one button of every spend, a
  // recurring charge included; on the « Récurrentes » view it opens on it.
  const add = canManage ? (
    <QuickExpenseButton
      iconOnly
      initialKind={inRecurring ? "recurring" : undefined}
    />
  ) : undefined;
  const action = canManage ? <QuickExpenseButton /> : undefined;
  const nothing = data.spends.length === 0 && !data.error;

  return (
    <FinanceFrame section="spends" action={nothing ? action : undefined}>
      {data.error && <FormMessage kind="error">{t.loadError}</FormMessage>}
      {charges.error && inRecurring && (
        <FormMessage kind="error">{recurring.loadError}</FormMessage>
      )}
      {inRecurring ? (
        <RecurringView
          charges={showStopped ? stopped : running}
          runningCount={running.length}
          monthlyCents={monthly}
          targets={treasury.targets}
          canManage={canManage}
          today={today}
          empty={
            charges.charges.length === 0
              ? recurring.emptyTitle
              : showStopped
                ? recurring.emptyView
                : recurring.emptyRunning
          }
          tools={
            <>
              {views}
              {stopped.length > 0 && (
                <RecurringStateViews showStopped={showStopped} />
              )}
              {add}
            </>
          }
        />
      ) : nothing ? (
        <EmptyState
          icon={IconMoneyBillCoin}
          title={t.emptyTitle}
          body={t.emptyBody}
        />
      ) : (
        <SpendsList
          spends={shown}
          targets={treasury.targets}
          canManage={canManage}
          organizationId={access.organizationId ?? ""}
          ownerId={access.personId}
          empty={<EmptyNote>{t.emptyView}</EmptyNote>}
          add={add}
          partNames={partNames}
          filters={
            <>
              <UrlFilters
                path={spendsHref({})}
                params={{ justificatif: keep.justificatif }}
                groups={[
                  {
                    key: "enveloppe",
                    label: t.filters.envelope,
                    allLabel: t.filters.allEnvelopes,
                    options: [
                      ...envelopeOptions,
                      { value: OFF_BUDGET_SLUG, label: budget.form.offBudget },
                    ],
                    current: envelopes,
                  },
                  {
                    key: "statut",
                    label: t.filters.status,
                    allLabel: t.filters.allStatuses,
                    options: SPEND_STATUS_SLUGS.map((s) => ({
                      value: s,
                      label: t.filters.statuses[s],
                    })),
                    current: statuses,
                  },
                ]}
              />
              {views}
            </>
          }
        />
      )}
    </FinanceFrame>
  );
}
