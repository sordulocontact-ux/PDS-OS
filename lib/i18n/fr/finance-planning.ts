/** Finance › Planning: the month's moves as a calendar (Sacha 15/11/2026,
 * after Midday). */

const plural = (count: number, one: string, many: string) =>
  `${count} ${count > 1 ? many : one}`;

export const financePlanning = {
  title: "Planning",
  // The month as a grid or as the list of its moves with the balance after
  // each (Trésorerie's former calendar, Sacha 30/11/2026).
  views: { label: "Affichage", month: "Calendrier", list: "Liste" },
  grid: (month: string) => `Mouvements de ${month}`,
  list: (month: string) => `Jours de ${month} avec des mouvements`,
  totals: {
    label: "Total du mois",
    in: "Entrées",
    out: "Sorties",
  },
  // A day too full for its cell: the rest opens with the day.
  more: (count: number) => `+${count}`,
  // Where each move comes from.
  origins: {
    income: "Entrée",
    spend: "Dépense",
    paid: "Dépenses payées",
    orchard: "Avance The Orchard",
    show: "Émission",
    pay_later: "Pay Later",
    recurring: "Charge récurrente",
  },
  // A move opened in the side sheet, without leaving the page.
  record: {
    back: "Retour au jour",
    spends: "Voir dans Dépenses",
    incomes: "Voir dans Entrées",
    fundings: "Voir dans Financements",
    recurring: "Voir la charge récurrente",
    missing: "Cette fiche n'est plus dans la liste.",
  },
  paidLabel: "Dépenses payées",
  installmentLabel: "Mensualité Pay Later",
  // « Dépense · Prévue », the origin then the state (feminine for a spend
  // and an income).
  state: { real: "Réelle", forecast: "Prévue" },
  late: "En retard",
  lateSince: (day: string) => `en retard depuis le ${day}`,
  marks: {
    reserve: "Sous la réserve",
    low: "Point bas",
    low_under: "Point bas",
  },
  // A day as a screen reader says it, with its figures.
  day: ({
    name,
    count,
    lates,
    inAmount,
    outAmount,
    balance,
    marks,
  }: {
    name: string;
    count: number;
    lates: number;
    inAmount: string | null;
    outAmount: string | null;
    balance: string | null;
    marks: string[];
  }) =>
    [
      name,
      count === 0
        ? "aucun mouvement"
        : plural(count, "mouvement", "mouvements"),
      lates > 0 ? plural(lates, "en retard", "en retard") : null,
      inAmount && `entrées ${inAmount}`,
      outAmount && `sorties ${outAmount}`,
      balance && `solde ${balance}`,
      ...marks,
    ]
      .filter(Boolean)
      .join(", "),
  sheet: {
    eyebrow: (count: number) =>
      `Planning · ${count === 0 ? "aucun mouvement" : plural(count, "mouvement", "mouvements")}`,
    before: "Solde avant",
    after: "Solde après",
    // The large figure of the sheet is the balance at the end of the day.
    endOfDay: "Solde en fin de journée",
    in: "Entrées",
    out: "Sorties",
    // No move that way that day.
    none: "—",
    moves: "Mouvements",
    // The block of the day's figures.
    figures: "Le solde",
    balanceAfter: "Solde après :",
    open: (origin: string) => `Ouvrir · ${origin}`,
    unknown: "—",
  },
  // Who writes Finance adds a move on the day opened (Ibé, 30/11/2026).
  add: {
    income: "Ajouter une entrée",
    spend: "Ajouter une dépense",
  },
  // A move dragged to another day, or its date changed from its record
  // (the same action, the keyboard's way).
  move: {
    change: "Changer la date",
    field: "Nouvelle date",
    done: "Date changée",
    errors: {
      invalid: "Cette date n'est pas valide.",
      past: "Choisissez aujourd'hui ou un jour à venir.",
      forbidden: "Vous ne pouvez pas changer cette date.",
      missing: "Ce mouvement n'existe plus.",
      paid: "Une dépense payée garde le jour où elle est sortie.",
      recurring:
        "Cette dépense vient d'une charge récurrente : sa date se change dans la charge.",
      followsInvoice:
        "Cette dépense suit sa facture : sa date se change sur la facture.",
      cancelled: "Cette entrée est annulée.",
      settled: "Cette entrée est déjà reçue.",
      beforeInvoice: (day: string) =>
        `L'échéance ne peut pas précéder la facture, datée du ${day}.`,
    },
  },
  noStatement:
    "Sans relevé du compte, le planning ne montre que ce qui est déjà entré ou sorti. Le solde se saisit dans Trésorerie.",
  beyond: (day: string) =>
    `La prévision s'arrête le ${day} : au-delà, rien n'est encore compté.`,
  empty: "Aucun mouvement ce mois-ci.",
};
