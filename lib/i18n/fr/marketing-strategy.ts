// La Stratégie du Marketing par action (proto marketing-action.html):
// Démarrer → Brief de sortie, validé sur la même page par la direction.

export const marketingStrategy = {
  title: "Stratégie",
  back: "Retour à la Stratégie",
  direction: "la direction",
  points: { start: "Démarrer", brief: "Brief de sortie" },
  todo: {
    write: "Écrire le Brief de sortie",
    send: (name: string) => `Envoyer à ${name}`,
    resend: (name: string) => `Renvoyer à ${name}`,
    validate: "Valider la stratégie",
  },
  start: {
    // The first screen of the Stratégie (Sacha 17/12/2026).
    ask: "Comment voulez-vous commencer ?",
    exchange: "Préparer un échange",
    direct: "Commencer directement",
    departure: "Départ",
    withExchange: (day: string) => `Échange du ${day}`,
    withoutExchange: "Sans échange",
  },
  sections: {
    release: "La sortie",
    releases: "Les sorties",
    positioning: "Positionnement",
    actions: "Actions",
    previous: "Déjà dit",
  },
  facts: {
    releaseOn: "Sortie le",
    envelope: "Enveloppe",
    objective: "Objectif",
    kpis: "KPIs",
    priority: "Priorité",
    positioning: "Positionnement",
    audience: "Public",
    narrative: "Narratif",
    none: "—",
    // Said in words where a value is not known, never a lone dash.
    dateUnset: "Date pas encore fixée",
    envelopeUnset: "Pas encore définie",
    actionDateUnset: "Date à fixer",
    sources: {
      framingTime: "Brief de cadrage › Temporalité",
      framingBudget: "Brief de cadrage › Budget",
      framingObjective: "Brief de cadrage › Objectif",
      releases: "Sorties",
    },
    exchange: (day: string, quote: string) =>
      `Échange du ${day} : « ${quote} »`,
    // Under the envelope, its one « reste » (restOf).
    rest: (amount: string) => `Reste ${amount}`,
    restLabel: "Part de l'enveloppe déjà prévue",
    slot: {
      positioning: "Écrire le positionnement",
      audience: "Écrire le public",
    },
    toWrite: "À écrire",
    edit: (label: string) => `Modifier : ${label}`,
    editedBy: (name: string) => `Modifié par ${name}`,
  },
  errors: {
    positioning: "Écrivez le positionnement.",
    audience: "Dites à qui s'adresse la sortie.",
    actions: "Ajoutez au moins une action.",
    name: "Nommez l'action.",
    typeLocked: "Cette action a commencé : son type ne change plus.",
    proposals: (n: number) =>
      n === 1
        ? "Gardez ou retirez la proposition de PO."
        : `Gardez ou retirez les ${n} propositions de PO.`,
    reason: "Dites ce qu'il faut modifier.",
    // Beside « Envoyer », after a try with something missing.
    missing: (n: number) =>
      n === 1
        ? "Une information manque : elle est indiquée en rouge."
        : `${n} informations manquent : elles sont indiquées en rouge.`,
  },
  // The Brief read as a document by who validates it (and by everyone once it
  // is validated): its card, its state, its decision under the reading.
  doc: {
    title: (version: number) => `Brief de sortie · version ${version}`,
    states: {
      sent: "En attente de validation",
      approved: "Validé",
      changes_requested: "Modification demandée",
      pending: "Brouillon",
      superseded: "Remplacé",
    },
    actionsOf: (release: string) => `Actions · ${release}`,
    changesTitle: "Demander une modification",
  },
  rest: "Reste de l'enveloppe",
  form: {
    save: "Enregistrer",
    cancel: "Annuler",
    saved: "Enregistré.",
  },
  decide: {
    validate: "Valider la stratégie",
    changes: "Demander une modification",
    reason: "Ce qu'il faut modifier",
    sendChanges: "Envoyer la demande",
    validated: (n: number) =>
      n === 1
        ? "Stratégie validée. L'action est dans le rétroplanning."
        : `Stratégie validée. Les ${n} actions sont dans le rétroplanning.`,
    asked: "Modification demandée.",
  },
  sent: (name: string) =>
    `Brief envoyé. En attente de ${name} : valider la stratégie.`,
  note: (name: string, text: string) =>
    `${name} (demander une modification) : « ${text} »`,
  export: "Exporter en PDF",
  pdf: {
    fileName: (project: string) => `Brief de sortie - ${project}.pdf`,
    pending: "Export en cours…",
    failed: "L'export a échoué. Réessayez.",
    title: (project: string) => `Brief de sortie · ${project}`,
    retro: "Rétroplanning",
  },
};
