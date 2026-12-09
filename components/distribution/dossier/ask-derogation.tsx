"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { askDistributionDerogation } from "@/lib/distribution/derogation-request-actions";
import type { DerogationScope } from "@/lib/distribution/validation";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.derogation.request;

/**
 * « Demander une dérogation à Claire Morel », where a cause only the
 * direction can let through stops the sending (audit du 04/12/2026, D-B2:
 * « demandez-la » had no button). Once asked, the line says so: the
 * request itself shows with the step's blockers, « Lever le blocage » for
 * both.
 */
export function AskDerogation({
  projectId,
  releaseId,
  scopes,
  direction,
  asked,
}: {
  projectId: string;
  releaseId: string | null;
  scopes: DerogationScope[];
  direction: string;
  asked: boolean;
}) {
  const submit = useWriteSubmit(() => undefined, t.done(direction));
  if (asked)
    return (
      <p className="text-body-sm text-[color:var(--text-secondary)]">
        {t.asked(direction)}
      </p>
    );
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={submit.pending}
        onClick={() =>
          submit.run(() =>
            askDistributionDerogation({ projectId, releaseId, scopes }),
          )
        }
      >
        {t.button(direction)}
      </Button>
      <FormMessage kind="error">{submit.error}</FormMessage>
    </>
  );
}
