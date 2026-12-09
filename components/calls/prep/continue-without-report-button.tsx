"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { callPrep } from "@/lib/i18n/fr/call-prep";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { callPrep };

/**
 * « Continuer sans le compte rendu », beside « Réessayer » when an
 * exchange's transcription or report failed (PlannedCallInPlace
 * `fallback`), in every module: `go` is the module's own way on without the
 * exchange (a Server Action bound to the project: start the Cadrage, the
 * Stratégie, the Direction créative directly…), then `href` opens the
 * module's next screen when the action does not redirect by itself. Nothing
 * is lost: the transcript stays in Notes and « Réessayer » stays offered.
 */
export function ContinueWithoutReportButton({
  go,
  href,
}: {
  go: () => Promise<WriteResult | void>;
  href?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      aria-busy={pending || undefined}
      onClick={() =>
        !pending &&
        start(async () => {
          const result = await go();
          if (result && !result.ok) {
            toast.error(result.error);
            return;
          }
          if (href) router.push(href);
        })
      }
    >
      {fr.callPrep.planned.continueWithoutReport}
    </Button>
  );
}
