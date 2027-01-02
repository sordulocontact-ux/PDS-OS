"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FilePickField } from "@/components/ui/file-pick-field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { todayInParis } from "@/lib/contracts/types";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { formalityStep } from "@/lib/legal/formalities/step-actions";

import { isProofPdf, uploadProof } from "./upload-proof";

const fr = { legalBulletin, legalFormalities };

const t = fr.legalFormalities.page;

/** « Enregistrer le dépôt » (JUR-03): its day (often noted after, Sacha
 * 02/01/2027), the deposit receipt, a PDF, and a note. Déposé n'est pas enregistré: the SACEM answers later. */
export function DepositForm({
  projectId,
  formalityId,
  onDone,
}: {
  projectId: string;
  formalityId: string;
  onDone: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const today = todayInParis(new Date());
  const [on, setOn] = useState(today);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(onDone, fr.legalFormalities.transitions.submit);
  const dayWrong = !on || on > today;
  const fileError = tried && !isProofPdf(file) ? t.proofMissing : null;

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (dayWrong || !isProofPdf(file)) return;
        submit.run(async () => {
          const up = await uploadProof(formalityId, file);
          if (!up.ok) return up;
          return formalityStep(
            projectId,
            formalityId,
            "submit",
            note,
            up.path,
            on,
          );
        });
      }}
    >
      <Field
        name={`${formalityId}-deposit-on`}
        type="date"
        label={fr.legalBulletin.deposit.on}
        aria-required
        max={today}
        value={on}
        error={
          tried && dayWrong ? fr.legalBulletin.deposit.onMissing : undefined
        }
        onChange={(event) => setOn(event.target.value)}
      />
      <FilePickField
        id={`${formalityId}-deposit`}
        label={t.submitFile}
        hint={t.proofHint}
        chosenLabel={t.proofChosen}
        file={file}
        error={fileError}
        onFile={setFile}
      />
      <TextareaField
        name={`${formalityId}-deposit-note`}
        label={t.submitProof}
        rows={2}
        maxLength={2000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <FormMessage kind="error">{submit.error}</FormMessage>
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
