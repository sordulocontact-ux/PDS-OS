import { de } from "@/lib/utils/french";
// The engineer's invoice in the Master's journey and history (proto
// `master-v2.html`, master:invoice). The invoice itself: lib/i18n/fr/invoices.ts.

const first = (name: string) => name.split(" ")[0] ?? name;

export const masterInvoice = {
  // The invoice at the head of the Master final (lot 5 of Ibé's feedback).
  lead: {
    more: "Le Master final et le budget",
  },
  // The budget lines of the Master final.
  budget: {
    title: "Budget",
    line: (stage: "mix" | "mastering", name: string) =>
      `${stage === "mix" ? "Mix" : "Mastering"} · ${name}`,
    invoiced: (n: string, at: string, due: string) =>
      `Facture n° ${n} reçue le ${at} · à payer avant le ${due}`,
    paid: (day: string) => `Facture payée le ${day}`,
    committed: "Engagé · facture attendue",
  },
  // The invoice as a document at the Master final (audit Master du
  // 04/12/2026, M-G11, proto `invoiceBlock`).
  doc: {
    title: "Facture",
    slot: (name: string, amount: string | null) =>
      `Facture ${de(name)}${amount ? ` · ${amount}` : ""}`,
    awaited: (name: string) =>
      `En attente ${de(name)} : la déposer sur son lien`,
    received: "Reçue le",
    viaLink: "Par son lien",
    otherwise: (by: string | null) =>
      by ? `Ajoutée par ${by}` : "Ajoutée à la main",
    pdf: "PDF",
    ribPending: "Nouveau RIB : à vérifier par téléphone",
    ribVerified: "Vérifié",
  },
  // The journey and the history.
  todo: {
    confirmRib: (name: string) => `Confirmer le nouveau RIB ${de(first(name))}`,
    pay: (name: string, due: string) =>
      `Payer la facture ${de(first(name))} avant le ${due}`,
  },
  summary: {
    toPay: "facture à payer",
    expected: "facture attendue",
    paid: "facture payée",
  },
} as const;
