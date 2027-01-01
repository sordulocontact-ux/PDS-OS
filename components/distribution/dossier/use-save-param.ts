"use client";

import { useDossierTry } from "@/components/distribution/dossier/dossier-try";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { updateDistributionParams } from "@/lib/distribution/params-actions";
import type { ParamKey, ParamsData } from "@/lib/distribution/params-view";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.params;

type Patch = Parameters<typeof updateDistributionParams>[0]["patch"];

/**
 * Saves one parameter of the delivery file as it is filled, known to
 * « Envoyer » until it is answered (`saving`). `run` shows its toast and keeps
 * its refusal; `write` is for a control that does it itself (SavedTextArea).
 */
export function useSaveParam(data: ParamsData, field: ParamKey) {
  const { saving } = useDossierTry();
  const submit = useWriteSubmit(undefined, t.done[field]);
  const write = async (patch: Patch) => {
    const key = `param:${field}`;
    saving?.current.add(key);
    try {
      return await updateDistributionParams(
        { projectId: data.projectId, releaseId: data.releaseId, patch },
        t.done[field],
      );
    } finally {
      saving?.current.delete(key);
    }
  };
  return {
    pending: submit.pending,
    error: submit.error,
    write,
    run: (patch: Patch) => submit.run(() => write(patch)),
  };
}
