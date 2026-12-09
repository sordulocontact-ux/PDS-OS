/** The negotiation objective of a deal (lot 1 of Ibé's deal journey,
 * réunion du 30/11/2026): written before the call by the project's owner
 * (or the direction), validated by the direction, seen by the business
 * manager during the call. */
export const dealObjective = {
  section: "Objectif de négociation",
  title: {
    write: "Écrire l'objectif de négociation",
    fix: "Corriger l'objectif de négociation",
    decide: "Valider l'objectif de négociation",
  },
  badges: {
    pending: "À valider",
    validated: "Validé",
    changes_requested: "Modification demandée",
    replaced: "Remplacé",
  },
  fields: {
    master: "Part du master",
    advance: "Avance ou cachet",
    credits: "Crédits",
    why: "Pourquoi",
    atLeast: "Au moins",
    atMost: "Au plus",
    to: "à",
    advanceMax: "Avance au plus, en euros HT",
  },
  advance: { none: "Pas d'avance", max: "Au plus" },
  pds: "PDS Records",
  pdsRole: "Label",
  artistRole: "Artiste",
  artistFallback: "L'artiste",
  rest: "le reste",
  total: { ok: "100 %", todo: "À compléter" },
  addParty: "Ajouter une partie",
  addPartyTitle: "Ajouter une partie",
  party: "Partie",
  partyRequired: "Choisissez une personne ou une structure du Réseau.",
  partyAlready: "Cette partie est déjà dans l'objectif.",
  addPartySubmit: "Ajouter",
  removeParty: (name: string) => `Retirer ${name}`,
  defaultCredits: (artist: string) => `${artist} en featuring`,
  // Read: libellé à gauche, valeur à droite (proto objKV).
  read: {
    // « entre 50 % et 70 % »
    between: (min: string, max: string) =>
      min === max ? min : `entre ${min} et ${max}`,
    // « 30 à 50 % », the artist's rest
    span: (min: string, max: string) =>
      min === max ? `${max} %` : `${min} à ${max} %`,
    noAdvance: "Pas d'avance",
    advanceMax: (amount: string) => `${amount} au plus`,
  },
  buttons: {
    send: "Envoyer l'objectif à la direction",
    answer: "Répondre et renvoyer à la direction",
    validate: "Valider l'objectif",
    changes: "Demander une modification",
    edit: "Modifier",
    cancel: "Annuler",
  },
  changes: {
    title: "Demander une modification",
    reason: "Ce qui doit changer",
    outcome: "demander une modification",
  },
  // Toasts and the result's banner: the button's verb.
  done: {
    sent: "Objectif de négociation envoyé à la direction",
    validated: "Objectif de négociation validé",
    changes: "Modification demandée",
  },
  next: {
    direction: "la direction",
    validate: "valider l'objectif de négociation",
    fix: "corriger l'objectif de négociation",
    planCall: "caler le call",
    negotiate: "négocier avec cet objectif",
  },
  wait: "En attente de la direction : valider l'objectif de négociation.",
  // What PO reads of it (lib/assistant/read/deals.ts).
  po: {
    line: (state: string, facts: string[]) =>
      `Objectif de négociation (${state}) : ${facts.join(" ; ")}.`,
    pds: (range: string) => `part du master pour PDS ${range}`,
    party: (name: string, range: string) => `${name} ${range}`,
    rest: (artist: string, rest: string) => `${artist} garde ${rest}`,
    credits: (text: string) => `crédits : ${text}`,
    why: (text: string) => `pourquoi : ${text}`,
  },
  errors: {
    pds: "Donnez la part du master pour PDS : au moins, puis au plus (de 0 à 100 %).",
    partyRange:
      "Donnez la fourchette de cette partie : au moins, puis au plus.",
    partyTwice: "Cette partie apparaît deux fois.",
    over: "Les parts minimales dépassent 100 %.",
    advance:
      "Donnez le montant maximal de l'avance, ou choisissez « Pas d'avance ».",
    missingCount: (n: number) =>
      n > 1 ? `${n} champs à corriger.` : "Un champ à corriger.",
  },
  // The database's refusals (submit_deal_objective, decide_deal_objective).
  refusals: {
    objective_range_invalid:
      "Une fourchette est incomplète ou hors de 0 à 100 % : au moins, puis au plus.",
    objective_party_twice: "Une partie apparaît deux fois.",
    objective_party_not_found:
      "Une partie n'est plus dans le Réseau : retirez-la et choisissez-la de nouveau.",
    objective_over_full: "Les parts minimales dépassent 100 %.",
    objective_advance_invalid:
      "Donnez le montant maximal de l'avance, ou choisissez « Pas d'avance ».",
    objective_too_many_parties: "Dix autres parties au plus.",
    objective_music_only:
      "L'objectif de négociation concerne un deal Musique (la part du master).",
    objective_not_pending: "Cet objectif n'attend plus de décision.",
  } as Record<string, string>,
  // A term against the validated objective, on its card (proto, cmpOf).
  check: {
    within: "Dans l'objectif",
    belowShare: (min: string) => `Sous l'objectif : au moins ${min}`,
    noAdvance: "Hors objectif : pas d'avance",
    aboveAdvance: (max: string) => `Hors objectif : ${max} au plus`,
  },
} as const;
