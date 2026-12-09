"use client";

import { IconFile } from "nucleo-sharp-essential";
import { useEffect, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { IncomeDocumentMatch } from "@/components/finance/income-document-match";
import { IncomeDocumentPane } from "@/components/finance/income-document-pane";
import {
  incomeDocumentValues,
  type IncomeDocument,
} from "@/components/finance/income-document-prefill";
import {
  IncomeForm,
  type IncomeInitial,
} from "@/components/finance/income-form";
import { DocumentSplit } from "@/components/ui/document-split";
import { DocumentStart } from "@/components/ui/document-start";
import type { InvoiceReading } from "@/lib/finance/document-reading";
import {
  FINANCE_FILE_ACCEPT,
  FINANCE_FILE_TYPES,
} from "@/lib/finance/file-rules";
import { readFinanceDocument } from "@/lib/finance/read-document-client";
import {
  loadIncomeToInvoice,
  type IncomeFormSource,
} from "@/lib/finance/treasury-actions";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";

const t = clientInvoices.document;

type Dropped = {
  file: File;
  reading: InvoiceReading | null;
  error: string | null;
};

export type IncomeDocumentSize = "medium" | "document";

/**
 * « Facture à gauche » for the money in (ticket of 02/12/2026): the invoice
 * first, never required. « Ajouter une entrée » (`income` null) and « Saisir
 * la facture » of an expected income (`income`) both start at the drop; a
 * file dropped is read (never stored before « Enregistrer »), then the
 * modal widens: the invoice on the left, the real form on the right, filled
 * with what was read. « Saisir sans … » goes to the plain form. A file too
 * big to be read, or unreadable, is still joined: the form is empty and says
 * why. An invoice that matches an expected income offers to enter it there.
 */
export function IncomeDocumentFlow({
  income: given,
  initial,
  targets,
  organizationId,
  ownerId,
  onDone,
  onSize,
  onMatched,
}: {
  income?: IncomeFormSource;
  initial?: IncomeInitial;
  targets: FinanceTarget[];
  organizationId: string;
  ownerId: string | null;
  onDone: () => void;
  // The modal's width follows the step.
  onSize: (size: IncomeDocumentSize) => void;
  // The expected income the invoice was taken to (the title follows).
  onMatched: (income: IncomeFormSource | null) => void;
}) {
  const [stage, setStage] = useState<"start" | "manual" | "split">("start");
  const [dropped, setDropped] = useState<Dropped | null>(null);
  const [reading, setReading] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  // Bumped by each file read: the form starts again from it.
  const [round, setRound] = useState(0);
  const [matched, setMatched] = useState<IncomeFormSource | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState(false);
  const income = given ?? matched ?? null;

  useEffect(() => {
    onSize(stage === "split" ? "document" : "medium");
    return () => onSize("medium");
  }, [stage, onSize]);
  useEffect(() => {
    onMatched(matched);
    return () => onMatched(null);
  }, [matched, onMatched]);

  async function take(file: File) {
    setReading(true);
    setStartError(null);
    const result = await readFinanceDocument(file, "invoice");
    setReading(false);
    // Not a PDF or an image: nothing to show nor to join.
    if (!result.ok && !(file.type in FINANCE_FILE_TYPES)) {
      if (stage === "split")
        setDropped((d) => d && { ...d, error: result.error });
      else setStartError(result.error);
      return;
    }
    setDropped({
      file,
      reading:
        result.ok && result.reading.kind === "invoice" ? result.reading : null,
      error: result.ok ? null : result.error,
    });
    setMatched(null);
    setMatchError(false);
    setRound((n) => n + 1);
    setStage("split");
  }

  async function takeMatch(incomeId: string) {
    setMatching(true);
    setMatchError(false);
    const found = await loadIncomeToInvoice(incomeId);
    setMatching(false);
    if (!found) return setMatchError(true);
    setMatched(found);
    setRound((n) => n + 1);
  }

  if (stage === "manual" || stage === "start") {
    if (stage === "manual")
      return (
        <IncomeForm
          income={income}
          atInvoice={Boolean(income)}
          initial={initial}
          targets={targets}
          organizationId={organizationId}
          ownerId={ownerId}
          onDone={onDone}
        />
      );
    return (
      <DocumentStart
        label={t.drop}
        hint={t.hint}
        accept={FINANCE_FILE_ACCEPT}
        icon={IconFile}
        skipLabel={given ? t.skipInvoice : t.skipNew}
        onSkip={() => setStage("manual")}
        onFile={take}
        reading={reading}
        readingLabel={t.reading}
        error={startError}
      />
    );
  }

  if (!dropped) return null;
  const document: IncomeDocument = {
    file: dropped.file,
    values: incomeDocumentValues(dropped.reading, income),
    planned:
      income && dropped.reading
        ? { cents: income.cents, expectedOn: income.expectedOn }
        : null,
  };
  const match = !income ? dropped.reading?.matches[0] : undefined;
  return (
    <DocumentSplit
      document={
        <IncomeDocumentPane
          file={dropped.file}
          replacing={reading}
          onReplace={take}
        />
      }
      formWidth="wide"
      showLabel={t.show}
      hideLabel={t.hide}
    >
      <div className="flex flex-col gap-5">
        {dropped.error && (
          <FormMessage kind="error">{dropped.error}</FormMessage>
        )}
        {match && (
          <IncomeDocumentMatch
            match={match}
            pending={matching}
            error={matchError}
            onUse={() => takeMatch(match.incomeId)}
          />
        )}
        <IncomeForm
          key={`${round}-${income?.id ?? "new"}`}
          income={income}
          atInvoice={Boolean(income)}
          initial={initial}
          document={document}
          targets={targets}
          organizationId={organizationId}
          ownerId={ownerId}
          onDone={onDone}
        />
      </div>
    </DocumentSplit>
  );
}
