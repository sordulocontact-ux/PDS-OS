/**
 * The common call form (components/calls/prep/), the same in every module:
 * Cadrage, Stratégie, Conception, Production, Master. Words of the proto
 * « Projet complet » (docs/protos/src/mk.js `prepGate`, `whoChips`,
 * `agendaRow`, `newPersonModal`).
 */
export const callPrep = {
  heading: { exchange: "Nouvel échange", call: "Nouveau call" },
  // Participants, as in Teams or Outlook: one field of chips.
  participants: "Participants",
  add: "Ajouter",
  addFirst: "Ajouter des participants",
  suggestions: "Personnes à inviter",
  team: "Équipe",
  external: "Externe",
  externalTag: "externe",
  remove: (name: string) => `Retirer ${name}`,
  inviteEmail: (email: string) => `Inviter ${email}`,
  inviteEmailDetail: "par e-mail, une fiche est créée dans le Réseau",
  inviteEmailOnly: "par e-mail",
  createContact: (name: string) => `Créer la fiche de « ${name} »`,
  createContactDetail: "dans le Réseau, puis l'inviter",
  // Who a member is, in the suggestions and the chip's tooltip.
  // A creative director not yet on the project joins it by the invitation.
  roles: {
    owner: "Responsable du projet",
    team: "Équipe du projet",
    direction: "Direction",
    creative: "Direction créative · rejoint le projet",
  },
  // How an external hears of the call.
  how: {
    app: "dans PDS OS",
    link: "invitation sur son lien privé",
    email: "invitation par e-mail",
  },
  tooltip: (detail: string, how: string) => `${detail} · ${how}`,
  externals: (list: string) => `Externes : ${list}.`,
  externalOf: (name: string, how: string) => `${name} (${how})`,
  tooFew: "Un échange réunit au moins deux personnes.",
  contactWithoutEmail: (name: string) =>
    `${name} n'a pas d'e-mail dans le Réseau : complétez sa fiche, ou tapez son adresse pour l'inviter.`,
  emailInvalid:
    "Tapez une adresse e-mail complète (nom@domaine.fr) pour inviter quelqu'un d'extérieur.",
  // When and how.
  date: "Date",
  dateMissing: "Choisissez le jour.",
  time: "Heure",
  timeMissing: "Indiquez l'heure.",
  format: "Format",
  formats: { video: "Visio", in_person: "Sur place" },
  link: "Lien de la visio",
  linkHint:
    "Collez le lien d'une visio (Meet, Zoom, Teams…) si vous en avez un ; sinon ajoutez-le plus tard sur la page du call.",
  linkGoogle:
    "Le lien Google Meet est créé à la confirmation et Google envoie l'invitation par e-mail.",
  linkInvalid: "Le lien de visio doit commencer par https://.",
  // Agenda.
  agenda: "Ordre du jour",
  agendaEmpty: "Aucun point pour l'instant : ajoutez ce qu'il faut aborder.",
  addPoint: "Ajouter un point",
  pointMissing: "Écrivez le point à ajouter.",
  pointLabel: (n: number) => `Point ${n} de l'ordre du jour`,
  move: (topic: string) => `Déplacer « ${topic} » (flèches haut et bas)`,
  dragHint: "Glisser pour déplacer",
  up: (topic: string) => `Monter « ${topic} »`,
  down: (topic: string) => `Descendre « ${topic} »`,
  edit: (topic: string) => `Modifier « ${topic} »`,
  removePoint: (topic: string) => `Retirer « ${topic} »`,
  save: "Enregistrer",
  cancel: "Annuler",
  moved: (topic: string, n: number) =>
    `« ${topic} » est maintenant le point ${n}.`,
  // The duration of each point (PROJ-UX-03) and the total.
  minutesLabel: (topic: string) => `Durée de « ${topic} », en minutes`,
  minutes: (n: number) => `${n} min`,
  total: (n: number) => `Environ ${n} min`,
  // Written in the Google event's description (lib/calls/prep/invitation.ts).
  invitation: {
    goal: (goal: string) => `Objectif : ${goal}`,
    agenda: (minutes: number) => `Ordre du jour (environ ${minutes} min) :`,
    point: (n: number, topic: string, minutes: number) =>
      `${n}. ${topic} · ${minutes} min`,
    documents: (names: string) => `Documents : ${names}`,
    fact: (label: string, value: string) => `${label} : ${value}`,
    footer: "Préparé dans PDS OS.",
  },
  // « Objectif de l'échange », not to be mixed up with the Cadrage's
  // dimension « Objectif » in the agenda (Figma PDS OS 304:20801).
  goal: "Objectif de l'échange",
  goalMissing: "Dites en une phrase à quoi sert l'échange.",
  documents: "Documents",
  // Buttons.
  review: "Voir le récapitulatif",
  back: "Revenir au choix",
  startDirectly: "Commencer directement plutôt",
  missingCount: (n: number) =>
    n > 1 ? `${n} champs à compléter.` : "Un champ à compléter.",
  // The summary, at the same place.
  // Its title is the call's name, its block the planned call's.
  recap: {
    whenValue: (when: string, format: string) => `${when} · ${format}`,
    invitations: "Les invitations partent à la confirmation.",
    invitationsExternal: (names: string, many: boolean) =>
      `Les invitations partent à la confirmation : ${names} ${many ? "sont externes" : "est externe"}.`,
    confirm: "Confirmer et inviter",
    confirming: "Création…",
    edit: "Modifier",
  },
  created: { exchange: "Échange créé", call: "Call créé" },
  failed: "L'échange n'a pas pu être créé. Réessayez.",
  forbidden: "Seul le responsable du projet prépare ses échanges.",
  locked: "Cette étape est fermée : l'échange ne peut plus être préparé ici.",
  // Once created, in the step.
  planned: {
    when: "Quand",
    organizer: "Organisé par",
    link: "Lien de la visio",
    copy: "Copier le lien",
    copied: "Lien copié",
    participants: "Participants",
    agenda: "Ordre du jour",
    record: {
      exchange: "Enregistrer l'échange",
      call: "Enregistrer le call",
    },
    waiting: (name: string, what: string) => `En attente de ${name} : ${what}`,
    // « Annuler l'échange » beside « Enregistrer… » while nothing is
    // recorded, in every module (Sacha 28/10 for the Cadrage, 04/12/2026
    // for all: « je ne pouvais pas annuler pour commencer direct »).
    cancel: {
      label: {
        exchange: "Annuler l'échange",
        call: "Annuler le call",
      },
      title: {
        exchange: "Annuler l'échange ?",
        call: "Annuler le call ?",
      },
      body: (noun: "exchange" | "call", when: string) =>
        `${noun === "exchange" ? "L'échange" : "Le call"} du ${when} est supprimé, avec son invitation. Vous revenez au choix de départ.`,
      keep: {
        exchange: "Garder l'échange",
        call: "Garder le call",
      },
      pending: "Annulation…",
      done: {
        exchange: "Échange annulé",
        call: "Call annulé",
      },
      googleFailed:
        "Annulé, mais Google n'a pas pu retirer l'invitation : prévenez les participants.",
      errors: {
        recorded: "Il a déjà été enregistré : il ne peut plus être annulé.",
        forbidden: "Seul le responsable peut l'annuler.",
        generic: "L'annulation n'a pas abouti. Réessayez.",
      },
    },
    // Beside « Réessayer » when the transcription or the report failed, in
    // every module (Ibé 02/12 for the Cadrage, Sacha 04/12/2026 for all):
    // the module goes on, the transcript stays in Notes.
    continueWithoutReport: "Continuer sans le compte rendu",
  },
  // What each module computes for its call (titles, facts, notes).
  kinds: {
    framing: {
      title: "Échange de cadrage",
      subjects: "Ce qui manque ou reste à confirmer, dimension par dimension",
    },
    strategy: {
      title: "Échange stratégique",
      documents: (artist: string | null) =>
        artist
          ? `Brief de cadrage validé · Fiche artiste de ${artist}`
          : "Brief de cadrage validé",
      subjects:
        "Les 8 dimensions de la Stratégie, une par point de l'ordre du jour",
      // The proto's objective (PREP_CALL.strat).
      goal: (title: string) =>
        `Cadrer la sortie de « ${title} » : positionnement, publics, narratif, dispositif, livrables, calendrier, budget et objectifs.`,
    },
    design: {
      title: "Échange créatif",
      deliverables: "Livrables",
      documents: "Brief de sortie · Fiches Livrables",
    },
    production: {
      title: (deliverable: string) => `Call de production · ${deliverable}`,
      documents: (deliverable: string) =>
        `Fiche Livrable « ${deliverable} » · Brief créatif`,
      open: "Points ouverts",
      openSource: "Fiche Livrable › Points à préciser",
    },
    technical: {
      title: (deliverable: string) => `Call technique · ${deliverable}`,
    },
    master: {
      title: "Échange sur le Brief Mix/Master",
      goal: "Compléter le Brief Mix/Master avec l'ingénieur : ce qu'il ne dit pas encore.",
      note: "L'ordre du jour vient de ce que le Brief ne sait pas encore.",
    },
    subjects: "Sujets",
    none: "Aucun",
  },
  // The Réseau fiche created from the field.
  newPerson: "Nouvelle fiche dans le Réseau",
} as const;
