"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { IncomeFormHead } from "@/components/finance/income-form-head";
import { IncomeReceivedFields } from "@/components/finance/income-received-fields";
import { IncomeTargetField } from "@/components/finance/income-target-field";
import {
  incomeDocumentGaps,
  type IncomeDocument,
} from "@/components/finance/income-document-prefill";
import { InvoiceSection } from "@/components/finance/invoice-section";
import { SearchSelectRow } from "@/components/finance/search-select-row";
import { TargetSelect } from "@/components/finance/target-select";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  htCents,
  INCOME_KINDS,
  isIncomeKind,
  VAT_RATES,
  type IncomeKind,
} from "@/lib/finance/money-in";
import {
  saveIncome,
  type IncomeFormSource,
} from "@/lib/finance/treasury-actions";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { uploadFinanceFile } from "@/lib/finance/upload-file";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { treasury } from "@/lib/i18n/fr/treasury";
import { todayInParis } from "@/lib/insights/dates";
import { listNetworkForRole } from "@/lib/network/role-people-actions";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { amountInput, formatAmount } from "@/lib/utils/money";

const fr = { clientInvoices, treasury };

export type IncomePrefill = {
  label: string;
  kind: IncomeKind;
  cents: number;
  projectId: string | null;
  artistId: string | null;
  expectedOn: string;
  sourceLineId: string;
};

// What the opener already knows of a new income (the Planning's clicked day):
// only the awaited day for now.
export type IncomeInitial = { expectedOn?: string };

// Who usually pays the label: listed first, the rest of the Réseau after.
const PAYER_ROLES = [
  "company",
  "label",
  "distributor",
  "media",
  "agency",
  "other",
];

const positive = (value: string) => {
  const cents = parseEurosToCents(value);
  return cents !== null && cents !== undefined && cents > 0;
};

/**
 * An income (« Nouvelle recette ») or its change: what, how much (TTC, its VAT
 * giving the HT), from whom, for which project, artist or deal, on which
 * day, who follows it; then its invoice, when there is one: number, days,
 * sent, PDF. What the income already says is filled in.
 */
export function IncomeForm({
  income,
  targets,
  organizationId,
  ownerId,
  prefill,
  initial,
  atInvoice = false,
  document,
  onDone,
}: {
  income: IncomeFormSource | null;
  // The invoice dropped and read beside the form (IncomeDocumentFlow): its
  // values start the fields, its file is joined on « Enregistrer ».
  document?: IncomeDocument;
  // « Saisir la facture »: opened at its invoice number.
  atInvoice?: boolean;
  // A new income already filled: the rebilling of a spend (lot 3).
  prefill?: IncomePrefill;
  // A new income opened on a day (the Planning): fills « Attendue le ».
  initial?: IncomeInitial;
  targets: FinanceTarget[];
  organizationId: string;
  // The person entering it: the owner of a new income by default.
  ownerId: string | null;
  onDone: () => void;
}) {
  const t = fr.treasury.incomeForm;
  const f = fr.clientInvoices.fields;
  const root = useRef<HTMLFormElement>(null);
  const doc = document?.values;
  const hasDocument = Boolean(document);
  useEffect(() => {
    if (!atInvoice || hasDocument) return;
    const field = root.current?.querySelector<HTMLElement>(
      'input[name="income-invoice-number"]',
    );
    field?.scrollIntoView({ block: "center" });
    field?.focus();
  }, [atInvoice, hasDocument]);
  const submit = useWriteSubmit(onDone, "");
  const loadPayers = usePickerLoad(() => listNetworkForRole(PAYER_ROLES));
  const [label, setLabel] = useState(
    doc?.label ?? income?.label ?? prefill?.label ?? "",
  );
  const [kind, setKind] = useState<IncomeKind>(
    income?.kind ?? prefill?.kind ?? "service",
  );
  const [amount, setAmount] = useState(
    doc?.amount ??
      (income
        ? amountInput(income.cents)
        : prefill
          ? amountInput(prefill.cents)
          : ""),
  );
  // The client as the form started: the picker reads it at mount only and
  // does not tell a name it matched itself (`onPick`), so both are set here.
  const [startPayer] = useState(() => ({
    ref: doc?.contactId || income?.contactId || null,
    name: doc?.payerName ?? income?.payer ?? "",
  }));
  const [contactId, setContactId] = useState(startPayer.ref ?? "");
  const [payerName, setPayerName] = useState(startPayer.name);
  const [projectId, setProjectId] = useState(
    income?.projectId ?? prefill?.projectId ?? "",
  );
  const [artistId, setArtistId] = useState(
    income?.artistId ?? prefill?.artistId ?? "",
  );
  const [dealId, setDealId] = useState(income?.dealId ?? "");
  const [owner, setOwner] = useState(
    income ? (income.ownerId ?? "") : (ownerId ?? ""),
  );
  const [vat, setVat] = useState(
    doc?.vat ??
      (income ? (income.vatBp === null ? "" : String(income.vatBp)) : "2000"),
  );
  const [sentOn, setSentOn] = useState(income?.sentOn ?? "");
  const [file, setFile] = useState<File | null>(document?.file ?? null);
  const [keptFile, setKeptFile] = useState(income?.file ?? null);
  const [expectedOn, setExpectedOn] = useState(
    doc?.expectedOn ??
      income?.expectedOn ??
      initial?.expectedOn ??
      prefill?.expectedOn ??
      todayInParis(),
  );
  // « Déjà reçue »: a new income only, entered with its receipt.
  const [received, setReceived] = useState(false);
  const [receivedOn, setReceivedOn] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(
    doc?.invoiceNumber ?? income?.invoiceNumber ?? "",
  );
  const [invoicedOn, setInvoicedOn] = useState(
    doc?.invoicedOn ?? income?.invoicedOn ?? "",
  );
  const [dueOn, setDueOn] = useState(doc?.dueOn ?? income?.dueOn ?? "");
  const [note, setNote] = useState(income?.note ?? "");
  const [tried, setTried] = useState(false);

  const errors = {
    label: label.trim() ? undefined : t.errors.label,
    amount: positive(amount) ? undefined : t.errors.amount,
    expectedOn: expectedOn ? undefined : t.errors.expectedOn,
    receivedOn: received && !receivedOn ? t.errors.receivedOn : undefined,
    invoicedOn:
      invoiceNumber.trim() && !invoicedOn ? t.errors.invoicedOn : undefined,
    invoiceNumber:
      invoicedOn && !invoiceNumber.trim() ? t.errors.invoiceNumber : undefined,
    dueOn:
      dueOn && invoicedOn && dueOn < invoicedOn ? t.errors.dueOn : undefined,
    sentOn:
      sentOn && (!invoicedOn || sentOn < invoicedOn)
        ? t.errors.sentOn
        : undefined,
  };
  const missing = Object.values(errors).filter(Boolean).length;
  const vatBp = vat === "" ? null : Number(vat);
  const typed = parseEurosToCents(amount);
  const ht =
    typed && typed > 0 && vatBp ? htCents({ cents: typed, vatBp }) : null;
  // What the invoice says against what was planned (« Prévu 8 000 € »).
  const gaps = incomeDocumentGaps(document?.planned ?? null, typed, expectedOn);
  const amountHint =
    [ht !== null ? f.ht(formatAmount(ht, { ht: false })) : null, gaps.amount]
      .filter(Boolean)
      .join(" · ") || undefined;

  function send(event: FormEvent<HTMLFormElement>) {
    // A contact added from the picker submits its own form (a modal),
    // which bubbles here through the portal: not this form's submit.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    setTried(true);
    if (missing > 0) {
      requestAnimationFrame(() =>
        root.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus(),
      );
      return;
    }
    submit.run(async () => {
      const stored = file
        ? await uploadFinanceFile(organizationId, file)
        : null;
      if (stored && !stored.ok) return stored;
      return saveIncome({
        id: income?.id,
        sourceLineId: income ? undefined : (prefill?.sourceLineId ?? undefined),
        label,
        kind,
        amount,
        vatBp,
        contactId,
        payerName,
        projectId,
        artistId,
        dealId,
        ownerId: owner,
        expectedOn,
        receivedOn: !income && received ? receivedOn : undefined,
        invoiceNumber,
        invoicedOn,
        dueOn,
        sentOn,
        file: stored
          ? { path: stored.path, name: stored.name }
          : keptFile
            ? undefined
            : null,
        note,
      });
    });
  }

  const shown = (key: keyof typeof errors) => (tried ? errors[key] : undefined);

  return (
    <form ref={root} noValidate onSubmit={send} className="flex flex-col gap-6">
      {/* As the income's sheet (Sacha 30/11/2026): what it is and the amount
          awaited on top, large; its facts in rows under, in the sheet's
          order; the invoice and the note wait behind « + ». */}
      <IncomeFormHead
        label={label}
        amount={amount}
        ht={amountHint}
        labelError={shown("label")}
        amountError={shown("amount")}
        onLabel={setLabel}
        onAmount={setAmount}
      />
      <FormRows>
        <IncomeTargetField
          targets={targets}
          value={{ projectId, artistId, dealId }}
          onChange={(next) => {
            setProjectId(next.projectId);
            setArtistId(next.artistId);
            setDealId(next.dealId);
          }}
        />
        <PersonPickerField
          refName="contactId"
          nameName="payerName"
          legend={t.payer}
          load={loadPayers}
          defaultRef={startPayer.ref}
          defaultName={startPayer.ref ? null : startPayer.name || null}
          createRoles={["company"]}
          createKind="organization"
          refOfContact={(id) => id}
          onPick={(option, name) => {
            setContactId(option?.id ?? "");
            setPayerName(name);
          }}
        />
        <Field
          name="income-expected-on"
          type="date"
          label={t.expectedOn}
          required
          hint={gaps.expectedOn}
          value={expectedOn}
          error={shown("expectedOn")}
          onChange={(e) => setExpectedOn(e.target.value)}
        />
        {!income && (
          <IncomeReceivedFields
            received={received}
            receivedOn={receivedOn}
            expectedOn={expectedOn}
            error={shown("receivedOn")}
            onReceived={setReceived}
            onReceivedOn={setReceivedOn}
          />
        )}
        <SearchSelectRow
          id="income-kind"
          label={t.kind}
          options={Object.fromEntries(
            INCOME_KINDS.map((k) => [k, fr.treasury.kinds[k]]),
          )}
          value={kind}
          onChange={(value) => isIncomeKind(value) && setKind(value)}
        />
        <SearchSelectRow
          id="income-vat"
          label={f.vat}
          options={{
            ...Object.fromEntries(
              VAT_RATES.map((bp) => [String(bp), f.vatRate(bp)]),
            ),
            "": f.vatUnknown,
          }}
          value={vat}
          onChange={setVat}
        />
        <TargetSelect
          id="income-owner"
          label={f.owner}
          kind="member"
          targets={targets}
          value={owner}
          onChange={setOwner}
        />
        <FormMore
          items={[
            {
              key: "invoice",
              label: f.invoiceMore,
              filled: Boolean(
                atInvoice ||
                hasDocument ||
                invoiceNumber ||
                invoicedOn ||
                dueOn ||
                sentOn ||
                keptFile,
              ),
              content: (
                <InvoiceSection
                  value={{ invoiceNumber, invoicedOn, dueOn, sentOn }}
                  errors={{
                    invoiceNumber: shown("invoiceNumber"),
                    invoicedOn: shown("invoicedOn"),
                    dueOn: shown("dueOn"),
                    sentOn: shown("sentOn"),
                  }}
                  onChange={(patch) => {
                    if (patch.invoiceNumber !== undefined)
                      setInvoiceNumber(patch.invoiceNumber);
                    if (patch.invoicedOn !== undefined)
                      setInvoicedOn(patch.invoicedOn);
                    if (patch.dueOn !== undefined) setDueOn(patch.dueOn);
                    if (patch.sentOn !== undefined) setSentOn(patch.sentOn);
                  }}
                  keptFile={keptFile}
                  file={file}
                  hideFile={hasDocument}
                  onFile={setFile}
                  onRemoveKept={() => setKeptFile(null)}
                />
              ),
            },
            {
              key: "note",
              label: f.noteMore,
              filled: Boolean(note),
              content: (
                <TextareaField
                  name="income-note"
                  label={t.note}
                  maxLength={1000}
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {tried && missing > 0 && (
        <FormMessage kind="error">{t.errors.missing(missing)}</FormMessage>
      )}
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.save}
        pendingLabel={t.saving}
        onCancel={onDone}
      />
    </form>
  );
}
