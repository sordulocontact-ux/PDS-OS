"use client";

import { IconPlus } from "nucleo-sharp-essential";

import { TermCustomForm } from "@/components/deals/term-custom-form";
import { DialogButton } from "@/components/ui/dialog-button";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealTerms;

/**
 * « Ajouter un terme » of the section « Négociation » (proto « Parcours
 * d'un deal » v5, `recapSec`): in contour beside the section's title, it
 * opens the fiche « Ajouter un terme » (TermCustomForm). For whoever writes
 * the deal.
 */
export function TermAddButton({ dealId }: { dealId: string }) {
  return (
    <DialogButton
      label={t.custom.add}
      icon={IconPlus}
      variant="outline"
      size="sm"
      title={t.custom.title}
    >
      {(close) => <TermCustomForm dealId={dealId} onDone={close} />}
    </DialogButton>
  );
}
