"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  prepareNextDossier,
  submitDossier,
} from "@/lib/distribution/dossier-actions";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";

const fr = { distributionJourney };

const t = fr.distributionJourney.dossier;

/** « Soumettre la Vn à Claire Morel »: refused in words while the
 * Préparation blocks (the server checks with the same rule). */
export function SubmitDossier({
  projectId,
  number,
  validator,
  blocked,
}: {
  projectId: string;
  number: number;
  validator: string;
  // The Préparation blocks: said at the click, never a disabled button.
  blocked: boolean;
}) {
  const releaseId = useDistributionRelease();
  const [refusal, setRefusal] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(
    () => {},
    t.submitted(number, validator),
  );
  return (
    <div className="flex flex-col gap-2.5 modern:gap-2">
      <FormMessage kind="error">{refusal ?? error}</FormMessage>
      <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
        {t.submitNote(validator)}
      </p>
      <div>
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => {
            if (blocked) return setRefusal(t.notReady);
            setRefusal(null);
            run(() =>
              submitDossier({ projectId, releaseId, number, validator }),
            );
          }}
        >
          {t.submit(number, validator)}
        </Button>
      </div>
    </div>
  );
}

/** « Préparer la Vn » after a correction at the source (CA13). */
export function PrepareNext({
  projectId,
  number,
  proposal,
  modules,
}: {
  projectId: string;
  number: number;
  proposal: string;
  // The modules that changed: only their checks are to redo.
  modules?: string[];
}) {
  const releaseId = useDistributionRelease();
  const [note, setNote] = useState(proposal);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(() => {}, t.prepared(number));
  return (
    <div className="flex flex-col gap-2.5 modern:gap-2">
      <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
        {t.prepareBody(number - 1)}
      </p>
      <TextareaField
        name="prepare-note"
        label={t.prepareNote}
        required
        rows={2}
        maxLength={1000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        error={missing ? t.prepareNoteRequired : undefined}
      />
      <FormMessage kind="error">{error}</FormMessage>
      <div>
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => {
            const lacking = !note.trim();
            setMissing(lacking);
            if (!lacking)
              run(() =>
                prepareNextDossier({
                  projectId,
                  releaseId,
                  number,
                  note: note.trim(),
                  modules,
                }),
              );
          }}
        >
          {t.prepare(number)}
        </Button>
      </div>
    </div>
  );
}
