import { EMPTY_CELL } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { awaitsAccord } from "@/lib/deals/project-groups";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { formatShortDate } from "@/lib/release/format";
import { overdueTone } from "@/lib/ui/state-tones";

const fr = { deals };

type Due = { on: string; alert: boolean; label: string };

/** A deal's dates: its follow-up (due once its day has come), its
 * reminder, the date its negotiator answers by (passed: late, until its
 * accord). */
function datesOf(
  deal: Deal,
  today: string,
  projectDueOn?: string | null,
): Due[] {
  const t = fr.deals.table;
  const out: Due[] = [];
  if (deal.followUpOn && !isClosedStage(deal.stage)) {
    const day = formatShortDate(deal.followUpOn);
    const alert = deal.followUpOn <= today;
    out.push({
      on: deal.followUpOn,
      alert,
      label: !alert
        ? t.followUpOn(day)
        : deal.nextAction
          ? t.on(deal.nextAction, day)
          : t.followUpDue(day),
    });
  }
  if (deal.nextAction && deal.nextActionOn)
    out.push({
      on: deal.nextActionOn,
      alert: false,
      label: t.on(deal.nextAction, formatShortDate(deal.nextActionOn)),
    });
  // Its own date limit, else its project's (a row outside its project's
  // heading, which says it otherwise).
  const dueOn = deal.dueOn ?? projectDueOn ?? null;
  if (dueOn && awaitsAccord(deal)) {
    const alert = dueOn < today;
    const day = formatShortDate(dueOn);
    out.push({
      on: dueOn,
      alert,
      label: alert ? t.dueOverdue(day) : t.dueOn(day),
    });
  }
  return out.sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0));
}

/** The date a deal's « Échéance » cell sorts on: its nearest one. */
export const dealDueSort = (
  deal: Deal,
  today: string,
  projectDueOn?: string | null,
) => datesOf(deal, today, projectDueOn)[0]?.on ?? "";

/** What comes next on a deal, one date (04/12/2026: the PDS MIC's date
 * limit joined the reminder rather than adding a column): a late one first
 * (in red), else the nearest, else a reminder without a date.
 * `projectDueOn`: the date its project's accords are due by, for a deal
 * without its own outside its project's heading. */
export function DealDueCell({
  deal,
  today,
  projectDueOn,
}: {
  deal: Deal;
  today: string;
  projectDueOn?: string | null;
}) {
  const dates = datesOf(deal, today, projectDueOn);
  const due = dates.find((d) => d.alert) ?? dates[0];
  if (due?.alert)
    return (
      <StatusBadge tone={overdueTone} size="sm">
        {due.label}
      </StatusBadge>
    );
  const label = due?.label ?? deal.nextAction;
  if (!label) return <>{EMPTY_CELL}</>;
  return <span className="line-clamp-2 whitespace-normal">{label}</span>;
}
