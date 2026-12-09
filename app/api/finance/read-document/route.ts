import { aiQuotaMessage } from "@/lib/ai/quota";
import { can } from "@/lib/auth/access";
import { getAccess } from "@/lib/auth/dal";
import { readDocumentForForm } from "@/lib/finance/document-read";
import {
  DOCUMENT_MAX_BYTES,
  type DocumentReadResult,
} from "@/lib/finance/document-reading";
import { FINANCE_FILE_TYPES } from "@/lib/finance/file-rules";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";

export const maxDuration = 60;

const e = financeReceipts.documentRead;

const fail = (error: string, status: number) =>
  Response.json({ ok: false, error } satisfies DocumentReadResult, {
    status,
  });

// The first bytes of each type finance-files takes: a renamed file is
// refused before the model sees it.
const SIGNATURES: Record<string, number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46],
  "image/png": [0x89, 0x50, 0x4e, 0x47],
  "image/jpeg": [0xff, 0xd8, 0xff],
};
const looksLike = (bytes: Uint8Array, mime: string) =>
  (SIGNATURES[mime] ?? []).every((b, i) => bytes[i] === b);

/**
 * A document dropped in a Finance form (ticket « Facture à gauche »,
 * 02/12/2026): a client invoice in a new income (`kind: "invoice"`), a
 * ticket or a supplier's invoice in a new spend (`kind: "receipt"`), read
 * to fill the form shown beside it. Nothing is stored: the form saves the
 * file with the income or the spend. A route, not a server action: a PDF
 * often weighs more than a server action accepts. The reading takes one
 * request of the member's quota.
 */
export async function POST(request: Request) {
  const access = await getAccess();
  if (
    access.state !== "approved" ||
    !access.organizationId ||
    !can(access, "manage_finance")
  )
    return fail(e.forbidden, 403);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = form?.get("kind");
  if (!(file instanceof File) || (kind !== "invoice" && kind !== "receipt"))
    return fail(e.type, 400);
  if (!(file.type in FINANCE_FILE_TYPES)) return fail(e.type, 400);
  if (file.size === 0 || file.size > DOCUMENT_MAX_BYTES)
    return fail(e.size, 400);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLike(bytes, file.type)) return fail(e.type, 400);

  try {
    const reading = await readDocumentForForm(
      kind,
      bytes,
      file.type,
      access.organizationId,
    );
    // A scan: no text to check anything against, the person enters it.
    if (!reading) return fail(e.unreadable, 422);
    return Response.json({ ok: true, reading } satisfies DocumentReadResult);
  } catch (error) {
    const quota = aiQuotaMessage(error);
    if (quota) return fail(quota, 429);
    console.error("[finance] read document:", error);
    return fail(e.failed, 502);
  }
}
