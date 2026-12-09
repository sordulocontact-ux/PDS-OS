import { FormMessage } from "@/components/auth/form-message";
import { QuickExpenseButton } from "@/components/budget/quick-expense-button";
import { FinanceFrame } from "@/components/finance/finance-frame";
import { alertLine } from "@/components/finance/alerts-list";
import { FlowBars } from "@/components/finance/flow-bars";
import { IncomeAddButton } from "@/components/finance/incomes-table";
import { OverviewList } from "@/components/finance/overview-list";
import { TreasuryCard } from "@/components/finance/treasury-card";
import { MetricCard } from "@/components/ui/metric-card";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { can } from "@/lib/auth/access";
import { requirePermission } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { cockpit } from "@/lib/finance/cockpit";
import { monthFlows } from "@/lib/finance/flows";
import {
  isActive,
  monthlyCents,
  recurringForecast,
} from "@/lib/finance/recurring";
import { recurringHref, spendsHref } from "@/lib/finance/spend-links";
import { loadFinanceWatch } from "@/lib/finance/watch-queries";
import {
  TREASURY_HORIZONS,
  addDays,
  asHorizon,
  computeTreasury,
} from "@/lib/finance/treasury";
import { core } from "@/lib/i18n/fr/core";
import { shell } from "@/lib/i18n/fr/shell";
import { treasury as t } from "@/lib/i18n/fr/treasury";
import { parisPlace } from "@/lib/utils/calendar-period";
import { formatAmount } from "@/lib/utils/money";
import { allInOrder } from "@/lib/utils/parallel";

// The layout's template names only the pages under this one (Next applies
// it to child segments): the overview writes the same format itself.
export const metadata = {
  title: {
    absolute: `${t.titles.overview} · ${shell.nav.finance} · ${core.app.name}`,
  },
};

// How many rows each list of the overview shows (Figma, 30/11/2026).
const LIST_ROWS = 3;

const amount = (cents: number) => formatAmount(cents, { ht: false });

/**
 * Finance › Vue d'ensemble, the treasury with it (Sacha 30/11/2026: the two
 * pages looked alike, one page now, after his Figma « Vue d'ensemble »):
 * the balance and its large curve (the reserve and the statement set from
 * its card); what comes in, what goes out, what the recurring spends cost a
 * month, one figure and one line each; what to watch, the next moves and
 * the next recurring due days, the money in and out by month above them. The spends
 * by poste are Budgets', every move one by one Planning's. Every figure is
 * computed by code (lib/finance/treasury.ts, cockpit.ts, recurring.ts).
 */
export default async function FinanceOverviewPage({
  searchParams,
}: PageProps<"/app/finance">) {
  const today = parisPlace(new Date()).day;
  const [access, params] = await allInOrder([
    requirePermission("read_finance"),
    searchParams,
  ]);
  const horizon = asHorizon(params.horizon);
  // The alerts (the bell's, the same count), the treasury read as far as
  // the longest horizon and the budgets with their spends, in one round.
  const watch = await loadFinanceWatch(today);
  const { treasury: data, budgets } = watch;
  const canManage = can(access, "manage_finance");
  // As much of the past as of the future (Sacha 24/11/2026).
  const treasury = computeTreasury({
    ...data,
    today,
    horizon,
    past: horizon,
  });
  const view = cockpit({
    incomes: data.incomes,
    upcoming: data.upcoming,
    envelopes: budgets.envelopes,
    spends: budgets.spends,
    alerts: watch.alerts,
    engines: data.engines,
    today,
    horizon,
  });
  const running = data.recurring.filter((c) => isActive(c, today));
  const nextCharges = recurringForecast(
    running,
    today,
    addDays(today, horizon),
  ).slice(0, LIST_ROWS);
  // The moves to come (a late one is To watch's).
  const moves = (treasury?.events ?? [])
    .filter((e) => !e.dueOn)
    .slice(0, LIST_ROWS);
  const flows = monthFlows({
    receipts: data.receipts,
    paid: data.paid,
    treasury,
    today,
    // The months behind as many as the horizon's ahead.
    before: Math.max(3, Math.round(horizon / 30.4)),
  });
  const o = t.overview;

  return (
    <FinanceFrame section="overview">
      {watch.error && <FormMessage kind="error">{t.loadError}</FormMessage>}
      {/* The tools on one row: the horizon on the left, the actions on the
          right. */}
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedLinks
          label={t.page.horizon}
          options={TREASURY_HORIZONS.map((days) => ({
            key: String(days),
            href: `${routes.finance}?horizon=${days}`,
            label: t.page.horizonOption(days),
            current: days === horizon,
          }))}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <QuickExpenseButton />
          {canManage && access.organizationId && (
            <IncomeAddButton
              outline
              targets={data.targets}
              organizationId={access.organizationId}
              ownerId={access.personId}
            />
          )}
        </div>
      </div>
      <TreasuryCard treasury={treasury} canManage={canManage} />
      {/* One figure and one line each (audit of 30/11/2026). */}
      <div className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          title={o.incoming.title}
          value={amount(view.incoming.cents)}
          caption={o.incoming.caption(view.incoming.count)}
          href={routes.financeIncomes}
        />
        <MetricCard
          title={o.outgoing.title}
          value={amount(view.outgoing.cents)}
          caption={o.outgoing.caption(view.outgoing.count, horizon)}
          href={spendsHref({ statut: "facture" })}
        />
        <MetricCard
          title={o.recurring.title}
          value={formatAmount(
            running.reduce((sum, c) => sum + monthlyCents(c), 0),
          )}
          caption={o.recurring.caption(running.length)}
          href={recurringHref()}
        />
      </div>
      {/* The money in and out by month between the figures and the lists
          (Sacha 30/11/2026: it livens the page up). */}
      <FlowBars flows={flows} />
      <div className="grid gap-4 lg:grid-cols-3">
        <OverviewList
          title={o.watch.title}
          href={routes.financeAlerts}
          linkLabel={o.watch.all}
          empty={o.watch.empty}
          alert
          rows={view.watch.slice(0, LIST_ROWS).map(alertLine)}
        />
        <OverviewList
          title={o.moves.title}
          href={routes.financePlanning}
          linkLabel={o.moves.all}
          empty={o.moves.empty}
          rows={moves.map((e) => ({
            key: e.key,
            label: e.label,
            day: e.day,
            direction: e.direction,
            cents: e.cents,
          }))}
        />
        <OverviewList
          title={o.recurring.list}
          href={recurringHref()}
          linkLabel={o.recurring.all}
          empty={o.recurring.empty}
          rows={nextCharges.map((x) => ({
            key: x.key,
            label: x.label,
            day: x.day,
            direction: "out" as const,
            cents: x.cents,
          }))}
        />
      </div>
    </FinanceFrame>
  );
}
