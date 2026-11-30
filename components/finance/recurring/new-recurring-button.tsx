"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { RecurringDialog } from "@/components/finance/recurring/recurring-dialog";
import { Button } from "@/components/ui/button";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

const fr = { financeRecurring };

/** « Nouvelle charge récurrente »: the button of Finance › Dépenses ›
 * Récurrentes and of its empty state. */
export function NewRecurringButton({ targets }: { targets: FinanceTarget[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}>
        <IconPlus aria-hidden data-icon="inline-start" />
        {fr.financeRecurring.new}
      </Button>
      {open && (
        <RecurringDialog
          open
          onOpenChange={setOpen}
          charge={null}
          targets={targets}
        />
      )}
    </>
  );
}
