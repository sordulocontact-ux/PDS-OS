import {
  DOCUMENT_MAX_BYTES,
  type DocumentKind,
  type DocumentReadResult,
} from "@/lib/finance/document-reading";
import { FINANCE_FILE_TYPES } from "@/lib/finance/file-rules";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";

const fr = { financeReceipts };

/**
 * Browser-side: has PDS OS read a document dropped in a Finance form
 * (app/api/finance/read-document). The file stays in the browser; the form
 * saves it on « Enregistrer ». Every failure comes back as a sentence to
 * show, the form staying open to fill by hand.
 */
export async function readFinanceDocument(
  file: File,
  kind: DocumentKind,
): Promise<DocumentReadResult> {
  const t = fr.financeReceipts.documentRead;
  if (!(file.type in FINANCE_FILE_TYPES)) return { ok: false, error: t.type };
  if (file.size === 0 || file.size > DOCUMENT_MAX_BYTES)
    return { ok: false, error: t.size };
  const body = new FormData();
  body.append("file", file);
  body.append("kind", kind);
  try {
    const response = await fetch("/api/finance/read-document", {
      method: "POST",
      body,
    });
    // The host's own limit on a request's size (not JSON).
    if (response.status === 413) return { ok: false, error: t.size };
    const result = (await response.json()) as DocumentReadResult;
    if (result.ok || typeof result.error === "string") return result;
    return { ok: false, error: t.failed };
  } catch {
    return { ok: false, error: t.failed };
  }
}
