"use client";

import dynamic from "next/dynamic";

import type { PreviewFile } from "@/lib/catalog/file-type";
import type { FinanceFile } from "@/lib/finance/money-in";

// Heavy and opened now and then: loaded when the first one is asked for.
const FilePreview = dynamic(
  () =>
    import("@/components/catalog/files/file-preview").then(
      (m) => m.FilePreview,
    ),
  { ssr: false },
);

const MIMES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

/** The invoice's file as the common viewer reads a file. */
function previewFile(
  income: {
    id: string;
    label: string;
    invoicedOn: string | null;
    expectedOn: string;
  },
  file: FinanceFile,
): PreviewFile {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return {
    id: income.id,
    fileName: file.name,
    mime: MIMES[ext] ?? "",
    bytes: null,
    createdAt: income.invoicedOn ?? income.expectedOn,
    context: income.label,
    openUrl: file.url,
    downloadUrl: file.url,
  };
}

/**
 * The invoice of an income seen large over its table or its sheet, in the
 * common file viewer (FilePreview, a centred modal): « Voir la facture »,
 * « Ouvrir la facture » and the number in the table all open it here rather
 * than in a new tab.
 */
export function IncomeInvoiceViewer({
  income,
  onClose,
}: {
  income: {
    id: string;
    label: string;
    invoicedOn: string | null;
    expectedOn: string;
    file: FinanceFile | null;
  } | null;
  onClose: () => void;
}) {
  if (!income?.file?.url) return null;
  const file = previewFile(income, income.file);
  return (
    <FilePreview
      files={[file]}
      currentId={file.id}
      open
      onCurrentChange={() => {}}
      onClose={onClose}
    />
  );
}
