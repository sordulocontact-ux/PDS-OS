"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { remindSplitLink } from "@/lib/legal/splits/remind-actions";

const fr = { legalSplits };

/** « Relancer par e-mail » a person who has not answered (spec PDS of
 * 15/12/2026, § 8): PDS OS e-mails the same link again, nothing else
 * changes. Why it cannot (no address, already reminded within 24 h) is said
 * under it, never by disabling it. */
export function RemindSplitButton({
  projectId,
  confirmationId,
  name,
}: {
  projectId: string;
  confirmationId: string;
  name: string;
}) {
  const t = fr.legalSplits.remind;
  const { pending, error, run } = useWriteSubmit(undefined, t.done(name));
  return (
    <div className="flex flex-col items-end gap-1.5">
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => run(() => remindSplitLink(projectId, confirmationId))}
      >
        {pending ? t.pending : t.label}
      </Button>
      <FormMessage kind="error">{error}</FormMessage>
    </div>
  );
}
