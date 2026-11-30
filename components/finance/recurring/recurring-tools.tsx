import { SegmentedLinks } from "@/components/ui/segmented-control";
import { routes } from "@/lib/auth/redirects";
import { recurringHref } from "@/lib/finance/spend-links";
import { financeRecurring as t } from "@/lib/i18n/fr/finance-recurring";
import { viewHref } from "@/lib/ui/view-href";

export const STOPPED_VIEW = "arretees";

/** « En cours · Arrêtées » of the « Récurrentes » view, when some charge is
 * stopped. */
export function RecurringStateViews({ showStopped }: { showStopped: boolean }) {
  return (
    <SegmentedLinks
      label={t.views.label}
      options={[
        {
          key: "running",
          href: recurringHref(),
          label: t.views.running,
          current: !showStopped,
        },
        {
          key: "stopped",
          href: viewHref(routes.financeSpends, { vue: STOPPED_VIEW }),
          label: t.views.stopped,
          current: showStopped,
        },
      ]}
    />
  );
}
