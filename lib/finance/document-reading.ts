// What PDS OS read in a document dropped in a Finance form (ticket « Facture
// à gauche », 02/12/2026): a client invoice in a new income, a ticket or a
// supplier's invoice in a new spend. Every value was found as written in the
// PDF's text (or read from a photo, shown beside the form); amounts in
// cents, VAT rate, contact and expected incomes are the code's. Client-safe.

/** An expected income the invoice may be: its label, planned amount, day. */
export type IncomeMatch = {
  incomeId: string;
  label: string;
  cents: number;
  expectedOn: string;
};

export type InvoiceReading = {
  kind: "invoice";
  label: string | null;
  payerName: string | null;
  // The Réseau's contact the client's name designates, when only one does.
  contactId: string | null;
  invoiceNumber: string | null;
  invoicedOn: string | null;
  dueOn: string | null;
  ttcCents: number | null;
  htCents: number | null;
  // Basis points (2000 = 20 %), always one of VAT_RATES.
  vatBp: number | null;
  // Best first, three at most.
  matches: IncomeMatch[];
};

export type ReceiptDocReading = {
  kind: "receipt";
  // The receipt reading has no object line: null for now.
  label: string | null;
  supplierName: string | null;
  supplierContactId: string | null;
  ttcCents: number | null;
  htCents: number | null;
  vatBp: number | null;
  issuedOn: string | null;
  reference: string | null;
  // A supplier's invoice rather than a till ticket.
  isInvoice: boolean;
};

export type DocumentKind = "invoice" | "receipt";

export type DocumentReadResult =
  | { ok: true; reading: InvoiceReading | ReceiptDocReading }
  | { ok: false; error: string };

// What is READ: a request body is capped near 4.5 Mo on Vercel. A bigger file
// is still joined (20 Mo, `upload-file.ts`), its values typed by hand.
export const DOCUMENT_MAX_BYTES = 4 * 1024 * 1024;
