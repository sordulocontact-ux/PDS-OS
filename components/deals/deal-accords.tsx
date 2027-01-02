import { ProgressBar } from "@/components/ui/progress-bar";
import type { ProjectDealCounts } from "@/lib/deals/project-groups";
import { pdsMic as t } from "@/lib/i18n/fr/pds-mic";

/** « 4 accords sur 7 » and its small bar, over the deals still running: on
 * a project's heading, under the deals of a list or a project. */
export function DealAccords({ counts }: { counts: ProjectDealCounts }) {
  const running = counts.total - counts.stopped;
  if (running <= 0) return null;
  return (
    <span className="flex items-center gap-2.5 text-[color:var(--text-secondary)]">
      {t.agreedOf(counts.agreed, running)}
      {/* The words say it: the bar only shows it. */}
      <span aria-hidden className="w-10 shrink-0">
        <ProgressBar
          value={counts.agreed}
          max={running}
          label={t.agreedOf(counts.agreed, running)}
          tone="success"
          size="sm"
        />
      </span>
    </span>
  );
}
