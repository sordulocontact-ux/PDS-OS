import { z } from "zod";

/**
 * Reading a client invoice dropped in a new income (ticket « Facture à
 * gauche », 02/12/2026): the invoice the label sent to its client. A
 * proposal only: every value is copied as written, never computed; the code
 * keeps a value of a PDF only when it finds the copy in the PDF's text, and
 * computes the HT and the VAT rate itself (lib/finance/proof-verify.ts).
 */
const quote = (what: string) =>
  z
    .string()
    .nullish()
    .describe(
      `${what}, recopié(e) exactement comme écrit sur le document (chiffres, virgules, symboles compris). null s'il n'est pas écrit.`,
    );

export const invoiceReadingSchema = z.object({
  label: quote(
    "L'objet de la facture ou le libellé de la prestation facturée (« Objet », « Désignation »)",
  ),
  client: quote(
    "Le nom du client à qui la facture est adressée (« Facturé à », « Client », « Destinataire »), jamais l'émetteur de la facture",
  ),
  number: quote("Le numéro de la facture"),
  date: quote("La date d'émission de la facture (pas l'échéance)"),
  due: quote(
    "La date d'échéance ou la date limite de paiement, si elle est écrite comme une date",
  ),
  totalHt: quote("Le montant total hors taxes (« Total HT »), sans calcul"),
  vat: quote("Le montant total de la TVA, s'il est écrit"),
  totalTtc: quote(
    "Le montant total TTC à payer (« Total TTC », « Net à payer »), sans calcul",
  ),
});

export type InvoiceReadingOutput = z.infer<typeof invoiceReadingSchema>;
