// What the code keeps of the AI's reading of a proof (Finance, new style
// lot 6, rule 6: the AI never produces an amount nor a date). The model
// copies each value as written; the code parses it and marks it verified
// only when the copy is in the PDF's own text (the logic of
// lib/assistant/verbatim.ts). Read from a photo, there is no text: every
// value stays « à vérifier » until a person checks it. Pure.
// Also a client invoice dropped in a new income (ticket « Facture à gauche »,
// 02/12/2026): there, a value of a PDF not found in its text is not kept.

import type { InvoiceReadingOutput } from "@/lib/ai/schemas/invoice-reading";
import type { ReceiptReading } from "@/lib/ai/schemas/receipt-reading";
import {
  parseSaidDate,
  parseSaidEuros,
  verbatimFrom,
} from "@/lib/assistant/verbatim";
import { VAT_RATES } from "@/lib/finance/money-in";
import type {
  InvoiceReading,
  ReceiptDocReading,
} from "@/lib/finance/document-reading";
import type { ProofKind, ProofReading, ProofValue } from "@/lib/finance/proofs";

export type VerifiedReading = {
  kind: ProofKind;
  values: ProofReading;
  verified: Record<ProofValue, boolean>;
};

const clean = (value: string | null | undefined, max: number) => {
  const text = value?.replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : null;
};

/** « 12/11/26 » too: a ticket often writes the year in two digits. */
function parseDay(quote: string): string | null {
  const short = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2})$/.exec(quote.trim());
  return parseSaidDate(short ? `${short[1]}/${short[2]}/20${short[3]}` : quote);
}

const money = (quote: string | null) => {
  const cents = quote ? parseSaidEuros(quote) : null;
  return cents !== null && cents > 0 && cents <= 100_000_000_000 ? cents : null;
};

export function verifyReading(
  output: ReceiptReading,
  text: string | null,
): VerifiedReading {
  const said = verbatimFrom(text ? [text] : []);
  const found = (quote: string | null) =>
    text !== null && quote !== null && said.quote(quote) !== null;

  const vendor = clean(output.vendor, 200);
  const total = clean(output.total, 60);
  const vat = clean(output.vat, 60);
  const date = clean(output.date, 60);
  const reference = clean(output.reference, 120);

  const amountCents = money(total);
  const vatCents = vat ? parseSaidEuros(vat) : null;
  const issuedOn = date ? parseDay(date) : null;

  return {
    kind: output.kind,
    values: {
      vendor,
      amountCents,
      vatCents: vatCents !== null && vatCents >= 0 ? vatCents : null,
      issuedOn,
      reference,
    },
    verified: {
      vendor: vendor !== null && found(vendor),
      amount: amountCents !== null && found(total),
      vat: vatCents !== null && found(vat),
      issuedOn: issuedOn !== null && found(date),
      reference: reference !== null && found(reference),
    },
  };
}

/**
 * The VAT rate an HT and a TTC give, in basis points, only when it is one
 * of France's rates (VAT_RATES): within a few cents, the rounding of an
 * invoice's lines. Several rates on one invoice give none.
 */
export function vatRateOf(
  htCents: number | null,
  ttcCents: number | null,
): number | null {
  if (htCents === null || ttcCents === null) return null;
  if (htCents <= 0 || ttcCents < htCents) return null;
  const tolerance = Math.max(2, Math.round(ttcCents * 0.0005));
  let best: { bp: number; gap: number } | null = null;
  for (const bp of VAT_RATES) {
    const gap = Math.abs((htCents * (10000 + bp)) / 10000 - ttcCents);
    if (gap <= tolerance && (!best || gap < best.gap)) best = { bp, gap };
  }
  return best?.bp ?? null;
}

/** TTC, HT and rate from what was kept: a missing HT (or TTC) is computed
 * from the other and the VAT's amount, the rate from HT and TTC. */
export function amountsFrom(read: {
  ttcCents: number | null;
  htCents: number | null;
  vatCents: number | null;
}): { ttcCents: number | null; htCents: number | null; vatBp: number | null } {
  const { vatCents } = read;
  const ht =
    read.htCents ??
    (read.ttcCents !== null && vatCents !== null
      ? read.ttcCents - vatCents
      : null);
  const ttc =
    read.ttcCents ??
    (read.htCents !== null && vatCents !== null
      ? read.htCents + vatCents
      : null);
  const htCents = ht !== null && ht > 0 ? ht : null;
  return { ttcCents: ttc, htCents, vatBp: vatRateOf(htCents, ttc) };
}

/**
 * What a form is filled with from a client invoice: a value of a PDF only
 * when its copy is in the text; read from a photo (no text), every value,
 * the photo shown beside to check it. The client's contact and the
 * expected incomes are the caller's (Réseau and incomes read with the
 * session).
 */
export function verifyInvoiceReading(
  output: InvoiceReadingOutput,
  text: string | null,
): Omit<InvoiceReading, "contactId" | "matches"> {
  const said = verbatimFrom(text ? [text] : []);
  const kept = (value: string | null) =>
    value !== null && (text === null || said.quote(value) !== null)
      ? value
      : null;

  const label = kept(clean(output.label, 200));
  const payerName = kept(clean(output.client, 200));
  const invoiceNumber = kept(clean(output.number, 120));
  const date = kept(clean(output.date, 60));
  const due = kept(clean(output.due, 60));
  const ttc = kept(clean(output.totalTtc, 60));
  const ht = kept(clean(output.totalHt, 60));
  const vat = kept(clean(output.vat, 60));
  const vatCents = vat ? parseSaidEuros(vat) : null;

  return {
    kind: "invoice",
    label,
    payerName,
    invoiceNumber,
    invoicedOn: date ? parseDay(date) : null,
    dueOn: due ? parseDay(due) : null,
    ...amountsFrom({
      ttcCents: money(ttc),
      htCents: money(ht),
      vatCents: vatCents !== null && vatCents >= 0 ? vatCents : null,
    }),
  };
}

/** The same rule for a ticket or a supplier's invoice read by
 * verifyReading: a value of a PDF kept only when verified. */
export function receiptFormValues(
  read: VerifiedReading,
  photo: boolean,
): Omit<ReceiptDocReading, "supplierContactId"> {
  const { values, verified } = read;
  const keep = <T>(value: T | null, ok: boolean) =>
    photo || ok ? value : null;
  return {
    kind: "receipt",
    label: null,
    supplierName: keep(values.vendor, verified.vendor),
    issuedOn: keep(values.issuedOn, verified.issuedOn),
    reference: keep(values.reference, verified.reference),
    isInvoice: read.kind === "invoice",
    ...amountsFrom({
      ttcCents: keep(values.amountCents, verified.amount),
      htCents: null,
      vatCents: keep(values.vatCents, verified.vat),
    }),
  };
}
