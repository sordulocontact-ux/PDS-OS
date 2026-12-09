"use client";

import { useRef, useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FilePickField } from "@/components/ui/file-pick-field";
import { useFormLayout } from "@/components/ui/form-layout";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { todayInParis } from "@/lib/insights/dates";
import { invoices } from "@/lib/i18n/fr/invoices";
import { openProofSlot, payInvoice } from "@/lib/invoices/actions";
import { createClient } from "@/lib/supabase/client";

const fr = { invoices };

const t = fr.invoices.team;
const MIMES = ["application/pdf", "image/png", "image/jpeg"] as const;
type Mime = (typeof MIMES)[number];

const mimeOf = (file: File): Mime | null =>
  MIMES.find((m) => m === file.type) ??
  (/\.pdf$/i.test(file.name)
    ? "application/pdf"
    : /\.png$/i.test(file.name)
      ? "image/png"
      : /\.jpe?g$/i.test(file.name)
        ? "image/jpeg"
        : null);

/** « Marquer comme payée » (proto, direction), in its dialog: the transfer
 * made from PDS's bank, its date and its proof. PDS OS pays nothing
 * itself. */
export function PayForm({
  projectId,
  invoiceId,
  receivedOn,
  onCancel,
}: {
  projectId: string;
  invoiceId: string;
  // "YYYY-MM-DD": no transfer before the invoice arrived.
  receivedOn: string;
  // In a modal: its « Annuler ».
  onCancel?: () => void;
}) {
  const root = useRef<HTMLFormElement>(null);
  const rows = useFormLayout() === "rows";
  const [paidOn, setPaidOn] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(() => undefined, t.paid);
  const today = todayInParis();
  const dateError = !paidOn
    ? t.paidOnMissing
    : paidOn > today || paidOn < receivedOn
      ? t.paidOnInvalid
      : undefined;
  const proofError = !proof || !mimeOf(proof) ? t.proofMissing : undefined;

  function send() {
    setTried(true);
    if (dateError || proofError || !proof) {
      requestAnimationFrame(() =>
        root.current
          ?.querySelector<HTMLElement>(
            '[aria-invalid="true"], input[type=file]',
          )
          ?.focus(),
      );
      return;
    }
    const mime = mimeOf(proof)!;
    submit.run(async () => {
      const slot = await openProofSlot(invoiceId, proof.name);
      if (!slot.ok) return slot;
      const { error } = await createClient()
        .storage.from("project-invoices")
        .upload(slot.path, proof, { contentType: mime, upsert: false });
      if (error) return { ok: false, error: fr.invoices.errors.upload_missing };
      return payInvoice(projectId, invoiceId, {
        paidOn,
        path: slot.path,
        fileName: proof.name,
        mime,
      });
    });
  }

  return (
    <form
      ref={root}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <FormRows>
        <div className={rows ? undefined : "max-w-60"}>
          <Field
            name={`paid-on-${invoiceId}`}
            type="date"
            label={t.paidOn}
            aria-required
            max={today}
            min={receivedOn}
            value={paidOn}
            error={tried ? dateError : undefined}
            onChange={(e) => setPaidOn(e.target.value)}
          />
        </div>
        <FilePickField
          id={`payment-proof-${invoiceId}`}
          label={`${t.proof} *`}
          hint={t.proofHint}
          chosenLabel={t.proofChosen}
          file={proof}
          error={tried ? proofError : null}
          onFile={setProof}
        />
      </FormRows>
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      {onCancel ? (
        <DialogFormActions
          pending={submit.pending}
          submitLabel={t.pay}
          onCancel={onCancel}
        />
      ) : (
        <Button className="self-start" type="submit" disabled={submit.pending}>
          {t.pay}
        </Button>
      )}
    </form>
  );
}
