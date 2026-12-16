"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { DialogButton } from "@/components/ui/dialog-button";
import { FilePickField } from "@/components/ui/file-pick-field";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { Button } from "@/components/ui/button";
import { ReasonForm } from "@/components/ui/reason-form";
import { uploadActivationFile } from "@/lib/activations/files/upload";
import type { InfluenceData } from "@/lib/activations/influence/queries";
import {
  advancePayment,
  savePayment,
} from "@/lib/activations/influence/payment-actions";
import type { ActivationScope } from "@/lib/activations/types";
import { activationInfluence } from "@/lib/i18n/fr/activation-influence";
import { activationWork } from "@/lib/i18n/fr/activation-work";
import { activations } from "@/lib/i18n/fr/activations";

const fr = { activations, activationWork, activationInfluence };

const t = fr.activationInfluence.payment;
type Payment = InfluenceData["payments"][number];
const STATUSES = Object.keys(t.statuses) as (keyof typeof t.statuses)[];

function PaymentForm({
  scope,
  targetId,
  payment,
  onDone,
}: {
  scope: ActivationScope;
  targetId: string;
  payment: Payment | null;
  onDone: () => void;
}) {
  const [invoice, setInvoice] = useState<File | null>(null);
  const [amountError, setAmountError] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, t.saved);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const amount = Number(
          String(data.get("amount") ?? "")
            .replace(/\s/g, "")
            .replace(",", "."),
        );
        const bad =
          !Number.isFinite(amount) ||
          amount < 0 ||
          String(data.get("amount") ?? "").trim() === "";
        setAmountError(bad);
        if (bad) return;
        run(async () => {
          let invoiceFileId = payment?.invoice_file_id ?? null;
          if (invoice) {
            const uploaded = await uploadActivationFile({
              ...scope,
              kind: "invoice",
              file: invoice,
            });
            if (!uploaded.ok) return uploaded;
            invoiceFileId = uploaded.fileId;
          }
          return savePayment({
            projectId: scope.projectId,
            activationId: scope.activationId,
            targetId,
            paymentId: payment?.id ?? null,
            amount,
            currency: (
              String(data.get("currency") ?? "")
                .trim()
                .toUpperCase() || "EUR"
            ).slice(0, 3),
            beneficiary: String(data.get("beneficiary") ?? ""),
            documents: String(data.get("documents") ?? ""),
            invoiceFileId,
            dueOn: String(data.get("dueOn") ?? ""),
          });
        });
      }}
    >
      <FormRows>
        <Field
          name="amount"
          label={t.amount}
          required
          inputMode="decimal"
          defaultValue={payment ? String(payment.amount) : ""}
          error={
            amountError
              ? fr.activationInfluence.errors.amountInvalid
              : undefined
          }
        />
        <Field
          name="beneficiary"
          label={t.beneficiary}
          maxLength={200}
          defaultValue={payment?.beneficiary ?? ""}
        />
        <Field
          name="dueOn"
          type="date"
          label={t.dueOn}
          defaultValue={payment?.due_on ?? ""}
        />
        <FilePickField
          id="payment-invoice"
          label={t.invoice}
          hint={fr.activations.fileHint}
          chosenLabel={fr.activations.fileChosen}
          file={invoice}
          onFile={setInvoice}
        />
        <FormMore
          items={[
            {
              key: "currency",
              label: t.currency,
              filled: Boolean(payment && payment.currency !== "EUR"),
              content: (
                <Field
                  name="currency"
                  label={t.currency}
                  defaultValue={payment?.currency ?? "EUR"}
                  maxLength={3}
                />
              ),
            },
            {
              key: "documents",
              label: t.documents,
              filled: Boolean(payment?.documents_requested),
              content: (
                <TextareaField
                  name="documents"
                  label={t.documents}
                  rows={2}
                  maxLength={1000}
                  defaultValue={payment?.documents_requested ?? ""}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={fr.activationWork.sheet.save}
        pendingLabel={fr.activations.saving}
        onCancel={onDone}
      />
    </form>
  );
}

function StatusForm({
  scope,
  payment,
  statuses = STATUSES,
  onDone,
}: {
  scope: ActivationScope;
  payment: Payment;
  // The direction's choices only (PaymentDecisionButton).
  statuses?: readonly (typeof STATUSES)[number][];
  onDone: () => void;
}) {
  const [status, setStatus] = useState<string>(
    statuses.includes(payment.status as (typeof STATUSES)[number])
      ? payment.status
      : statuses[0],
  );
  const [proof, setProof] = useState<File | null>(null);
  const { pending, error, run } = useWriteSubmit(onDone, t.moved);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const note = String(
          new FormData(event.currentTarget).get("note") ?? "",
        );
        run(async () => {
          let proofFileId: string | null = null;
          if (status === "paid_verified" && proof) {
            const uploaded = await uploadActivationFile({
              ...scope,
              kind: "payment_proof",
              file: proof,
            });
            if (!uploaded.ok) return uploaded;
            proofFileId = uploaded.fileId;
          }
          return advancePayment({
            projectId: scope.projectId,
            paymentId: payment.id,
            status: status as (typeof STATUSES)[number],
            note,
            proofFileId,
          });
        });
      }}
    >
      <FormRows>
        <OptionSelect
          name="status"
          label={t.status}
          required
          items={Object.fromEntries(statuses.map((s) => [s, t.statuses[s]]))}
          defaultValue={status}
          onValueChange={setStatus}
        />
        {status === "paid_verified" && (
          <FilePickField
            id="payment-proof"
            label={t.proof}
            hint={fr.activations.fileHint}
            chosenLabel={fr.activations.fileChosen}
            file={proof}
            onFile={setProof}
          />
        )}
        <Field
          name="note"
          label={t.statusNote}
          maxLength={1000}
          defaultValue={payment.status_note ?? ""}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.move}
        pendingLabel={fr.activations.saving}
        onCancel={onDone}
      />
    </form>
  );
}

export function PaymentButtons({
  scope,
  targetId,
  payment,
}: {
  scope: ActivationScope;
  targetId: string;
  payment: Payment | null;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <DialogButton
        label={payment ? t.edit : t.create}
        size="xs"
        title={t.formTitle}
      >
        {(close) => (
          <PaymentForm
            scope={scope}
            targetId={targetId}
            payment={payment}
            onDone={close}
          />
        )}
      </DialogButton>
      {payment && (
        <DialogButton
          label={t.move}
          size="xs"
          variant="default"
          title={t.moveTitle}
          description={t.moveDescription}
        >
          {(close) => (
            <StatusForm scope={scope} payment={payment} onDone={close} />
          )}
        </DialogButton>
      )}
    </div>
  );
}

/** The direction's decision on a payment (lib/activations/actors.ts): the
 * « bon à payer » in one click once the invoice is to validate, the
 * verification (with its proof) once declared paid, or « Contester » with
 * its reason in a modal (audit du parcours Marketing, 04/12/2026, B4;
 * the reason asked after the click, never a field at rest). */
export function PaymentDecisionButton({
  scope,
  payment,
}: {
  scope: ActivationScope;
  payment: Payment;
}) {
  const verify = payment.status === "paid_declared";
  const approve = useWriteSubmit(undefined, t.moved);
  if (!verify && payment.status !== "to_validate") return null;
  return (
    <div className="flex flex-wrap gap-2">
      {verify ? (
        <DialogButton
          label={t.verify}
          size="xs"
          variant="default"
          title={t.verify}
        >
          {(close) => (
            <StatusForm
              scope={scope}
              payment={payment}
              statuses={["paid_verified"]}
              onDone={close}
            />
          )}
        </DialogButton>
      ) : (
        <Button
          size="xs"
          disabled={approve.pending}
          aria-busy={approve.pending || undefined}
          onClick={() =>
            approve.run(() =>
              advancePayment({
                projectId: scope.projectId,
                paymentId: payment.id,
                status: "ready_to_pay",
                note: "",
                proofFileId: null,
              }),
            )
          }
        >
          {t.approve}
        </Button>
      )}
      <DialogButton compact label={t.dispute} size="xs" title={t.dispute}>
        {(close) => (
          <ReasonForm
            label={t.disputeReason}
            submitLabel={t.dispute}
            doneMessage={t.disputed}
            run={(reason) =>
              advancePayment({
                projectId: scope.projectId,
                paymentId: payment.id,
                status: "dispute",
                note: reason,
                proofFileId: null,
              })
            }
            onDone={close}
          />
        )}
      </DialogButton>
      {approve.error && <FormMessage kind="error">{approve.error}</FormMessage>}
    </div>
  );
}
