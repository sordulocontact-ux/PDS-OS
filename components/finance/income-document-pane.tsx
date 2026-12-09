"use client";

import { DocumentPane } from "@/components/ui/document-pane";
import { FINANCE_FILE_ACCEPT } from "@/lib/finance/file-rules";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";

const t = clientInvoices.document;

/**
 * The left column of « Facture à gauche »: the invoice dropped, whole, with
 * « Remplacer » to drop another (read again, the form starting over from
 * it). The same pane as a spend's receipt (`DocumentPane`).
 */
export function IncomeDocumentPane({
  file,
  replacing,
  onReplace,
}: {
  file: File;
  replacing: boolean;
  onReplace: (file: File) => void;
}) {
  return (
    <DocumentPane
      file={file}
      accept={FINANCE_FILE_ACCEPT}
      replaceLabel={t.replace}
      replacingLabel={t.replacing}
      replacing={replacing}
      onReplace={onReplace}
    />
  );
}
