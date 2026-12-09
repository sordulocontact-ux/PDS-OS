// The Master as a journey of five steps (docs/VISION-UX.md § 4, proto
// `master-v2.html`): title, why, what each person does now and what a done
// step gave. Written
// here, never in the components.

const titles = (n: number) => (n > 1 ? `${n} titres` : "1 titre");
const lowerFirst = (text: string) =>
  text ? text.charAt(0).toLowerCase() + text.slice(1) : text;

export const masterJourney = {
  // What follows a step just done (NextLine, audit du 04/12/2026, M-B3).
  nextLine: {
    mine: (todo: string) => `Fait. La suite est à vous : ${todo}.`,
    other: (name: string, todo: string) =>
      `Fait. En attente de ${name} : ${todo}.`,
    // Every step of the Master is masculine (Brief, Mixage, Mastering…).
    go: (step: string) => `Aller au ${step}`,
  },
  module: "Master",
  // The arrow before a collective's title, back to the list of its titles.
  backToList: "Retour au Master",
  facts:{ masterFinal: "Master final attendu le" },
  roles: {
    owner: "Responsable du Master",
    ownerWhat: "Confirme la source, remplit le Brief, envoie les dossiers",
    mix: "Ingénieur du mix",
    mixWhat: "Prend en charge le dossier et dépose les versions du mix",
    mastering: "Ingénieur du mastering",
    masteringWhat: "Dépose les versions du master et les livrables",
    validator: "Validation des versions",
    validatorWhat: "Écoute, valide ou demande une modification",
    // The artist whose final vocals a title waits for (audit du 29/11).
    vocals: "Voix définitives",
    vocalsWhat: "Enregistre les voix définitives",
  },
  owner: "Cheffe ou chef de projet",
  validatorRole: {
    brief: "Valide les versions · désignée au Brief",
    framing: "Valide les versions · désignée au Cadrage",
    owner: "Valide les versions · responsable du projet",
  },
  // Several prerequisites arrive joined by commas, read as names.
  blocked: (prereqs: string) =>
    `Se débloque après : ${prereqs}${/[.?!]$/.test(prereqs) ? "" : "."}`,
  steps: {
    source: {
      title: "Source",
      why: "Le fichier sur lequel le mixeur va travailler.",
    },
    brief: {
      title: "Brief",
      why: "Ce que l'ingénieur du mix puis celui du mastering doivent savoir : direction, livrables, formats, dates. C'est le dossier qu'ils recevront.",
    },
    mix: {
      title: "Mixage",
      why: "Le dossier part au mixeur, les versions reviennent, la validatrice décide. Un mix validé ne change plus.",
    },
    mastering: {
      title: "Mastering",
      why: "S'ouvre quand le mix final est validé : même mécanisme, sur le mix final.",
    },
    final: {
      title: "Master final",
      why: "Le master validé devient le master final du titre au Catalogue ; la Distribution et le Juridique le lisent directement. Restent les autres livrables et la facture.",
    },
  },
  prereq: {
    // A collective's title: the package leaves for every title at once.
    othersSource: (titles: string, many: boolean) =>
      many
        ? `Sources de ${titles} confirmées`
        : `Source de ${titles} confirmée`,
    // The shortcut to a title's Source, under « Se débloque quand … ».
    sourceLink: (title: string, missing: boolean) =>
      missing
        ? `Importer la source de « ${title} »`
        : `Confirmer la source de « ${title} »`,
    plan: "Plan du projet lancé",
    planSource: (day: string | null) =>
      day ? `Plan du projet · fait ${day}` : "Plan du projet",
    sourceConfirmed: "Source confirmée",
    // The shortcut to an open step a locked one waits for.
    stepLink: {
      source: "Aller à la Source",
      brief: "Aller au Brief",
      mix: "Aller au Mixage",
      mastering: "Aller au Mastering",
      final: "Aller au Master final",
    },
    // The shortcut to a title's Source while its final vocals are awaited.
    vocalsLink: (title: string) => `Aller à la Source de « ${title} »`,
    // Other titles of the package waiting for their final vocals (« Attendre
    // les voix définitives » chosen at their Source).
    othersVocals: (titles: string) => `Voix définitives de ${titles}`,
    // Other titles of the mastering's package without their mix final.
    othersMix: (titles: string, many: boolean) =>
      many
        ? `Mix finals de ${titles} validés`
        : `Mix final de ${titles} validé`,
    mixLink: (title: string) => `Aller au Mixage de « ${title} »`,
    team: "Équipe et temporalité",
    teamLink: "Aller au Brief de cadrage",
    teamSource: (day: string | null) =>
      day ? `Brief de cadrage · validé ${day}` : "Brief de cadrage",
    vocals: "Arrivée des voix définitives",
    mixOrExisting: "Mixage",
  },
  next: {
    distribution: "Distribution",
    distributionWhy: (day: string | null) =>
      day ? `attend le master final avant le ${day}` : "attend le master final",
    legal: "Juridique",
    legalWhy: "durée du bulletin SACEM",
  },
  todo: {
    addTitle: "Ajouter le titre au projet",
    confirmSource: (n: number) =>
      n > 1
        ? `Confirmer la source de ${titles(n)}`
        : "Confirmer la source du master",
    importSource: (n: number) =>
      n > 1
        ? `Importer la version de départ de ${titles(n)}`
        : "Importer la version de départ du mix",
    // One title without audio, its point of departure known (subject 12).
    importStart: (start: "demo" | "mix" | "final") =>
      start === "final"
        ? "Importer le master final reçu"
        : start === "mix"
          ? "Importer le mix reçu"
          : "Importer la version de départ du mix",
    replaceSource: "Remplacer la source du master",
    // Lot 9 bis: the files asked of a member of the team.
    depositFiles: (n: number) =>
      n > 1
        ? `Déposer les fichiers demandés de ${titles(n)}`
        : "Déposer le fichier demandé",
    recordVocals: (pending: string | null) =>
      pending
        ? `Enregistrer les voix définitives (${pending})`
        : "Enregistrer les voix définitives",
    startBrief: "Démarrer le Brief du master",
    answerQuestion: "Répondre à la question du Brief du master",
    applyAnswer: "Ajouter la réponse au Brief du master",
    callHeld: (day: string) => `Tenir l'échange prévu ${day}`,
    reviewCall: "Relire ce que PO a compris du call",
    completeBrief: "Compléter le Brief du master",
    recordBrief: "Enregistrer le Brief du master",
    chooseEngineer: (stage: "mix" | "mastering") =>
      stage === "mix"
        ? "Choisir l'ingénieur du mix"
        : "Choisir l'ingénieur du mastering",
    transmit: (stage: "mix" | "mastering") =>
      stage === "mix" ? "Transmettre au mixeur" : "Transmettre au mastering",
    renewLink: "Renouveler le lien de l'ingénieur",
    takeCharge: "Prendre en charge le dossier",
    // A title not in the package the engineer received (a collective's
    // title added after the sending, audit du 28/11/2026).
    addToPackage: (engineer: string, titles: string) =>
      `Ajouter ${titles} au dossier de ${engineer}`,
    deposit: (label: string, n: number, title: string | null) =>
      `Déposer le ${label} V${n}${title ? ` de « ${title} »` : ""}`,
    validate: (label: string, n: number, title: string | null) =>
      `Valider le ${label} V${n}${title ? ` de « ${title} »` : ""}`,
    answerEngineer: (first: string, n: number) =>
      n > 1 ? `Répondre à ${first} (${n} messages)` : `Répondre à ${first}`,
    arbitrateDelay: (first: string) => `Arbitrer le retard de ${first}`,
    acceptRate: (first: string) => `Accepter le tarif de ${first}`,
    depositDeliverables: (n: number) =>
      n > 1 ? `Déposer ${n} livrables` : "Déposer le livrable",
    checkReceived: (n: number) =>
      n > 1
        ? `Contrôler les masters finals reçus de ${titles(n)}`
        : "Contrôler le master final reçu",
    noteDeliverables: (n: number) =>
      n > 1 ? `Noter les ${n} livrables reçus` : "Noter le livrable reçu",
  },
  // What a done step gave (journey's subtitle).
  summary: {
    noTitle: "Aucun titre dans le projet",
    // Source, Brief, Mixage and Mastering of a master final received from
    // outside (subject 12).
    external: "Fait à l'extérieur",
    received: "Master final reçu, contrôlé",
    toCheck: (n: number) =>
      n > 1
        ? `${titles(n)} reçus à contrôler`
        : "Master final reçu à contrôler",
    source: (fileName: string, replaced: boolean) =>
      replaced ? `${fileName} · voix définitives` : fileName,
    sources: (n: number) => `Source confirmée pour ${titles(n)}`,
    existingMix: (fileName: string) => `Mix déjà terminé : ${fileName}`,
    brief: "Prêt à transmettre",
    briefDirty: "Modifications à enregistrer",
    mixFinal: (n: number) => `Mix final : V${n}`,
    mixFinals: (n: number) => `Mix final pour ${titles(n)}`,
    mixNotNeeded: "Non nécessaire : mix déjà terminé",
    masterFinal: (n: number) => `Master final : V${n}`,
    masterFinals: (n: number) => `Master final pour ${titles(n)}`,
    final: "Au Catalogue · livrables reçus",
  },
  // A title named in an address but abandoned since (lot 9): said above
  // the list of the titles, never another title opened in its place.
  abandoned: (title: string) => `« ${title} » est abandonné.`,
  // What the package still lacks for a title, its name first: the row
  // opens that title's step (audit du 29/11/2026).
  packageMissing: {
    mix: (title: string) => `« ${title} » : source à confirmer`,
    mastering: (title: string) => `« ${title} » : mix final à valider`,
  },
  // A title's Source in the Brief's list of titles, while its final vocals
  // are awaited (its source is confirmed, the step is not done).
  vocalsAwaited: "Voix attendues",
  // Status pill of a done Mixage whose mix existed (proto « Non nécessaire »).
  notNeeded: "Non nécessaire",
  versionLabel: { mix: "Mix", mastering: "Master" },
  lowerFirst,
} as const;
