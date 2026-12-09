// The PDS MIC process (Ibé 02/12/2026, 20261204100101): the shoot and the
// deals' deadlines of a project, the transmission of artists to the
// business manager, the outcome of a stopped deal, the counts of a
// project's deals. Client-safe.

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export const pdsMic = {
  // How a stopped deal ended (deals.outcome).
  outcomes: {
    refused: "Refusé",
    no_answer: "Sans réponse",
    withdrawn: "Retiré du projet",
    other: "Autre",
  },
  outcomeLabel: "Issue",
  // Only « Autre » asks why.
  outcomeReason: "Pourquoi ce deal s'arrête",

  // The shoot and the deadlines of a project (projects.shoot_on).
  schedule: {
    title: "Tournage et échéances",
    shootOn: "Date du tournage",
    transmitBy: "Transmission au business manager",
    dealsDueOn: "Accords attendus le",
    contractsDueOn: "Contrats signés le",
    // The line above « Titres » par artiste, and its form.
    shoot: "Tournage",
    dealsBefore: "Accords avant le",
    contractsBefore: "Contrats signés avant le",
    dealsField: "Accords avant",
    contractsField: "Contrats signés avant",
    add: "Ajouter la date du tournage",
    edit: "Modifier le tournage et les échéances",
    reset: "Revenir au calcul",
    late: "échéance dépassée",
    shootMissing: "Donnez la date du tournage : les échéances en partent.",
    submit: "Enregistrer",
    // Without a period: the toast adds it (usePublishResult).
    done: "Tournage et échéances enregistrés",
    cleared: "Date du tournage retirée",
    errors: {
      shootRequired: "Choisissez d'abord la date du tournage.",
      order:
        "Les accords arrivent avant les contrats, et les deux avant le tournage.",
      forbidden:
        "Seuls la responsable du projet et la direction changent le tournage.",
    },
  },

  // « Transmettre au business manager » from a collective's titles.
  transmit: {
    action: "Transmettre au business manager",
    // The selection bar on a phone.
    actionShort: "Transmettre",
    title: "Transmettre au business manager",
    negotiator: "Business manager",
    negotiatorPlaceholder: "Choisir le business manager",
    dueOn: "Date limite",
    note: "Note",
    artists: "Artistes",
    selectAll: "Sélectionner tous les artistes",
    selectRow: (artist: string, title: string) =>
      `Sélectionner ${artist} sur ${title}`,
    // The accord column and the side sheet: the date the negotiator
    // answers by.
    dueLine: "Date limite",
    submit: "Transmettre",
    done: (count: number, name: string) =>
      `${plural(count, "artiste transmis", "artistes transmis")} à ${name}`,
    errors: {
      participationsRequired: "Cochez au moins un artiste.",
      negotiatorRequired: "Choisissez qui négocie.",
      dueRequired: "Donnez une date limite.",
      duePast: "Cette date est passée : choisissez une date à venir.",
    },
  },

  // The counts of a project's deals (projectDealCounts), in the list's
  // group header.
  counts: {
    agreed: (n: number) => plural(n, "accord", "accords"),
    negotiating: (n: number) => `${n} en négociation`,
    toContact: (n: number) => `${n} à contacter`,
    stopped: (n: number) => plural(n, "arrêté", "arrêtés"),
  },
  noProject: "Sans projet",
  // A project's heading laid on the columns (Sacha 09/12/2026): its accords
  // over its deals still running, under « Étape ».
  // « 0 accord sur 2 »: none is singular in French.
  agreedOf: (agreed: number, running: number) =>
    `${agreed} ${agreed > 1 ? "accords" : "accord"} sur ${running}`,
  // The deals alone in their project, and those without one, after the
  // projects' headings.
  otherDeals: "Autres deals",
  // The group's deadline: while a deal waits for its accord.
  groupDueOn: (date: string) => `Accords avant le ${date}`,
  groupOverdue: (date: string) => `Accords en retard · ${date}`,
  dueOn: (date: string) => `Retour attendu le ${date}`,
  overdue: "Date limite dépassée",
  // A deal's date limit, in « Pour la négociation » (DealInfo).
  deadline: "Date limite",
  late: "Dépassée",

  missingCount: (n: number) =>
    n > 1 ? `${n} champs à compléter.` : "Un champ à compléter.",

  errors: {
    invalidOutcome: "Choisissez comment ce deal s'arrête.",
  },
} as const;
