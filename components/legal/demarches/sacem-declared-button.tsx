"use client";

import { Button } from "@/components/ui/button";
import { useLegalAction } from "@/components/legal/use-legal-action";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { markThirdPartySacemDone } from "@/lib/legal/confirmation/actions";

const fr = { legalDemarches };

/** « Marquer comme déclarée »: the third party who declares the title said
 * it is done; the step closes (audit du 29/11/2026). */
export function SacemDeclaredButton({
  projectId,
  masterId,
  thirdParty,
}: {
  projectId: string;
  masterId: string;
  thirdParty: string | null;
}) {
  const t = fr.legalDemarches.sacemDeclared;
  const { pending, run } = useLegalAction({ refresh: true });
  return (
    <Button
      type="button"
      className="self-start"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() =>
        run(() => markThirdPartySacemDone({ projectId, masterId, thirdParty }))
      }
    >
      {pending ? t.pending : t.label}
    </Button>
  );
}
