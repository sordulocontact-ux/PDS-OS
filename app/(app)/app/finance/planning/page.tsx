import { FormMessage } from "@/components/auth/form-message";
import { FinanceFrame } from "@/components/finance/finance-frame";
import { PlanningBoard } from "@/components/finance/planning/planning-board";
import { PlanningTotals } from "@/components/finance/planning/planning-totals";
import { TreasuryCalendar } from "@/components/finance/treasury-calendar";
import { CalendarToolbar, periodLabel } from "@/components/ui/calendar-toolbar";
import { ToneCallout } from "@/components/ui/tone-callout";
import { can } from "@/lib/auth/access";
import { requirePermission } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { asMonth, planningDays } from "@/lib/finance/planning";
import { addDays, computeTreasury } from "@/lib/finance/treasury";
import { loadSpends } from "@/lib/finance/spend-queries";
import { loadTreasury } from "@/lib/finance/treasury-queries";
import { financePlanning as t } from "@/lib/i18n/fr/finance-planning";
import { treasury as treasuryText } from "@/lib/i18n/fr/treasury";
import { daysBetween, parisPlace, periodOf } from "@/lib/utils/calendar-period";
import { formatDay } from "@/lib/utils/day";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: t.title };

// The forecast reads at least as far as the overview's default (its low
// point is the same), up to the end of the grid shown, never past six months.
const MIN_DAYS = 90;
const MAX_DAYS = 180;

const LIST = "liste";

const monthHref = (date: string | null, list = false) => {
  const query = new URLSearchParams({
    ...(date ? { mois: date.slice(0, 7) } : {}),
    ...(list ? { vue: LIST } : {}),
  }).toString();
  return query ? `${routes.financePlanning}?${query}` : routes.financePlanning;
};

/**
 * Finance › Planning (Sacha 15/11/2026: « un vrai planning, un vrai
 * calendrier », as Midday): the month (?mois=YYYY-MM) as a grid, each day
 * with its moves, the balance at its end when it moves, the day the
 * balance goes under the reserve and the forecast's low point. Past days
 * show the real (receipts, spends paid), today and after the forecast,
 * everything read from `computeTreasury`. A day opens in the side sheet, and
 * so does each of its moves' records, without leaving the page. Who writes
 * Finance adds an income or a spend on any day and drags a move still to
 * come to another (Ibé, 30/11/2026). « Liste »
 * (?vue=liste): the month's moves to come one by one, with the balance after
 * each, Trésorerie's former calendar (Sacha 30/11/2026).
 */
export default async function FinancePlanningPage({
  searchParams,
}: PageProps<"/app/finance/planning">) {
  const today = parisPlace(new Date()).day;
  const [access, params] = await allInOrder([
    requirePermission("read_finance"),
    searchParams,
  ]);
  const month = asMonth(params.mois) ?? today.slice(0, 7);
  const list = params.vue === LIST;
  const period = periodOf("month", `${month}-01`);
  const gridEnd = period.days[period.days.length - 1];
  const horizon = Math.min(
    Math.max(daysBetween(today, gridEnd), MIN_DAYS),
    MAX_DAYS,
  );
  const until = addDays(today, horizon);
  const [data, spends] = await allInOrder([loadTreasury(until), loadSpends()]);
  const treasury = computeTreasury({ ...data, today, horizon });
  const days = planningDays({
    month,
    today,
    treasury,
    incomes: data.incomes,
    paid: data.paid,
    engines: data.engines,
    spends: spends.spends,
  });
  const lastDay = days[days.length - 1].day;
  // Where who writes Finance writes (its proofs, its new moves).
  const manageIn = can(access, "manage_finance")
    ? (access.organizationId ?? undefined)
    : undefined;
  // What a move's sheet reads, in the grid as in the list.
  const records = {
    spends: spends.spends,
    incomes: data.incomes,
    targets: data.targets,
    today,
    proofIn: manageIn,
  };

  return (
    <FinanceFrame section="planning">
      {(data.error || spends.error) && (
        <FormMessage kind="error">{treasuryText.loadError}</FormMessage>
      )}
      <CalendarToolbar
        period={period}
        hrefOf={(_, date) => monthHref(date, list)}
        modes={false}
        summary={<PlanningTotals days={days} />}
        views={{
          label: t.views.label,
          options: [
            {
              href: monthHref(`${month}-01`),
              label: t.views.month,
              current: !list,
            },
            {
              href: monthHref(`${month}-01`, true),
              label: t.views.list,
              current: list,
            },
          ],
        }}
      />
      {!treasury ? (
        <ToneCallout tone="info">{t.noStatement}</ToneCallout>
      ) : (
        lastDay > until && (
          <ToneCallout tone="neutral">
            {t.beyond(formatDay(until, { weekday: false }))}
          </ToneCallout>
        )
      )}
      {list ? (
        treasury && (
          <TreasuryCalendar
            events={treasury.events.filter((e) => e.day.startsWith(month))}
            reserveCents={treasury.reserveCents}
            data={records}
          />
        )
      ) : (
        <PlanningBoard
          monthName={periodLabel(period)}
          cells={period.days}
          days={days}
          today={today}
          data={records}
          // Who writes Finance adds on a day and moves what may move.
          manage={
            manageIn
              ? { organizationId: manageIn, ownerId: access.personId }
              : undefined
          }
        />
      )}
    </FinanceFrame>
  );
}
