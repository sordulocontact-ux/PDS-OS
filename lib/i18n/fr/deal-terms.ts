// The terms of a deal, named parties and terms added by hand (Ibé, réunion
// du 30/11/2026; proto « Parcours d'un deal » v5, fiches `term` and `add`).

export const dealTerms = {
  parties: {
    pds: "PDS Records",
    pdsRole: "Label",
    artistRole: "Artiste",
    artistFallback: "L'artiste",
    // A line of a split written before 02/12/2026: no party named.
    unknown: "Partie non nommée",
  },
  split: {
    label: "Répartition",
    // `total` is already said with its « % » (formatShare).
    total: { ok: "100 %", todo: (total: string) => total },
    share: (who: string) => `Part de ${who}`,
    role: (who: string) => `Rôle de ${who}`,
    remove: (who: string) => `Retirer ${who}`,
    addParty: "Ajouter une partie",
    addPartyTitle: "Ajouter une partie",
    addPartySubmit: "Ajouter",
    party: "Partie",
    partyRequired: "Choisissez une partie.",
    partyAlready: "Cette partie est déjà dans la répartition.",
    // A line with no party yet (a split written before 02/12/2026).
    choose: "Choisir la partie",
  },
  errors: {
    few: (min: number) =>
      min > 1
        ? `Nommez au moins ${min} parties.`
        : "Nommez au moins une partie.",
    party: "Choisissez la partie de chaque ligne.",
    role: "Choisissez le rôle de chaque partie.",
    share: "Donnez la part de chaque partie.",
    twice: "Chaque partie n'apparaît qu'une fois.",
    missing: (share: string) =>
      `La répartition doit faire 100 % : il manque ${share}.`,
    over: (share: string) =>
      `La répartition doit faire 100 % : ${share} de trop.`,
    label: "Nommez le terme.",
    value: "Dites ce qui est convenu.",
    missingCount: (n: number) =>
      n > 1 ? `${n} champs à compléter.` : "Un champ à compléter.",
  },
  custom: {
    add: "Ajouter un terme",
    title: "Ajouter un terme",
    submit: "Ajouter",
    save: "Enregistrer le terme",
    label: "Terme",
    placeholder: "Compte YouTube",
    value: "Ce qui est convenu",
    done: "Terme ajouté",
    saved: "Terme enregistré",
    remove: "Retirer le terme",
    removeTitle: (label: string) => `Retirer « ${label} » ?`,
    removeBody:
      "Il ne sera plus dans la négociation ni dans le prochain deal memo.",
    removeConfirm: "Retirer",
    removing: "Retrait…",
    removed: "Terme retiré",
  },
  // A term PO read in a call (proto `termCard`): to check by a person.
  proposal: {
    toCheck: "À vérifier",
    confirm: "Confirmer",
    edit: "Modifier",
    dismiss: "Écarter",
    confirmed: (label: string) => `Terme confirmé : ${label}`,
    dismissed: "Proposition écartée",
    // « Call du Jeu. 10/12/2026 », opening its transcript.
    call: (day: string) => `Call du ${day}`,
    openPassage: (call: string) =>
      `Voir le passage dans le ${call.charAt(0).toLowerCase()}${call.slice(1)}`,
  },
} as const;
