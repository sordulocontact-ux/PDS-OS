"use client";

import { IconPlus } from "nucleo-sharp-essential";

import { TermCustomForm } from "@/components/deals/term-custom-form";
import { DialogButton } from "@/components/ui/dialog-button";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealTerms;

/**
 * « Ajouter un terme », under the list of the terms (Sacha 17/12/2026: one
 * place to add one, where the list ends): in contour, it opens « Ajouter un
 * terme » (TermCustomForm) in the centred modal, as a term's own form. For
 * whoever writes the deal.
 */
export function TermAddButton({ dealId }: { dealId: string }) {
  return (
    <DialogButton
      label={t.custom.add}
      icon={IconPlus}
      variant="outline"
      size="sm"
      title={t.custom.title}
      compact
    >
      {(close) => <TermCustomForm dealId={dealId} onDone={close} />}
    </DialogButton>
  );
}
