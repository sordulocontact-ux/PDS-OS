// Le Marketing par action (proto marketing-action.html, Sacha 03/12/2026):
// une page Marketing (Stratégie en une ligne, rétroplanning en J-n par
// sortie, Terminées, Budget, Bilan), la Stratégie en deux points, et une page
// par action (Fiche → production → publication → résultats, ou Préparer →
// Lancer → Mesurer).

const jn = (days: number) =>
  days === 0 ? "J" : days < 0 ? `J${days}` : `J+${days}`;

export const marketingActions = {
  dueInPast: "La date ne peut pas être dans le passé.",
  title: "Marketing",
  back: "Retour au Marketing",
  jn,
  page: {
    strategy: "Stratégie",
    creative: "Direction créative",
    bilan: "Bilan",
    done: "Terminées",
    budget: "Budget",
    today: (day: string) => `Aujourd'hui · ${day}`,
    locked: "Le rétroplanning se remplit à la validation de la Stratégie.",
    noDate: "Date à fixer",
    mineCount: (n: number) => `À vous · ${n}`,
    envelope: (envelope: string, rest: string) => `${envelope} · reste ${rest}`,
    noEnvelope: "Enveloppe à fixer",
    others: "Autres dépenses du projet",
    quoteApproved: "devis validé",
    addExpense: "Ajouter une dépense",
    export: "Exporter",
  },
  // The line of the Stratégie, the Direction créative and the Bilan.
  lines: {
    validated: "Validée · Brief de sortie",
    revision: "Révision ouverte · Brief de sortie",
    notStarted: "À démarrer",
    creativeDone: "Brief créatif établi",
    bilanClosed: "Marketing clôturé",
    bilanLocked: "Après la première action",
  },
  types: {
    clip: "Clip",
    short: "Capsule",
    cover: "Pochette",
    content: "Contenu",
    pitch: "Playlists",
    press: "Relations presse",
    influence: "Influence",
    event: "Événement",
    other: "Autre",
  },
  points: {
    fiche: "Fiche",
    quote: "Devis",
    prep: "Préparation",
    shoot: "Tournage",
    post: "Montage",
    versions: "Versions",
    delivery: "Livraison",
    publish: "Publication",
    diffusion: "Diffusion",
    results: "Résultats",
    prepare: "Préparer",
    launch: "Lancer",
    measure: "Mesurer",
  },
  // The production steps of a point, one line each (ProductionLines).
  stepLines: {
    done: "Fait",
    mine: "À vous",
    someone: (name: string, todo: string) => `${name} · ${todo}`,
    after: (title: string) =>
      `Après ${title.charAt(0).toLowerCase()}${title.slice(1)}`,
    later: "Plus tard",
    open: (title: string) => `Ouvrir : ${title}`,
    close: (title: string) => `Refermer : ${title}`,
  },
  // A row's state on the Marketing page and in the journeys.
  states: {
    mine: (todo: string) => `À vous · ${todo}`,
    someone: (name: string, what: string) => `${name} · ${what}`,
    launched: "Lancée",
    // A period between its start and its end (12/12/2026).
    running: "En cours",
    // Its last day past and not gone out: said first, in red.
    late: (rest: string | null) => (rest ? `En retard · ${rest}` : "En retard"),
    scheduled: "Programmée",
    cancelled: "Annulée",
    done: "Terminée",
    notStarted: "Après la Stratégie",
  },
  todo: {
    startFiche: "Commencer la fiche",
    designate: "Désigner qui écrit la fiche",
    writeFiche: "Écrire la fiche",
    fixFiche: "Reprendre la fiche",
    validateFiche: "Valider la fiche",
    whoProduces: "Choisir qui produit",
    publish: "Programmer la publication",
    diffuse: "Programmer la diffusion",
    prepare: "Préparer l'action",
    launch: "Lancer l'action",
    // Playlists (Sacha, 07/12/2026).
    preparePitch: "Préparer le pitch",
    depositPitches: "Déposer les pitchs",
    notePlaylists: "Noter les playlists obtenues",
  },
  lock: {
    after: (step: string) => `Se débloque quand l'étape « ${step} » est faite.`,
    on: (day: string) => `Se débloque le ${day}.`,
    onRelease: (day: string) => `S'ouvre le ${day}, jour de la sortie.`,
    strategy: "Se débloque à la validation de la Stratégie.",
    waiting: (name: string, todo: string) =>
      `En attente de ${name} : ${todo.charAt(0).toLowerCase()}${todo.slice(1)}.`,
  },
  frieze: { label: "Étapes de l'action", done: "fait" },
  bilan: { suivi: "Suivi", frieze: "Étapes du bilan" },
  action: {
    whoDoesWhat: "Qui fait quoi",
    pour: "Pour",
    date: (kind: "publish" | "diffusion" | "launch") =>
      kind === "diffusion"
        ? "Diffusion le"
        : kind === "launch"
          ? "Le"
          : "Publication le",
    budget: "Budget",
    source: "Brief de sortie",
    allProject: "Tout le projet",
    notFound: "Cette action n'existe plus.",
    cancelled: "Action annulée.",
  },
  // The publication of a content (Sacha, 07/12/2026): PDS OS schedules
  // nothing, the owner declares it; platforms read from the Fiche.
  publish: {
    scheduled: "C'est programmé",
    platforms: "Plateformes",
    platformsSource: "Fiche",
    choosePlatforms: "Choisir les plateformes",
    platformsEmpty: "À choisir",
    platformsRequired: "Choisissez au moins une plateforme.",
    platformsSaved: "Plateformes enregistrées.",
    save: "Enregistrer",
    file: "Fichier",
    download: "Télécharger",
  },
  source: "Action du Brief de sortie",
  done: {
    published: "Publication programmée",
    prepared: "Action prête à préparer",
    started: "Fiche commencée",
  },
  view: {
    waitingStart: (name: string) =>
      `En attente de ${name} : commencer la fiche.`,
    waitingOwner: (name: string, todo: string) =>
      `En attente de ${name} : ${todo.charAt(0).toLowerCase()}${todo.slice(1)}.`,
    publishOn: "Publication le",
    diffusionOn: "Diffusion le",
    launchOn: "Le",
    // Its sort said by its label (12/12/2026): a deadline, a period.
    dueOn: "Pour le",
    periodOn: "Période",
    noDate: "Date à fixer dans le Brief de sortie",
    pressKit: "Dossier de presse",
  },
  // Where an old address is gone (redirects keep the links alive).
  moved: "Cette page a rejoint le Marketing.",
};
