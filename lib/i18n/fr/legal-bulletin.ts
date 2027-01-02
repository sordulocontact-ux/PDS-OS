// The SACEM bulletin on one page (proto « Le bulletin SACEM » V2, Sacha
// 02/01/2027): what is left to fill, who takes part and their shares, the
// work, then the version to sign read on the same page. The bulletin's own
// words (roles, rubrics, errors) are in legal-formalities.ts.

const s = (n: number) => (n > 1 ? "s" : "");

export const legalBulletin = {
  todo: {
    title: "À compléter",
    done: "Tout est rempli",
    left: (n: number) => `${n} chose${s(n)} à remplir`,
    roleOf: (name: string) => `Rôle de ${name} dans l'œuvre`,
    someone: "ce participant",
    publisher: "Éditeur musical",
    openSplit: "Ouvrir la Répartition",
    openClearances: "Ouvrir l'autorisation",
  },
  people: {
    title: "Participants et parts",
    fromSplit: "Repris de : répartition confirmée",
    noSplit: "Aucune répartition confirmée : parts à saisir",
    openSplit: "Voir la répartition",
    newCreator: "Nouveau participant",
    newPublisher: "Nouvel éditeur",
    noRole: "Rôle à choisir",
    toFix: "Part à fixer : Répartition",
    mainArtist: "artiste principal",
    signs: "Signe",
    noSign: "Ne signe pas",
    details: (name: string) => `Détails de ${name}`,
    share: (name: string) => `Part Phono de ${name}, en pour cent`,
    shareAs: (name: string, role: string) =>
      `Part Phono de ${name}, ${role}, en pour cent`,
    noShare: "Sans part",
    total: "Total",
    totalWrong: "Les parts doivent faire exactement 100 %",
    usual: "Revenir à la règle usuelle",
    equal: "Parts égales",
    inDetail: "À compléter dans le détail",
    remove: (name: string) => `Retirer ${name}`,
  },
  work: {
    title: "L'œuvre",
    add: "Ajouter une information",
    edit: (label: string) => `Modifier : ${label}`,
    first: "Première exploitation",
    seeShares: "Voir les parts",
    noBorrowing: "Aucune",
  },
  borrowing: {
    add: "Ajouter",
    title: "Œuvre préexistante",
    work: "Titre de l'œuvre",
    author: "Auteur",
    element: "Ce qui est repris",
    submit: "Ajouter",
    warning: (n: number) =>
      n > 0
        ? `Le bulletin attendra son autorisation : une nouvelle version sera à signer, et ${n > 1 ? `les ${n} signatures déjà recueillies ne vaudront plus` : "la signature déjà recueillie ne vaudra plus"}.`
        : null,
    done: "Œuvre ajoutée : son autorisation est à obtenir avant la version à signer.",
    workMissing: "Donnez le titre de l'œuvre.",
    elementMissing: "Dites ce qui est repris.",
  },
  foot: {
    willSign: "Signeront :",
    nobody: "personne",
    confirm: "Je confirme ces informations",
    confirmMissing: "Cochez cette case pour générer la version à signer.",
    missing: (n: number) =>
      n > 1
        ? `${n} informations manquent : elles sont en rouge.`
        : "Une information manque : elle est en rouge.",
    draft: "Générer un brouillon",
    cancel: "Annuler",
  },
  // The generated version: one heading says where it stands.
  renamed: (from: string, to: string) =>
    `Bulletin au nom de « ${from} », le titre est « ${to} ».`,
  heading: {
    ready: "Version à signer prête",
    renamed: "Le titre a changé",
    signatures: (signed: number, total: number) =>
      `${signed} signature${s(signed)} sur ${total}`,
    signed: "Signé par tous",
    partial: "Déclaration partielle",
    submitted: (day: string) => `Déposée le ${day}`,
    processing: "En traitement à la SACEM",
    completed: (day: string) => `Enregistrée le ${day}`,
    rejected: (day: string) => `Rejetée le ${day}`,
  },
  docs: {
    bulletin: "Bulletin (PDF)",
    deposit: "Accusé de dépôt (PDF)",
    registration: "Preuve de l'enregistrement (PDF)",
    signed: "PDF signé",
    signedBy: (name: string) => `Voir le PDF signé par ${name}`,
  },
  actions: {
    more: "Autres actions sur le bulletin",
    edit: "Modifier",
    newVersion: "Générer une nouvelle version",
    editTitle: "Modifier le bulletin ?",
    editBody: (signed: number) =>
      `${
        signed > 1
          ? `Les ${signed} signatures déjà recueillies ne vaudront plus. `
          : signed === 1
            ? "La signature déjà recueillie ne vaudra plus. "
            : ""
      }Une nouvelle version sera à signer.`,
  },
  signature: {
    pending: "En attente",
    none: "Sans signature",
    signedOn: (day: string) => `Signé le ${day}`,
    sentOn: (day: string) => `Envoyé le ${day}`,
    otherwise: "Hors de son lien",
    waitFor: (name: string) => `Attend ${name}`,
  },
  deposit: {
    on: "Date du dépôt",
    onMissing: "Indiquez le jour du dépôt, aujourd'hui au plus tard.",
  },
  answer: {
    processing: "En traitement",
  },
} as const;
