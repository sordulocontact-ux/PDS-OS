"use client";

import { FormMessage } from "@/components/auth/form-message";
import {
  dossierAnchor,
  useDossierTry,
} from "@/components/distribution/dossier/dossier-try";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { submitDossier } from "@/lib/distribution/dossier-actions";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const doc = fr.distributionJourney.doc;

/**
 * « Envoyer la Vn à Claire Morel » at the foot of the dossier (audit du
 * 04/12/2026): the sending confirms the parameters and freezes them, so
 * « Confirmer les paramètres » is gone (submitDossier confirms, then
 * submits: same refusals). What is still missing turns red in its own place
 * after the click, counted here, the focus on the first; the button is
 * never disabled for it. `beside`: « Demander une dérogation à … ».
 */
export function SendDossier({
  projectId,
  number,
  validator,
  beside,
  besideAlways = false,
}: {
  projectId: string;
  number: number;
  validator: string;
  beside?: React.ReactNode;
  // Shown before a try too (otherwise only once a try found gaps).
  besideAlways?: boolean;
}) {
  const releaseId = useDistributionRelease();
  const { tried, setTried, missing, saving } = useDossierTry();
  const { pending, error, run } = useWriteSubmit(
    () => setTried(false),
    doc.sent(number, validator),
  );
  const gaps = Object.keys(missing);
  const blockers = gaps.some((k) => k.startsWith("blocker:"));
  return (
    <div className="flex flex-col gap-2.5">
      {tried && gaps.length > 0 && (
        <FormMessage kind="error">
          {fr.distributionJourney.params.missing(gaps.length)}
          {blockers ? ` ${doc.derogable}` : ""}
        </FormMessage>
      )}
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => {
            setTried(true);
            const lacking = gaps.filter((k) => !saving?.current.has(k));
            if (lacking.length > 0) {
              requestAnimationFrame(() => {
                const first = document.getElementById(
                  dossierAnchor(lacking[0]),
                );
                first?.scrollIntoView({ block: "center" });
                first
                  ?.querySelector<HTMLElement>("button, input, [tabindex]")
                  ?.focus({ preventScroll: true });
              });
              return;
            }
            run(() =>
              submitDossier({ projectId, releaseId, number, validator }),
            );
          }}
        >
          {doc.send(number, validator)}
        </Button>
        {(besideAlways || (tried && gaps.length > 0)) && beside}
      </div>
    </div>
  );
}
