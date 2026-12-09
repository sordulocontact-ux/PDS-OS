/** Finance › the client invoices: their PDF, VAT, deal, owner, reminders
 * and credit notes (Ibé's ticket « Cockpit Finance », lot 2, 13/11/2026). */

export const clientInvoices = {
  fields: {
    vat: "TVA",
    vatRate: (bp: number) =>
      bp === 0 ? "Sans TVA" : `${String(bp / 100).replace(".", ",")} %`,
    vatUnknown: "Non précisée",
    ht: (amount: string) => `Soit ${amount} HT`,
    deal: "Deal",
    owner: "Responsable",
    ownerHint: "Celui qui suit l'encaissement et relance.",
    // The income's form as its sheet (Sacha 30/11/2026).
    target: "Pour",
    targetPlaceholder: "Aucun",
    targetKinds: { project: "Projet", artist: "Artiste", deal: "Deal" },
    amountUnit: "€ TTC",
    invoiceMore: "Facture",
    noteMore: "Note",
    fileNone: "Pas encore",
    fileJoin: "Joindre la facture",
    fileReplace: "Remplacer",
    sentOn: "Envoyée le",
    file: "PDF de la facture",
    fileHint:
      "La facture émise par votre outil de facturation ou le comptable.",
    fileKept: (name: string) => `Facture : ${name}`,
    fileChosen: (name: string) => name,
    removeFile: "Retirer le PDF",
  },

  file: {
    type: "Un PDF, ou une image PNG ou JPEG.",
    size: "Le fichier dépasse 20 Mo.",
    failed: "Le fichier n'a pas pu être envoyé. Réessayez.",
  },

  actions: {
    // An expected income with no invoice yet: its form, at « Facture »
    // (UX test of 15/11/2026).
    addInvoice: "Saisir la facture",
    addInvoiceDescription: (label: string) => `Facture de « ${label} »`,
    markSent: "Marquer envoyée",
    remind: "Noter une relance",
    credit: "Émettre un avoir",
    openFile: "Ouvrir la facture",
  },

  // The invoice first, read beside its form (ticket « Facture à gauche »,
  // 02/12/2026): « Ajouter une entrée » and « Saisir la facture ».
  document: {
    drop: "Déposez la facture",
    hint: "PDF, PNG ou JPEG : le formulaire se remplit d'après lui.",
    skipNew: "Saisir sans facture",
    skipInvoice: "Saisir sans fichier",
    reading: "Lecture de la facture…",
    show: "Voir la facture",
    hide: "Masquer la facture",
    replace: "Remplacer",
    replacing: "Lecture…",
    // What the invoice does not say, said where the form is.
    planned: (amount: string) => `Prévu ${amount}`,
    plannedOn: (day: string) => `Prévue le ${day}`,
    // The invoice dropped is an expected income's.
    match: (label: string, amount: string, day: string) =>
      `Correspond à « ${label} » (${amount}, attendue le ${day})`,
    useMatch: "Saisir la facture sur cette entrée",
    matching: "Ouverture…",
    matchFailed: "Cette entrée n'a pas pu être ouverte. Réessayez.",
    // The invoice of an income, seen large from its sheet or its table.
    view: {
      preview: (name: string) => `Voir la facture ${name}`,
      open: (number: string) => `Ouvrir la facture ${number}`,
    },
  },

  // The follow-up of a late invoice (« Relances » of the ticket).
  followUp: {
    columns: {
      late: "Retard",
      owner: "Responsable",
      last: "Dernière relance",
      next: "Prochaine action",
    },
    days: (count: number) => (count <= 1 ? `${count} jour` : `${count} jours`),
    never: "Jamais relancée",
    lastOn: (day: string, channel: string) => `${day} · ${channel}`,
    nextOn: (action: string, day: string | null) =>
      day ? `${action} · ${day}` : action,
  },

  channels: {
    email: "E-mail",
    phone: "Appel",
    meeting: "Rendez-vous",
    letter: "Courrier",
    other: "Autre",
  },

  reminderForm: {
    title: "Noter une relance",
    description: (label: string) => `Relance de « ${label} »`,
    earlier: "Relances déjà faites",
    remove: "Retirer",
    removeTitle: "Retirer cette relance ?",
    removeBody: "L'historique la garde.",
    removing: "Retrait…",
    remindedOn: "Date de la relance",
    channel: "Comment",
    note: "Ce qui a été dit",
    nextTitle: "Prochaine action",
    nextAction: "Action",
    nextActionOn: "Pour le",
    save: "Enregistrer",
    saving: "Enregistrement…",
    errors: {
      remindedOn: "Indiquez la date de la relance.",
      future: "La date de la relance n'est pas encore passée.",
    },
  },

  creditForm: {
    title: "Émettre un avoir",
    description: (label: string, number: string) =>
      `Facture ${number} de « ${label} »`,
    earlier: "Avoirs déjà émis",
    number: "Numéro de l'avoir",
    issuedOn: "Date d'émission",
    amount: "Montant de l'avoir",
    remaining: (amount: string) =>
      `Au plus ${amount}, ce qui reste à encaisser.`,
    reason: "Motif",
    file: "PDF de l'avoir",
    fileJoin: "Joindre l'avoir",
    fileHint: "L'avoir émis par votre outil de facturation ou le comptable.",
    save: "Émettre l'avoir",
    saving: "Enregistrement…",
    errors: {
      number: "Indiquez le numéro de l'avoir.",
      issuedOn: "Indiquez la date d'émission.",
      beforeInvoice: "L'avoir ne peut pas précéder la facture.",
      amount: "Indiquez un montant en euros.",
      over: (amount: string) => `Au plus ${amount}.`,
      reason: "Donnez le motif.",
    },
    line: (number: string, amount: string, day: string) =>
      `${number} · ${amount} · ${day}`,
  },

  done: {
    sent: "Facture marquée envoyée",
    reminder: "Relance enregistrée",
    reminderRemoved: "Relance retirée",
    credit: "Avoir enregistré",
  },
} as const;
