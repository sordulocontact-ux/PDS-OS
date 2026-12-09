"use client";

import { FormMessage } from "@/components/auth/form-message";
import { DocumentPane } from "@/components/ui/document-pane";
import { DocumentSplit } from "@/components/ui/document-split";
import { FINANCE_FILE_ACCEPT } from "@/lib/finance/file-rules";
import { budget } from "@/lib/i18n/fr/budget";

const t = budget.form.document;

/**
 * The document of a spend on the left, its form on the right (« Facture à
 * gauche », docs/DESIGN.md § 3): a bar with the file's name and « Remplacer »
 * (when `onReplace` is given) over `DocumentPreview`, the form (`children`)
 * in a wide column, `error` in front of it (a reading that failed: the form
 * stays to fill by hand). The document comes from a `file` just dropped or
 * from an `url` already kept (a proof of Justificatifs).
 */
export function SpendDocumentSplit({
  file,
  url,
  mime,
  name,
  error,
  replacing = false,
  onReplace,
  children,
}: {
  file?: File;
  url?: string | null;
  mime?: string;
  name?: string;
  error?: string | null;
  // The replacement is being read.
  replacing?: boolean;
  onReplace?: (file: File) => void;
  children: React.ReactNode;
}) {
  return (
    <DocumentSplit
      formWidth="wide"
      showLabel={t.show}
      hideLabel={t.hide}
      document={
        <DocumentPane
          file={file}
          url={url}
          mime={mime}
          name={name}
          title={t.preview}
          accept={FINANCE_FILE_ACCEPT}
          replaceLabel={t.replace}
          replacingLabel={t.reading}
          replacing={replacing}
          onReplace={onReplace}
        />
      }
    >
      <div className="flex flex-col gap-4">
        {error && <FormMessage kind="error">{error}</FormMessage>}
        {children}
      </div>
    </DocumentSplit>
  );
}
