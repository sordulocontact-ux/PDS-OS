import {
  DataTableGroupCell,
  DataTableGroupFold,
  DataTableGroupRow,
} from "@/components/ui/data-table";
import { ProgressBar } from "@/components/ui/progress-bar";
import { routes } from "@/lib/auth/redirects";
import type { DealProjectHead } from "@/lib/deals/list-groups";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { formatShortDate } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const fr = { pdsMic };

/**
 * A project's heading in the Deals list (PDS MIC, Ibé 02/12/2026), laid on
 * the table's columns so it reads as a line of it (Sacha 09/12/2026): its
 * name (its page when the reader sees it), folding its deals; under
 * « Étape » its accords over its deals still running, under « Échéance »
 * the date they are due by while one waits (in red once passed). The deals
 * stopped right after the name. On a phone, where those columns leave,
 * under the name. `project` and `assignee`: whether the table shows these
 * columns.
 */
export function DealProjectGroupRow({
  head,
  open,
  onToggle,
  project,
  assignee,
}: {
  head: DealProjectHead;
  open: boolean;
  onToggle: () => void;
  project: boolean;
  assignee: boolean;
}) {
  const t = fr.pdsMic;
  const { agreed, stopped, total } = head.counts;
  const running = total - stopped;
  const accords = running > 0 && (
    <span className="flex items-center gap-2.5 text-[color:var(--text-secondary)]">
      {t.agreedOf(agreed, running)}
      {/* The words say it: the bar only shows it. */}
      <span aria-hidden className="w-10 shrink-0">
        <ProgressBar
          value={agreed}
          max={running}
          label={t.agreedOf(agreed, running)}
          tone="success"
          size="sm"
        />
      </span>
    </span>
  );
  const due = head.dueOn && (
    <span
      className={cn("text-caption", head.overdue && "font-medium text-error")}
    >
      {head.overdue
        ? t.groupOverdue(formatShortDate(head.dueOn))
        : t.groupDueOn(formatShortDate(head.dueOn))}
    </span>
  );
  return (
    <DataTableGroupRow>
      <DataTableGroupCell fill>
        <DataTableGroupFold
          label={head.title ?? t.noProject}
          href={
            head.projectId && head.visible
              ? routes.project(head.projectId)
              : null
          }
          open={open}
          onToggle={onToggle}
          aside={
            <>
              {stopped > 0 && (
                <span className="text-[color:var(--text-tertiary)]">
                  {t.counts.stopped(stopped)}
                </span>
              )}
              {(accords || due) && (
                <span className="flex flex-wrap items-center gap-x-4 gap-y-1 max-sm:w-full max-sm:pl-5.5 md:hidden">
                  <span className="sm:hidden">{accords}</span>
                  {due}
                </span>
              )}
            </>
          }
        />
      </DataTableGroupCell>
      {project && <DataTableGroupCell hideBelow="lg" />}
      <DataTableGroupCell hideBelow="xl" className="w-40" />
      <DataTableGroupCell hideBelow="sm">{accords}</DataTableGroupCell>
      <DataTableGroupCell hideBelow="md" fill>
        {due}
      </DataTableGroupCell>
      {assignee && <DataTableGroupCell hideBelow="lg" fill />}
    </DataTableGroupRow>
  );
}
