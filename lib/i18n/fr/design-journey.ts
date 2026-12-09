// The Conception as a journey of six steps (proto « Projet complet », module
// design: STEPS de0 / de1 / deR / de2 / deB / de3, actorsMk, summaryMk,
// doneMk). Exact words of the proto; written here, never in components.

const plural = (n: number, one: string, many: string) =>
  `${n} ${n > 1 ? many : one}`;

export const designJourney = {
  module: "Conception",
  roles: {
    owner: "Responsable du projet",
    creative: "Responsable créatif",
    validator: "Validation de la direction",
  },
  // « Qui fait quoi » of the Conception.
  roleWhat: {
    owner:
      "Désigne le responsable créatif et chaque responsable de fiche, ajoute un livrable, transfère les fiches en Production",
    creative:
      "Confirme les intentions, rattache les références, soumet la direction et établit le Brief créatif",
    validator: "Valide la direction artistique et chaque Fiche Livrable",
  },
  blocked: (prereqs: string) =>
    `S'ouvre après : ${prereqs}${/[.?!]$/.test(prereqs) ? "" : "."}`,
  // Prerequisite of the Accueil, in the Stratégie.
  strategyPrereq: {
    module: "Stratégie",
    label: "Validation du Brief de sortie",
    source: (version: number, at: string) =>
      `Brief de sortie V${version} validé le ${at}`,
    open: "Ouvrir la validation du Brief de sortie",
  },
  productionNext: { module: "Production", label: "Qui produit ?" },
  steps: {
    home: {
      title: "Démarrer",
      why: "Les livrables reçus de la Stratégie, le responsable créatif, et la façon de commencer : préparer un échange créatif ou commencer directement.",
    },
    intentions: {
      title: "Intentions",
      why: "Ce que la sortie et chaque livrable doivent raconter. Chaque intention est confirmée avant la direction artistique.",
    },
    references: {
      title: "Références",
      why: "Moodboards et références, rattachés à un ou plusieurs livrables. Elles restent des propositions jusqu'à la validation de la direction.",
    },
    direction: {
      title: "Direction artistique",
      why: "Le concept, les codes, le ton et les lignes rouges, avec les références choisies, soumis à la direction.",
    },
    brief: {
      title: "Brief créatif",
      why: "L'intention, le ton et les références de la sortie, en un document validé par la direction. Il ne remplace pas les fiches.",
    },
    sheets: {
      title: "Fiches Livrables",
      why: "Une fiche par livrable ou par série : chacune a son responsable, se complète, se valide et part en Production seule.",
    },
  },
  todo: {
    designate: "Désigner le responsable créatif",
    choose: "Choisir comment commencer la Conception",
    createCall: "Créer l'échange créatif",
    holdCall: "Tenir l'échange créatif",
    confirm: (n: number) =>
      `Confirmer ou écarter ${plural(n, "intention", "intentions")}`,
    write: "Écrire les intentions créatives",
    attach: (n: number) => `Rattacher ${plural(n, "référence", "références")}`,
    addReferences: "Ajouter des références",
    submitDirection: (validator: string) =>
      `Soumettre la direction à ${validator}`,
    validateDirection: "Valider la direction artistique",
    resubmit: "Répondre et soumettre à nouveau la direction artistique",
    brief: (n: number) => `Établir le Brief créatif V${n}`,
    // The Direction créative in two points (audit du parcours Marketing,
    // lot 5): Démarrer, then one document.
    writeBrief: "Écrire le brief créatif",
    fixBrief: "Reprendre le brief créatif",
    validateBrief: "Valider le brief créatif",
    sheetResponsible: (title: string) =>
      `Désigner qui écrit la fiche ${title}`,
    sheetValidate: (title: string) => `Valider la fiche ${title}`,
    sheetTransfer: (title: string) => `Transférer ${title} en Production`,
    sheetFix: (title: string) => `Corriger la fiche ${title}`,
    sheetComplete: (title: string) => `Écrire la fiche ${title}`,
  },
  summary: {
    direct: "Commencé directement",
    exchange: (day: string) => `Échange créatif du ${day}`,
    intentions: (n: number) =>
      plural(n, "intention confirmée", "intentions confirmées"),
    references: (n: number) =>
      plural(n, "référence rattachée", "références rattachées"),
    direction: "Direction validée",
    brief: (n: number) => `Brief créatif V${n}`,
    briefValidated: "Brief créatif validé",
    sheets: (n: number) =>
      `${plural(n, "fiche transférée", "fiches transférées")} en Production`,
  },
};
