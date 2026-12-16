"use client";

import { useLegalAction } from "@/components/legal/use-legal-action";
import { Button } from "@/components/ui/button";
import { legal } from "@/lib/i18n/fr/legal";
import { markFicheSent } from "@/lib/legal/forms/actions";

const fr = { legal };

/** « Marquer la fiche comme envoyée »: the one filled button of the fiche's
 * link's row, with its gestures (Ibé, 09/12/2026,
 * B2: it was alone, far from the link). The fiche's page holds the link;
 * PDS OS does not send it, the sender says so here. */
export function FicheMarkSent({
  projectId,
  formId,
}: {
  projectId: string;
  formId: string;
}) {
  const { pending, run } = useLegalAction();
  return (
    <Button
      size="sm"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() => run(() => markFicheSent(projectId, formId))}
    >
      {fr.legal.panels.fiche.markSent}
    </Button>
  );
}
