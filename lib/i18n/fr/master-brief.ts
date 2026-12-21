// The Brief step of the Master as a document (proto `master-v2.html`):
// how to start it, each fact with its source, changed in place, then
// « Enregistrer le Brief ».

export const masterBrief = {
  // A question asked to the viewer goes first (lot 4 of Ibé's feedback).
  lead: {
    more: "Le Brief en cours",
  },
  prefilled: {
    label: "Déjà pré-rempli",
    value: "Ingénieur, validatrice, livrables, formats et dates",
    source: "Cadrage, Réseau, Catalogue",
  },
  start: {
    legend: "Comment voulez-vous remplir le Brief ?",
    direct: "Commencer directement",
    directBody: (creatives: string | null) =>
      creatives
        ? `Tout ce qui est connu est déjà là. PO pose à ${creatives} la question de la direction artistique ; vous complétez le reste.`
        : "Tout ce qui est connu est déjà là ; vous complétez le reste.",
    exchange: "Préparer un échange",
    exchangeBody:
      "Un call avec l'équipe et l'ingénieur ; PO propose ensuite les réponses, avec leurs citations.",
    directInstead: "Commencer directement plutôt",
    started: "Brief démarré",
    exchangeChosen: "Échange à préparer",
  },
  document: {
    title: "Brief du master",
    saved: (day: string, by: string | null) =>
      by ? `Enregistré ${day} par ${by}` : `Enregistré ${day}`,
    notSaved:
      "Pas encore enregistré : ce qui est déjà connu du projet est pré-rempli · ce que l'ingénieur recevra, sans les tarifs",
    states: {
      incomplete: "Incomplet",
      draft: "Brouillon",
      recorded: "Enregistré",
    },
    dirty: "Modifications à enregistrer",
    sent: (day: string) =>
      `Dossier envoyé ${day} : modifier le Brief ne change rien chez l'ingénieur tant que vous ne renvoyez pas le dossier.`,
  },
  missing: {
    mix: "l'ingénieur du mix",
    mastering: "l'ingénieur du mastering",
    direction: "la direction artistique",
  },
  missingSentence: (list: string) => `Il manque ${list}.`,
  // What the owner still decides, at the head of the Brief (PDS MIC 3, 04).
  decisions: {
    title: "À décider",
    act: "Y aller",
    mix: "Choisir l'ingénieur du mix",
    mastering: "Choisir l'ingénieur du mastering",
    answer: (person: string) => `Ajouter la réponse de ${person} au Brief`,
    direction: "Donner la direction artistique",
    masterFinal: "Fixer la date du master final",
    dates: "Vérifier les dates proposées",
  },
  // The Brief as four lists of selectors in sight (Sacha, 21/12/2026,
  // proto « Sélecteurs »): each row has its words on the left (a label and a
  // sentence of help), its control on the right.
  sheet: {
    notes: "Notes pour les ingénieurs",
    rates: "Tarifs (internes)",
    rateMix: "Mix",
    rateMastering: "Mastering",
  },
  rows: {
    sections: {
      people: "Personnes",
      direction: "Direction artistique",
      delivery: "Livraison",
      dates: "Dates",
    },
    mix: {
      help: "Il reçoit le dossier du Mixage.",
      pick: "Choisir l'ingénieur du mix",
    },
    mastering: {
      help: "Le même que le mix, ou quelqu'un d'autre.",
      pick: "Choisir l'ingénieur du mastering",
    },
    validator: {
      help: "Elle ou il dit oui ou non à chaque version reçue.",
      pick: "Choisir qui valide",
    },
    sameAsMix: "Le même que le mix",
    directionHelp:
      "Ce que les ingénieurs doivent savoir du son : l'ambiance, des références.",
    directionPlaceholder: "Écrire la direction…",
    perTitle: "Une direction par titre ?",
    perTitleHelp: "Par défaut, la même pour tous les titres.",
    perTitleOptions: { common: "La même pour tous", each: "Une par titre" },
    titleHelp: "Direction propre à ce titre.",
    titleField: (title: string) => `Direction de ${title}`,
    titlePlaceholder: (title: string) => `Direction de ${title}…`,
    notesHelp: "Une référence à écouter, une contrainte, un mot pour eux.",
    deliverables: "Livrables en plus",
    deliverablesHelp: "Mix final et Master final sont toujours livrés.",
    formatsHelp: "Les fichiers que les ingénieurs vous rendent.",
    otherFormat: "Autre format (Entrée pour l'ajouter)",
    revisionsHelp: "Les corrections faites sans frais en plus.",
    revisionsLess: "Un aller-retour de moins",
    revisionsMore: "Un aller-retour de plus",
    ratesHelp: "Jamais envoyés aux ingénieurs.",
  },
  // The formats offered as chips; the Brief keeps them as one line of text.
  formatChoices: ["WAV 24 bits 48 kHz", "WAV 16 bits 44,1 kHz", "MP3 320 kbps"],
  // « Exporter en PDF » (lib/master-workflow/brief-html.ts).
  pdf: {
    export: "Télécharger le PDF",
    exporting: "Préparation du PDF…",
    failed: "Le PDF n'a pas pu être préparé. Réessayez.",
    title: (project: string) => `Brief du master · ${project}`,
    fileName: (project: string) =>
      `Brief_Mix_Master_${project.replace(/\s+/g, "_")}.pdf`,
    recorded: "Brief enregistré",
    draft: "Brouillon, pas encore enregistré",
    none: "Non renseigné",
  },
  sections: {
    people: "Qui fait quoi sur ce master",
    conditions: "Conditions de prestation",
    direction: "Direction artistique",
    deliverables: "Livrables et formats",
    dates: "Dates",
    message: "Message",
  },
  // The creative direction writes the direction in the cards (lot 4).
  answer: {
    title: (title: string) => `Donner la direction artistique de « ${title} »`,
    send: (owner: string) => `Envoyer à ${owner}`,
    sent: (owner: string) =>
      `Direction envoyée : ${owner} la retrouve sur les cartes du Brief.`,
    empty: "Écrivez la direction, des références ou des contraintes.",
    recorded:
      "Le Brief a été enregistré entre-temps : la direction ne se change plus ici.",
    tooLong: "2 000 caractères au plus par carte.",
    failed: "La direction n'a pas pu être envoyée. Réessayez.",
  },
  // The Brief's dates, one row each (BriefSheetDates).
  dates: {
    names: {
      mixV1Due: "Mix V1",
      mixFinalDue: "Mix final",
      masteringDue: "Mastering",
      masterFinalDue: "Master final",
    },
    help: {
      mixV1Due: "6 jours avant le master final",
      mixFinalDue: "3 jours avant le master final",
      masteringDue: "1 jour avant le master final",
      masterFinalDue: "La date dont tout le reste dépend",
    },
    modified: (proposed: string) => `Modifiée · proposée le ${proposed}`,
    backToProposed: "Revenir à la date proposée",
  },
  // The Brief in cards (audit du 04/12/2026, lot 3).
  cards: {
    save: "Enregistrer",
    saved: "Brief modifié",
    mixes: "Mixe",
    mixesAndMasters: "Mixe et masterise",
    masters: "Masterise",
    validates: "Valide les versions",
    viaLink: " · lien privé",
    revisions: "Allers-retours inclus",
    givesIt: (name: string) => `${name} la donne`,
    notGiven: (name: string) =>
      `${name} n'a pas encore donné la direction : écrivez-la à sa place, ou attendez sa réponse.`,
    answerOf: (name: string) => `Réponse de ${name}`,
    writtenBy: (name: string, day: string) =>
      `Écrit par ${name} le ${day.slice(8, 10)}/${day.slice(5, 7)}`,
    // The header's « ⋯ » (BriefMenu).
    more: "Actions du Brief",
    prepareExchange: "Préparer un échange",
    exchangeStarted: "Échange à préparer",
  },
  fields: {
    mix: "Ingénieur du mix",
    mastering: "Ingénieur du mastering",
    revisions: "Allers-retours inclus dans le tarif",
    validator: "Qui valide les versions",
    direction: "Direction",
    references: "Références",
    constraints: "Contraintes",
    formats: "Formats de livraison",
    message: "Message pour les ingénieurs",
    deliverables: "Livrables attendus",
    mixV1Due: "Mix V1 attendu le",
    mixFinalDue: "Mix final attendu le",
    masteringDue: "Mastering attendu le",
    masterFinalDue: "Master final attendu le",
  },
  sources: {
    usualRate: (engineer: string) =>
      engineer
        ? `Réseau · tarif habituel de ${engineer}`
        : "Réseau · tarif habituel",
    usualRevisions: (project: string) =>
      project
        ? `Réseau · leurs conditions habituelles (Brief de « ${project} »)`
        : "Réseau · leurs conditions habituelles",
  },
  revisions: (n: number) =>
    n > 1 ? `${n} allers-retours` : `${n} aller-retour`,
  orderError:
    "Les dates doivent se suivre : Mix V1, Mix final, Mastering, puis Master final.",
  picker: {
    search: "Chercher un ingénieur",
    linked: "Déjà liés au projet",
    network: "Réseau",
    team: "Équipe du projet",
    // A member of PDS with an account: the in-house engineer.
    members: "Membres de PDS (ingénieur maison)",
    // Listed once a name is typed; chosen, they get the engineer role.
    others: "Reste du Réseau · devient ingénieur une fois choisi",
    create: (name: string) =>
      name ? `Ajouter « ${name} » au Réseau` : "Ajouter un ingénieur au Réseau",
    createTitle: "Nouvel ingénieur dans le Réseau",
    none: "Aucun ingénieur dans le Réseau.",
    // The mastering list's first choice.
    sameAsMix: "Le même que le mix",
    sameAsMixDetail: (name: string) => `${name} mixe et masterise`,
  },
  record: "Enregistrer le Brief",
  recordChanges: "Enregistrer les modifications",
  upToDate:
    "Brief enregistré. Pour le changer, modifiez une ligne : l'enregistrement reviendra ici.",
  recording: "Enregistrement…",
  recorded: "Brief enregistré",
  nothingChanged: (day: string) =>
    `Rien à enregistrer : le Brief n'a pas changé depuis ${day}.`,
  changed: "Brief mis à jour",
  // A number of the Brief still empty (the rounds stepper).
  toSet: "À fixer",
  // Why « Enregistrer le Brief » refuses, under each field in red.
  required: {
    mix: "Choisissez l'ingénieur du mix : le dossier part chez lui.",
    mastering:
      "Choisissez l'ingénieur du mastering, ou « Le même que le mix ».",
    direction:
      "Donnez une direction, des références ou des contraintes à l'ingénieur.",
  },
  toConfirm: "À vérifier",
  directionAsked: (person: string) => `Demandée à ${person}`,
  directionAnswered: (person: string) => `Réponse de ${person} à ajouter`,
  // « En attente de X : remplir le Brief » (StepWaiting).
  ownerTodo: "Remplir le Brief",
  errors: {
    failed: "Le Brief n'a pas pu être enregistré. Réessayez.",
    forbidden: "Seul le responsable du projet modifie le Brief.",
    amount: "Un montant en euros, par exemple 800.",
    revisions: "Un nombre de 0 à 20.",
    tooLong: "Ce texte est trop long.",
    date: "Une date, par exemple 15/11/2026.",
    validator: "Cette personne ne peut pas valider les versions de ce projet.",
    roundValidated:
      "Une version de cette étape est déjà validée : son ingénieur ne change plus.",
  },
} as const;
