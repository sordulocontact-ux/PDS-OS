"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { keepReceivedMaster } from "@/lib/master-workflow/title-start-actions";

const fr = { masterReceived };

/** « Garder le master reçu »: a step reopened by mistake, undone while the
 * workflow has nothing for the title yet. */
export function KeepReceivedButton({
  projectId,
  masterId,
}: {
  projectId: string;
  masterId: string;
}) {
  const submit = useWriteSubmit(undefined, fr.masterReceived.reopen.kept);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={submit.pending}
        aria-busy={submit.pending || undefined}
        onClick={() =>
          submit.run(() => keepReceivedMaster({ projectId, masterId }))
        }
      >
        {fr.masterReceived.reopen.keep}
      </Button>
      <FormMessage kind="error">{submit.error}</FormMessage>
    </>
  );
}
