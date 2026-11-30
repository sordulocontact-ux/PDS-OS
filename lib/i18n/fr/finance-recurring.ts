/** Finance › Dépenses › « Récurrentes »: the charges that come back each
 * month, quarter or year (Ibé, 17/11/2026), their due days born as spends;
 * added from the one « Ajouter une dépense » (Sacha, 30/11/2026). */

export const financeRecurring = {
  errors: {
    forbidden:
      "Seules la direction et la Finance modifient les charges récurrentes.",
    invalid: "Certaines informations ne sont pas valides.",
    endsBeforeFirst: "La fin ne peut pas précéder la première échéance.",
    notFound: "Cette charge n'existe plus.",
    generic: "L'enregistrement n'a pas abouti. Réessayez.",
    // The charge is saved, its spends due today are not born yet: the
    // night's run will create them.
    notGenerated:
      "Charge enregistrée. Les échéances déjà dues seront créées cette nuit.",
  },
  done: {
    created: "Charge récurrente enregistrée",
    changed: "Charge récurrente modifiée",
    stopped: "Charge récurrente arrêtée",
  },
  loadError: "Les charges récurrentes n'ont pas pu être chargées.",
  // The first choice of « Ajouter une dépense ».
  kind: {
    label: "Type de dépense",
    once: "Ponctuelle",
    recurring: "Récurrente",
  },
  // The page's view next to « Toutes » and « Sans justificatif ».
  tab: "Récurrentes",
  search: "Rechercher",
  searchLabel: "Rechercher dans les charges récurrentes",
  noResult: (query: string) => `Aucune charge ne correspond à « ${query} ».`,
  emptyTitle: "Aucune charge récurrente.",
  emptyView: "Aucune charge arrêtée.",
  emptyRunning: "Aucune charge en cours.",
  edit: "Modifier",
  stop: "Arrêter",
  views: { label: "Charges", running: "En cours", stopped: "Arrêtées" },
  total: {
    title: "Charges fixes / mois",
    caption: (count: number) =>
      `${count} ${count > 1 ? "charges en cours" : "charge en cours"}`,
  },
  frequencies: {
    monthly: "Chaque mois",
    quarterly: "Chaque trimestre",
    yearly: "Chaque année",
  },
  columns: {
    label: "Charge",
    amount: "Montant",
    frequency: "Fréquence",
    next: "Prochaine échéance",
    envelope: "Budget",
    actions: "Gestes",
  },
  autopaid: "Prélevée",
  // « jusqu'au 31/12 »
  until: (day: string) => `jusqu'au ${day}`,
  ended: (day: string) => `Arrêtée ${day}`,
  amountHt: (amount: string) => `${amount} HT`,
  amountTtc: (amount: string) => `${amount} TTC`,
  rowActions: (label: string) => `Actions pour « ${label} »`,
  sheet: {
    amount: "Montant",
    perMonth: "Par mois",
    frequency: "Fréquence",
    next: "Prochaine échéance",
    first: "Première échéance",
    ends: "Jusqu'au",
    envelope: "Budget",
    supplier: "Fournisseur",
    payment: "Règlement",
    autopaid: "Prélevée automatiquement",
    manual: "À payer à l'échéance",
    over: "Terminée",
  },
  form: {
    newTitle: "Nouvelle charge récurrente",
    editTitle: "Modifier la charge",
    label: "Libellé",
    amount: "Montant HT (€)",
    vat: "TVA",
    ttc: (amount: string) => `Soit ${amount} TTC`,
    // The same word as the spend form's.
    envelope: "Pour",
    envelopePlaceholder: "Choisir un budget",
    envelopeSearch: "Rechercher un budget",
    envelopeNone: "Aucun budget ne correspond.",
    offBudget: "Hors budget",
    supplier: "Fournisseur",
    frequency: "Fréquence",
    firstOn: "Première échéance",
    endsOn: "Jusqu'au",
    autopaid: "Prélevée automatiquement",
    vatSearch: "Rechercher un taux",
    vatNone: "Aucun taux ne correspond.",
    // The only line of the edit form: what a change reaches.
    editNote: "Seules les échéances à venir changent.",
    labelMissing: "Indiquez le libellé.",
    amountInvalid: "Indiquez un montant supérieur à 0.",
    envelopeMissing: "Choisissez un budget.",
    firstOnMissing: "Indiquez la première échéance.",
    endsBeforeFirst: "La fin ne peut pas précéder la première échéance.",
    missingCount: (count: number) =>
      count > 1
        ? `${count} champs sont à compléter.`
        : "Un champ est à compléter.",
    save: "Enregistrer",
    saving: "Enregistrement…",
  },
  stopDialog: {
    title: (label: string) => `Arrêter « ${label} » ?`,
    body: "Plus aucune échéance ne sera créée. Les dépenses déjà créées restent.",
    confirm: "Arrêter la charge",
    pending: "Arrêt…",
  },
  // On a spend born of a charge.
  spend: { badge: "Récurrente", fact: "Charge récurrente", open: "Ouvrir" },
};
