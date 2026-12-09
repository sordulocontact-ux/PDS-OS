"use client";

import { IconFile } from "nucleo-sharp-essential";
import { useState } from "react";

import { DocumentStart } from "@/components/ui/document-start";
import type { ReceiptDocReading } from "@/lib/finance/document-reading";
import {
  FINANCE_FILE_ACCEPT,
  FINANCE_FILE_TYPES,
} from "@/lib/finance/file-rules";
import { readFinanceDocument } from "@/lib/finance/read-document-client";
import { budget } from "@/lib/i18n/fr/budget";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";

const t = budget.form.document;

/** A document dropped in « Ajouter une dépense »: its file, what was read
 * (null when it could not be) and why not, said above the form. */
export type SpendDocument = {
  file: File;
  reading: ReceiptDocReading | null;
  error: string | null;
};

/** Said when the file is not a PDF, a PNG or a JPEG: it is not taken. */
export const spendDocumentTypeError = financeReceipts.documentRead.type;

export const isSpendDocument = (file: File) => file.type in FINANCE_FILE_TYPES;

/** Has PDS OS read the file. A reading that fails still returns the
 * document: the form opens empty beside it and the reason is shown. */
export async function readSpendDocument(file: File): Promise<SpendDocument> {
  const result = await readFinanceDocument(file, "receipt");
  if (result.ok && result.reading.kind === "receipt")
    return { file, reading: result.reading, error: null };
  return {
    file,
    reading: null,
    error: result.ok ? financeReceipts.documentRead.failed : result.error,
  };
}

/**
 * The start of « Ajouter une dépense » for whoever may have a document read
 * (the Finance): « Déposez le justificatif », never required
 * (« Saisir sans justificatif »). The file is read, then `onDropped` hands it
 * over with its reading to open the document beside the form.
 */
export function SpendDocumentStart({
  onDropped,
  onSkip,
}: {
  onDropped: (document: SpendDocument) => void;
  onSkip: () => void;
}) {
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const take = async (file: File) => {
    if (!isSpendDocument(file)) {
      setError(spendDocumentTypeError);
      return;
    }
    setError(null);
    setReading(true);
    const document = await readSpendDocument(file);
    setReading(false);
    onDropped(document);
  };

  return (
    <DocumentStart
      label={t.drop}
      hint={t.hint}
      accept={FINANCE_FILE_ACCEPT}
      icon={IconFile}
      skipLabel={t.skip}
      onSkip={onSkip}
      reading={reading}
      readingLabel={t.reading}
      error={error}
      onFile={(file) => void take(file)}
    />
  );
}
