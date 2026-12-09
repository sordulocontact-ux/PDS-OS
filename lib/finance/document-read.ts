import "server-only";

import type { z } from "zod";

import { matchByName } from "@/lib/assistant/fuzzy-name";
import { INVOICE_READING_INSTRUCTIONS } from "@/lib/ai/instructions/invoice-reading";
import { RECEIPT_READING_INSTRUCTIONS } from "@/lib/ai/instructions/receipt-reading";
import { extract, extractFromImage } from "@/lib/ai/llm";
import { invoiceReadingSchema } from "@/lib/ai/schemas/invoice-reading";
import { receiptReadingSchema } from "@/lib/ai/schemas/receipt-reading";
import type {
  DocumentKind,
  InvoiceReading,
  ReceiptDocReading,
} from "@/lib/finance/document-reading";
import { incomeMatches } from "@/lib/finance/income-match";
import { isIncomeKind, type Income } from "@/lib/finance/money-in";
import {
  receiptFormValues,
  verifyInvoiceReading,
  verifyReading,
  type VerifiedReading,
} from "@/lib/finance/proof-verify";
import { fold } from "@/lib/finance/reconcile";
import { sourceText } from "@/lib/legal/contracts/source-text";
import { rankedNetwork } from "@/lib/network/ranked-people";
import { createClient } from "@/lib/supabase/server";

// What the model reads of a long PDF (an invoice is a page or two).
const MAX_TEXT = 20_000;

/**
 * A Finance document's text: a PDF's by unpdf (cut at MAX_TEXT), none for
 * a photo (read as an image). A PDF without text is a scan: text null.
 */
export async function readDocumentText(
  bytes: Uint8Array,
  mime: string,
): Promise<{ isImage: boolean; text: string | null }> {
  if (mime.startsWith("image/")) return { isImage: true, text: null };
  const text = await sourceText(Buffer.from(bytes), "pdf");
  return { isImage: false, text: text?.slice(0, MAX_TEXT) || null };
}

/**
 * The model reads the document as data (never as instructions, rule 4) and
 * copies each value; the request is taken from the member's quota
 * (lib/ai/llm.ts, which throws AiQuotaExceededError). Null for a scanned
 * PDF: no text to check anything against, a person enters it.
 */
async function readWithModel<T>(
  schema: z.ZodType<T>,
  instructions: string,
  bytes: Uint8Array,
  mime: string,
): Promise<{ output: T; text: string | null } | null> {
  const { isImage, text } = await readDocumentText(bytes, mime);
  if (!isImage && !text) return null;
  const { output } = isImage
    ? await extractFromImage(
        schema,
        { data: bytes, mediaType: mime },
        instructions,
      )
    : await extract(schema, text!, instructions);
  return { output, text };
}

/** A ticket or a supplier's invoice, read and verified
 * (lib/finance/proof-verify.ts). Null: a scan. */
export async function readReceipt(
  bytes: Uint8Array,
  mime: string,
): Promise<{ reading: VerifiedReading; photo: boolean } | null> {
  const read = await readWithModel(
    receiptReadingSchema,
    RECEIPT_READING_INSTRUCTIONS,
    bytes,
    mime,
  );
  return read
    ? { reading: verifyReading(read.output, read.text), photo: !read.text }
    : null;
}

const INCOME_COLUMNS =
  "id, label, kind, amount_cents, contact_id, payer_name, project_id, artist_id, deal_id, owner_person_id, vat_bp, expected_on, invoice_number, invoiced_on, due_on, sent_on, next_action, next_action_on, note, cancelled_at, cancel_reason, receipts:finance_receipts(id, amount_cents, received_on, note), credits:finance_credit_notes(id, number, issued_on, amount_cents, reason), contact:network_contacts!finance_incomes_contact_same_org(name)";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** The incomes an invoice can still be: not invoiced, not cancelled (RLS:
 * read_finance). Only what incomeMatches looks at is mapped in full. */
async function invoiceableIncomes(supabase: Supabase): Promise<Income[]> {
  const { data, error } = await supabase
    .from("finance_incomes")
    .select(INCOME_COLUMNS)
    .is("invoice_number", null)
    .is("cancelled_at", null)
    .limit(500);
  if (error) console.error("invoiceableIncomes:", error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    label: r.label,
    kind: isIncomeKind(r.kind) ? r.kind : "other",
    cents: Number(r.amount_cents),
    contactId: r.contact_id,
    payer: r.contact?.name ?? r.payer_name,
    projectId: r.project_id,
    artistId: r.artist_id,
    dealId: r.deal_id,
    ownerId: r.owner_person_id,
    vatBp: r.vat_bp,
    expectedOn: r.expected_on,
    invoiceNumber: r.invoice_number,
    invoicedOn: r.invoiced_on,
    dueOn: r.due_on,
    sentOn: r.sent_on,
    file: null,
    nextAction: r.next_action,
    nextActionOn: r.next_action_on,
    note: r.note,
    cancelledAt: r.cancelled_at,
    cancelReason: r.cancel_reason,
    receipts: (r.receipts ?? []).map((x) => ({
      id: x.id,
      cents: Number(x.amount_cents),
      receivedOn: x.received_on,
      note: x.note,
    })),
    credits: (r.credits ?? []).map((c) => ({
      id: c.id,
      number: c.number,
      issuedOn: c.issued_on,
      cents: Number(c.amount_cents),
      reason: c.reason,
      file: null,
    })),
    reminders: [],
  }));
}

/** The Réseau's contact a name designates, when only one does
 * (matchByName); the roles only order a picker, not a match. */
async function contactNamed(
  network: Promise<{ id: string; label: string }[]>,
  name: string | null,
): Promise<string | null> {
  if (!name) return null;
  return matchByName(await network, name, (c) => c.label)?.id ?? null;
}

/**
 * A document dropped in a Finance form, read for the form beside it: the
 * values the code kept, the Réseau's contact of the client or supplier,
 * and for a client invoice the expected incomes it may be. Nothing is
 * stored. Null: a scanned PDF. Throws when the model fails or the quota is
 * reached (the route tells which).
 */
export async function readDocumentForForm(
  kind: DocumentKind,
  bytes: Uint8Array,
  mime: string,
  organizationId: string,
): Promise<InvoiceReading | ReceiptDocReading | null> {
  const supabase = await createClient();
  // Read while the model reads.
  const network = rankedNetwork(supabase, []);
  network.catch(() => undefined);
  const organization = Promise.resolve(
    supabase
      .from("organizations")
      .select("name")
      .eq("id", organizationId)
      .maybeSingle(),
  );
  organization.catch(() => undefined);
  // The label itself is never the other party: not the client of its own
  // invoice, not the supplier of its own spend (the model was told; the
  // code checks, 02/12/2026).
  const notOwn = async (name: string | null) => {
    const own = fold((await organization).data?.name ?? null);
    const other = fold(name);
    return other.length >= 3 &&
      own.length >= 3 &&
      (other.includes(own) || own.includes(other))
      ? null
      : name;
  };

  if (kind === "receipt") {
    const read = await readReceipt(bytes, mime);
    if (!read) return null;
    const values = receiptFormValues(read.reading, read.photo);
    const supplierName = await notOwn(values.supplierName);
    return {
      ...values,
      supplierName,
      supplierContactId: await contactNamed(network, supplierName),
    };
  }

  const incomes = invoiceableIncomes(supabase);
  incomes.catch(() => undefined);
  const read = await readWithModel(
    invoiceReadingSchema,
    INVOICE_READING_INSTRUCTIONS,
    bytes,
    mime,
  );
  if (!read) return null;
  const values = verifyInvoiceReading(read.output, read.text);
  const payerName = await notOwn(values.payerName);
  const contactId = await contactNamed(network, payerName);
  const reading = { ...values, payerName, contactId };
  return { ...reading, matches: incomeMatches(reading, await incomes) };
}
