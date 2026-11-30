import { IconArrowDottedRotateAnticlockwise } from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

/** « Charges récurrentes »: the way from Finance › Dépenses to its
 * recurring charges, an outline button among the list's tools. */
export function RecurringLink() {
  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={<ViewLink href={routes.financeRecurring} />}
    >
      <IconArrowDottedRotateAnticlockwise
        aria-hidden
        data-icon="inline-start"
      />
      {financeRecurring.link}
    </Button>
  );
}
