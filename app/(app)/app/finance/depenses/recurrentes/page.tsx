import { IconArrowDottedRotateAnticlockwise } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { FinanceFrame } from "@/components/finance/finance-frame";
import { NewRecurringButton } from "@/components/finance/recurring/new-recurring-button";
import { RecurringTable } from "@/components/finance/recurring/recurring-table";
import { BackLink } from "@/components/shell/back-link";
import { EmptyNote, EmptyState } from "@/components/shell/empty-state";
import { MetricCard } from "@/components/ui/metric-card";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { can } from "@/lib/auth/access";
import { requirePermission } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import {
  isActive,
  monthlyCents,
  nextOccurrence,
} from "@/lib/finance/recurring";
import { loadRecurringCharges } from "@/lib/finance/recurring-queries";
import { loadTreasury } from "@/lib/finance/treasury-queries";
import { financeRecurring as t } from "@/lib/i18n/fr/finance-recurring";
import { createClient } from "@/lib/supabase/server";
import { viewHref } from "@/lib/ui/view-href";
import { parisPlace } from "@/lib/utils/calendar-period";
import { formatAmount } from "@/lib/utils/money";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: t.title };

const STOPPED = "arretees";

/**
 * Finance › Dépenses › Récurrentes (Ibé, 17/11/2026): the charges that come
 * back each month, quarter or year. Their due days are born as spends by the
 * database and forecast in the Treasury and the Planning. The monthly total
 * of the charges still running heads the list; the stopped ones are one view
 * away. A row opens its sheet (`?ouvrir=`, the Planning's link).
 */
export default async function FinanceRecurringPage({
  searchParams,
}: PageProps<"/app/finance/depenses/recurrentes">) {
  const today = parisPlace(new Date()).day;
  const [access, params, recurring, treasury] = await allInOrder([
    requirePermission("read_finance"),
    searchParams,
    createClient().then(loadRecurringCharges),
    loadTreasury(today),
  ]);
  const canManage = can(access, "manage_finance");
  const targets = treasury.targets.filter((x) => x.kind === "cost_center");
  const running = recurring.charges
    .filter((c) => isActive(c, today))
    .sort(
      (a, b) =>
        (nextOccurrence(a, today) ?? "").localeCompare(
          nextOccurrence(b, today) ?? "",
        ) || a.label.localeCompare(b.label, "fr"),
    );
  const stopped = recurring.charges
    .filter((c) => !isActive(c, today))
    .sort((a, b) => (b.endsOn ?? "").localeCompare(a.endsOn ?? ""));
  // A sheet asked for by the address (`?ouvrir=`) opens in its own view.
  const wanted = typeof params.ouvrir === "string" ? params.ouvrir : null;
  const showStopped =
    stopped.length > 0 &&
    (params.vue === STOPPED || stopped.some((c) => c.id === wanted));
  const shown = showStopped ? stopped : running;
  const monthly = running.reduce((sum, c) => sum + monthlyCents(c), 0);
  const nothing = recurring.charges.length === 0 && !recurring.error;
  const add = canManage ? <NewRecurringButton targets={targets} /> : undefined;

  return (
    <FinanceFrame section="spends" action={nothing ? undefined : add}>
      <BackLink href={routes.financeSpends}>{t.back}</BackLink>
      {recurring.error && <FormMessage kind="error">{t.loadError}</FormMessage>}
      {nothing ? (
        <EmptyState
          icon={IconArrowDottedRotateAnticlockwise}
          title={t.emptyTitle}
          action={add}
        />
      ) : (
        <>
          <MetricCard
            title={t.total.title}
            value={formatAmount(monthly)}
            caption={t.total.caption(running.length)}
          />
          {stopped.length > 0 && (
            <div>
              <SegmentedLinks
                label={t.views.label}
                options={[
                  {
                    key: "running",
                    href: viewHref(routes.financeRecurring, {}),
                    label: t.views.running,
                    current: !showStopped,
                  },
                  {
                    key: "stopped",
                    href: viewHref(routes.financeRecurring, { vue: STOPPED }),
                    label: t.views.stopped,
                    current: showStopped,
                  },
                ]}
              />
            </div>
          )}
          {shown.length === 0 ? (
            <EmptyNote>{showStopped ? t.emptyView : t.emptyRunning}</EmptyNote>
          ) : (
            <RecurringTable
              charges={shown}
              targets={targets}
              canManage={canManage}
              today={today}
            />
          )}
        </>
      )}
    </FinanceFrame>
  );
}
