"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legal } from "@/lib/i18n/fr/legal";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { addBorrowing } from "@/lib/legal/formalities/step-actions";

const fr = { legal, legalBulletin };

const t = fr.legalBulletin.borrowing;

/** A work the title borrows from, declared from its bulletin: it joins the
 * Juridique's authorisations to obtain. */
export function BorrowingForm({
  projectId,
  masterId,
  formalityId,
  warning,
  onDone,
}: {
  projectId: string;
  masterId: string;
  formalityId: string;
  // A version was generated: what becomes of it.
  warning: string | null;
  onDone: () => void;
}) {
  const [work, setWork] = useState("");
  const [author, setAuthor] = useState("");
  const [element, setElement] = useState("");
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(onDone, t.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!work.trim() || !element) return;
        submit.run(() =>
          addBorrowing({
            projectId,
            masterId,
            formalityId,
            element,
            work,
            author,
          }),
        );
      }}
    >
      {warning && <FormMessage kind="info">{warning}</FormMessage>}
      <FormRows>
        <Field
          name={`${formalityId}-borrowed-work`}
          label={t.work}
          aria-required
          autoFocus
          maxLength={300}
          value={work}
          error={tried && !work.trim() ? t.workMissing : undefined}
          onChange={(e) => setWork(e.target.value)}
        />
        <OptionSelect
          name={`${formalityId}-borrowed-element`}
          label={t.element}
          required
          items={fr.legal.intake.facts.elements}
          error={tried && !element ? t.elementMissing : undefined}
          onValueChange={setElement}
        />
        <Field
          name={`${formalityId}-borrowed-author`}
          label={t.author}
          maxLength={300}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </FormRows>
      <FormMessage kind="error">{submit.error}</FormMessage>
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
