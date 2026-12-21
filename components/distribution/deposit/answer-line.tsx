"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { ProofPick } from "@/components/distribution/deposit/proof-pick";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { declareAnswers } from "@/lib/distribution/declare-actions";
import {
  isDeclarationSource,
  type DeclarationSource,
  type OrchardAnswer,
} from "@/lib/distribution/tracking";
import { removeProof, uploadProof } from "@/lib/distribution/upload-proof";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.deposit;
const o = fr.distributionJourney.orchard;

/**
 * The next answer of The Orchard, a line under the deposit (audit du
 * 04/12/2026, lot 8: no frieze in the frieze any more): « Noter sa
 * réponse » opens its date (today), where it was learnt and its proof on
 * the line; « Enregistrer » declares it (declare_distribution_answers),
 * never deduced. The following one becomes the next line.
 */
export function AnswerLine({
  projectId,
  organizationId,
  kind,
  today,
}: {
  projectId: string;
  organizationId: string;
  kind: OrchardAnswer;
  today: string;
}) {
  const releaseId = useDistributionRelease();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(today);
  const [source, setSource] = useState<DeclarationSource | "">("");
  const [file, setFile] = useState<File | null>(null);
  const submit = useWriteSubmit(() => {
    setOpen(false);
    setFile(null);
  }, o.answerSaved[kind]);
  const label = t.answers[kind];
  if (!open)
    return (
      <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span className="text-[color:var(--text-secondary)]">{label}</span>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          {t.note}
        </Button>
      </li>
    );
  return (
    <li className="flex flex-col gap-3 bg-[color:var(--surface-soft)] px-4 py-3">
      <b className="font-semibold">{label}</b>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          name={`answer-${kind}`}
          type="date"
          label={t.date}
          value={date}
          max={today}
          onChange={(e) => setDate(e.target.value)}
        />
        <OptionSelect
          name={`answer-source-${kind}`}
          label={fr.distribution.tracking.source}
          items={fr.distribution.tracking.sources}
          onValueChange={(value) =>
            setSource(isDeclarationSource(value) ? value : "")
          }
        />
      </div>
      <ProofPick
        label={t.proof}
        drop={t.proofDrop}
        hint={t.proofHint}
        file={file}
        onFile={setFile}
      />
      <FormMessage kind="error">{submit.error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
          {fr.distributionJourney.params.cancel}
        </Button>
        <Button
          size="sm"
          disabled={submit.pending}
          aria-busy={submit.pending || undefined}
          onClick={() =>
            submit.run(async () => {
              let proof = { path: "", name: "" };
              if (file) {
                const up = await uploadProof({
                  organizationId,
                  projectId,
                  file,
                });
                if ("error" in up) return { ok: false, error: up.error };
                proof = up;
              }
              const result = await declareAnswers({
                projectId,
                releaseId,
                source,
                items: [
                  {
                    kind,
                    declaredOn: date || today,
                    proofPath: proof.path,
                    proofName: proof.name,
                  },
                ],
              });
              if (!result.ok && proof.path) await removeProof(proof.path);
              return result;
            })
          }
        >
          {o.save}
        </Button>
      </div>
    </li>
  );
}
