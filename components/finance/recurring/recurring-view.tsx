"use client";

import type { ReactNode } from "react";

import { RecurringTable } from "@/components/finance/recurring/recurring-table";
import { EmptyNote } from "@/components/shell/empty-state";
import { MetricCard } from "@/components/ui/metric-card";
import { SearchableList } from "@/components/ui/searchable-list";
import type { RecurringCharge } from "@/lib/finance/recurring";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { financeRecurring as t } from "@/lib/i18n/fr/finance-recurring";
import { formatAmount } from "@/lib/utils/money";

/**
 * The « Récurrentes » view of Finance › Dépenses (Sacha 30/11/2026: one
 * page, one « + » for spends and charges): in place of the spends' table and
 * under the same tools, the monthly total of the charges still running, then
 * the charges. `views` and `add`: the page's, at both ends of the
 * search's line.
 */
export function RecurringView({
  charges,
  runningCount,
  monthlyCents,
  targets,
  canManage,
  today,
  views,
  add,
  empty,
}: {
  // The charges of the view shown (running, or stopped).
  charges: RecurringCharge[];
  runningCount: number;
  monthlyCents: number;
  targets: FinanceTarget[];
  canManage: boolean;
  today: string;
  views: ReactNode;
  add?: ReactNode;
  empty: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <MetricCard
        title={t.total.title}
        value={formatAmount(monthlyCents)}
        caption={t.total.caption(runningCount)}
      />
      <SearchableList
        items={charges}
        searchText={(c) => [c.label, c.supplier]}
        label={t.searchLabel}
        placeholder={t.search}
        noResult={t.noResult}
        views={views}
        action={add}
        empty={<EmptyNote>{empty}</EmptyNote>}
      >
        {(visible) => (
          <RecurringTable
            charges={visible}
            targets={targets}
            canManage={canManage}
            today={today}
          />
        )}
      </SearchableList>
    </div>
  );
}
