/** Finance › Vue d'ensemble, new style (Sacha 15/11/2026, docs/FINANCE-V2.md,
 * proto `docs/protos/finance-midday.html` v8): a greeting, then cards that
 * each say one thing with its figure in bold and open its page. Every figure
 * is computed by code (lib/finance/treasury.ts, cockpit.ts). */

import { horizonAhead, horizonSpan } from "@/lib/i18n/fr/horizon";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count > 1 ? many : one}`;

export const financeHome = {
  hello: "Bonjour",
  sub: "voici où en est la Finance",
  subWatch: (count: number) =>
    `, avec ${plural(count, "point à surveiller", "points à surveiller")}`,
  horizon: "Horizon de la prévision",
  horizonDays: (days: number) => horizonSpan(days),
  cards: "Finance en un coup d'œil",
  brief: {
    // Lot 7 (docs/FINANCE-V2.md): the week's summary, figures chosen by
    // code (lib/assistant/finance-brief/), sentences by PO when they check.
    title: "Résumé de la semaine",
    belowReserve: (day: string) =>
      `Le solde passe sous la réserve le ${day} si rien ne bouge.`,
    reserveHeld: (days: number) =>
      `La réserve tient sur ${horizonAhead(days)}.`,
    lateCount: (count: number, amount: string) =>
      `${plural(count, "entrée en retard", "entrées en retard")}, ${amount} à relancer.`,
    week: (received: string, paid: string) =>
      `Cette semaine : ${received} encaissés, ${paid} payés.`,
    weekQuiet: "Rien n'a été encaissé ni payé cette semaine.",
    byPo: "Chiffres du code, phrase de PO",
    budget: (title: string, percent: number) =>
      `${title} a consommé ${percent} % de son budget.`,
    noProof: (count: number) =>
      count > 1
        ? `${count} dépenses attendent leur justificatif.`
        : `${count} dépense attend son justificatif.`,
    calm: "Rien d'urgent : tout suit la prévision.",
    source: "Calculé par PDS OS",
  },
  treasury: {
    title: "Trésorerie",
    // « Le solde est de 72 320 € ; dans 3 mois il sera de 71 790 €. »
    lead: "Le solde est de ",
    middle: (days: number) => ` ; dans ${horizonSpan(days)} il sera de `,
    end: ".",
    noStatement: "Aucun relevé de compte : importez-en un pour voir le solde.",
    open: "Voir la trésorerie",
  },
  low: {
    title: "Point bas et réserve",
    lead: (days: number) => `Le point bas sur ${horizonSpan(days)} tombe le `,
    below: ", et le solde passe sous la réserve le ",
    held: ", au-dessus de la réserve de ",
    end: ".",
    open: "Voir le calendrier",
  },
  // « 3 entrées ouvertes, dont 4 400 € en retard. »
  flow: { of: ", dont ", late: " en retard", end: "." },
  incoming: {
    title: "À encaisser",
    count: (count: number) =>
      count === 0
        ? "Rien n'attend d'être encaissé"
        : plural(count, "entrée ouverte", "entrées ouvertes"),
    openLate: "Voir les entrées en retard",
    open: "Voir les encaissements",
  },
  outgoing: {
    title: "À payer",
    count: (count: number, days: number) =>
      count === 0
        ? `Rien à payer d'ici ${horizonSpan(days)}`
        : `${plural(count, "dépense", "dépenses")} à payer d'ici ${horizonSpan(days)}`,
    open: "Voir les dépenses à payer",
  },
  budgets: {
    title: "Budgets",
    top: (title: string, percent: number) => `${title} a consommé ${percent} %`,
    rest: (amount: string, count: number) =>
      ` ; ${amount} disponibles sur ${plural(count, "budget", "budgets")}.`,
    none: "Aucun budget de projet en cours.",
    bar: (title: string, percent: number) => `${title} : ${percent} %`,
    open: "Voir les budgets",
  },
  proof: {
    title: "Justificatifs",
    missing: (count: number) =>
      plural(
        count,
        "dépense facturée ou payée",
        "dépenses facturées ou payées",
      ),
    missingEnd: " sans justificatif.",
    done: "Chaque dépense facturée ou payée a son justificatif.",
    open: "Ouvrir les justificatifs",
  },
  watch: {
    title: "À surveiller",
    count: (count: number) =>
      plural(count, "point demande", "points demandent"),
    end: " votre attention.",
    none: "Rien à surveiller pour l'instant.",
    open: "Voir les alertes",
  },
  actions: "Actions rapides",
  // Lot 7: « Je veux… », a question that opens PO (docs/protos/finance-midday.html v8).
  ask: {
    label: "Demander à PO",
    want: "Je veux",
    suggestions: "Questions à PO",
    lowPoint: "connaître le point bas de trésorerie des 90 prochains jours",
    late: "voir les entrées en retard",
    rest: (name: string) => `savoir ce qu'il reste sur ${name}`,
    noProof: "voir les dépenses sans justificatif",
    note: "PO lit Finance ; les chiffres viennent du code.",
    trail: ["Finance", "Vue d'ensemble"],
  },
  importStatement: "Importer un relevé Qonto",
  export: "Exporter pour le comptable",
} as const;

/** Finance's side sheet (lot 3, docs/FINANCE-V2.md): a row opened on the
 * right, the list still in sight. */
export const financeSheet = {
  close: "Fermer",
  someone: "PDS OS",
  actions: "Gestes",
  none: "—",
  yes: "Oui",
  no: "Non",
  spend: {
    // The titled blocks of the sheet.
    blocks: { spend: "La dépense", follow: "Suivi" },
    status: "Statut",
    date: "Date",
    post: "Poste",
    part: "Sous-budget",
    supplier: "Fournisseur",
    due: "Échéance",
    rebill: "Refacturable",
    rebillPlanned: "Oui, remboursement prévu",
    rebillMissing: "Oui, aucune entrée prévue",
    proof: "Justificatif",
    proofMissing: "Manquant",
    proofLater: "Pas encore",
    attachProof: "Joindre le justificatif",
    attachHere: "Rattacher à cette dépense",
    removeProof: "Retirer",
    proofSending: "Envoi du fichier…",
    proofAttached: "Justificatif rattaché",
    proofRemoved: "Retiré depuis la fiche de la dépense",
    proofType: "Un PDF, un PNG ou un JPEG de 20 Mo au plus.",
    proofFailed: "Le fichier n'a pas pu être envoyé.",
    note: "Note",
    bank: "Rattachée à la banque",
    ttc: (amount: string) => `${amount} TTC`,
    ht: (amount: string) => `${amount} HT`,
  },
  tx: {
    eyebrow: (day: string) => `Banque · ${day}`,
    day: "Date",
    reference: "Référence",
    label: "Libellé",
    source: "Source",
    sources: { csv: "Relevé importé", manual: "Ajoutée à la main" },
    matched: "Rattachée à",
    ignored: "Ignorée",
    proposal: "Proposition",
    incomeOf: "Encaissement de",
    spendOf: "Paiement de",
    acceptMatch: "Rattacher",
    chooseOther: "Rattacher à…",
  },
  income: {
    // The titled blocks of the sheet.
    blocks: { money: "L'argent", invoice: "La facture", followUp: "Relances" },
    target: "Pour",
    due: "Attendue le",
    invoice: "Facture",
    invoicedOn: "Émise le",
    sentOn: "Envoyée le",
    received: "Encaissé",
    left: "Reste à encaisser",
    late: "Retard",
    lateDays: (days: number) => `${days} jour${days > 1 ? "s" : ""}`,
    lastReminder: "Dernière relance",
    nextAction: "Prochaine action",
    note: "Note",
    activity: "Encaissements et relances",
    receipt: (amount: string) => `Encaissement de ${amount}`,
    reminder: "Relance notée",
    ht: (amount: string) => `${amount} HT`,
  },
} as const;
