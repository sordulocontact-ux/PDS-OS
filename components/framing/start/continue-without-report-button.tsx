"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { startFramingWithPo } from "@/lib/framing/actions/start";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingJourney };

/**
 * « Continuer sans le compte rendu », beside « Réessayer » when the framing
 * exchange is recorded but its report failed: the Cadrage goes on with PO
 * (startFramingWithPo: starts the stage if needed, opens « Les 6
 * dimensions »). Nothing is lost: the transcript stays in Notes, and the
 * report can still be relaunched from « Démarrer le cadrage ».
 */
export function ContinueWithoutReportButton({
  projectId,
}: {
  projectId: string;
}) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() => start(() => startFramingWithPo(projectId))}
    >
      {fr.framingJourney.start.continueWithoutReport}
    </Button>
  );
}
