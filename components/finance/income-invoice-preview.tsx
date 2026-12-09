"use client";

import { DocumentPreview } from "@/components/ui/document-preview";
import type { FinanceFile } from "@/lib/finance/money-in";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";

const t = clientInvoices.document.view;

/**
 * The invoice in the income's sheet (« La facture »): its first page small
 * and clickable, opening it large (`onOpen`, IncomeInvoiceViewer). The frame
 * is covered by the button so a click never reaches the PDF reader.
 */
export function IncomeInvoicePreview({
  file,
  onOpen,
}: {
  file: FinanceFile;
  onOpen: () => void;
}) {
  return (
    <div className="relative h-48 w-full">
      <DocumentPreview
        url={file.url}
        name={file.name}
        title={t.preview(file.name)}
        className="size-full"
      />
      <button
        type="button"
        aria-label={t.preview(file.name)}
        onClick={onOpen}
        className="absolute inset-0 cursor-zoom-in rounded-[var(--radius-lg)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]"
      />
    </div>
  );
}
