/**
 * PO's drafts beyond the catalogue and projects (docs/ASSISTANT.md § 3 bis):
 * contract templates, contracts, network contacts, tasks, meetings, budget
 * lines. Card titles, panel descriptions and the facts given to the model.
 */
const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export const assistantRecords = {
  titles: {
    createTemplate: (name: string) =>
      name
        ? `Nouveau modèle de contrat : ${name}`
        : "Nouveau modèle de contrat",
    templateVersion: (name: string, version: number) =>
      `Nouvelle version de « ${name} » (v${version})`,
    createContract: (title: string) =>
      title ? `Nouveau contrat : ${title}` : "Nouveau contrat",
    updateContract: (title: string) => `Modifier le contrat ${title}`,
    createContact: (name: string) =>
      name
        ? `Nouveau contact du Réseau : ${name}`
        : "Nouveau contact du Réseau",
    updateContact: (name: string) => `Modifier le contact ${name}`,
    createList: (name: string) =>
      name ? `Nouvelle liste du Réseau : ${name}` : "Nouvelle liste du Réseau",
    listPeople: {
      add: (n: number, list: string) =>
        `Ajouter ${n} ${n > 1 ? "personnes" : "personne"} à la liste « ${list} »`,
      remove: (n: number, list: string) =>
        `Retirer ${n} ${n > 1 ? "personnes" : "personne"} de la liste « ${list} »`,
      move: (n: number, list: string) =>
        `Déplacer ${n} ${n > 1 ? "personnes" : "personne"} de la liste « ${list} »`,
    },
    createTask: (title: string) => `Nouvelle tâche : ${title}`,
    createMeeting: (title: string) => `Nouvelle réunion : ${title}`,
    createBudgetLine: (label: string) => `Nouvelle dépense : ${label}`,
    createBudget: (name: string) => `Nouveau budget : ${name}`,
    importSpends: (count: number, budget: string) =>
      `Importer ${count} ${count > 1 ? "dépenses" : "dépense"} : ${budget}`,
    titleItem: (what: string, title: string) => `${what} · ${title}`,
  },
  // What a title item draft adds, in its card title.
  titleItems: {
    contributor: "Nouveau contributeur",
    session: "Nouvelle session",
    track: "Nouvelle piste",
    split: (kind: string) => `Nouvelle part ${kind.toLowerCase()}`,
    rights: "Droits",
    declaration: (organism: string) => `Déclaration ${organism}`,
  },
  sheet: {
    contractTemplate:
      "Relisez le modèle, collez ou corrigez son texte, puis enregistrez. Le directeur général le validera.",
    contract: "Relisez le contrat, corrigez si besoin, puis enregistrez.",
    networkContact: "Relisez le contact, corrigez si besoin, puis enregistrez.",
    networkList:
      "Relisez le nom et les personnes, retirez celles en trop, puis créez la liste.",
    networkListPeople:
      "Relisez les personnes et la liste, retirez celles en trop, puis validez.",
    task: "Choisissez la personne et l'échéance, puis créez la tâche.",
    meeting: "Vérifiez la date et les participants, puis créez la réunion.",
    budgetLine: "Relisez la dépense, corrigez si besoin, puis enregistrez.",
    titleItem:
      "Relisez, corrigez si besoin, puis enregistrez sur la fiche du titre.",
  },
  labels: {
    project: "Projet",
    budget: "Budget",
    rows: "Lignes",
    total: "Total",
  },
  what: {
    project: "Projet",
    template: "Modèle de contrat",
    contract: "Contrat",
    contact: "Contact du Réseau",
  },
  // Links under a saved draft.
  templatesLink: "Modèles de contrat",
  listLink: "la liste",
  // A list of the Réseau proposed by PO: its card and the facts it gets.
  list: {
    name: "Nom de la liste",
    contacts: "Personnes",
    // Names the code could not find in the Réseau, never created by PO.
    notFound: (names: string[]) =>
      names.length === 1
        ? `« ${names[0]} » n'est pas dans le Réseau : cette personne n'est pas dans la liste. Dites à l'utilisateur de l'ajouter d'abord au Réseau.`
        : `Pas dans le Réseau : ${names.map((n) => `« ${n} »`).join(", ")}. Ces personnes ne sont pas dans la liste ; dites à l'utilisateur de les ajouter d'abord au Réseau.`,
    ambiguous: (name: string) =>
      `« ${name} » correspond à plusieurs contacts du Réseau ou à aucun de façon sûre : cette personne n'est pas dans la liste, l'utilisateur la choisira.`,
    empty:
      "Aucun nom donné ne correspond à un contact du Réseau : la liste est proposée sans personne.",
    // People added to a list, taken out of it or moved (propose_network_list_people).
    list: "Liste",
    toList: "Vers la liste",
    listNotFound: (name: string, lists: string) =>
      `Aucune liste « ${name} » que l'utilisateur peut modifier (ou nom ambigu). Rien n'est préparé. Listes possibles : ${lists || "aucune"}.`,
    toListNotFound: (name: string) =>
      `Liste de destination « ${name} » introuvable ou ambiguë : l'utilisateur la choisira dans le formulaire, ou en créera une.`,
    notInList: (names: string[], list: string) =>
      `Pas dans la liste « ${list} » (ou nom ambigu) : ${names.map((n) => `« ${n} »`).join(", ")}. Ces personnes sont laissées de côté.`,
    nobody:
      "Aucune des personnes nommées n'a été retrouvée : rien n'est préparé. Dites lesquelles manquent.",
  },
  // Facts for the model and the "Données utilisées" list.
  forbiddenLegal:
    "L'utilisateur n'a pas le droit de gérer les modèles de contrat (réservé au directeur général et aux chefs de projet).",
  forbiddenContracts: "L'utilisateur n'a pas le droit de gérer les contrats.",
  forbiddenNetwork: "L'utilisateur n'a pas le droit de modifier le Réseau.",
  whichProject:
    "Aucun projet nommé et PO n'a pas été ouvert depuis la page d'un projet : demandez de quel projet il s'agit.",
  notLaunched: (title: string) =>
    `Le projet ${title} n'est pas encore lancé : ses tâches et son budget n'existent qu'après l'acceptation du chef de projet.`,
  notOwner: (title: string) =>
    `Seul le chef de projet responsable de ${title} peut y créer des tâches ou des dépenses.`,
  // Spends and budgets (02/12/2026): the reader's budgets, read by code.
  notOwnerSpend: (title: string) =>
    `Seuls le chef de projet responsable de ${title} et la Finance peuvent y ajouter des dépenses.`,
  noSpendTargets: (finance: boolean) =>
    finance
      ? "Aucun budget où ranger une dépense : aucun projet ni artiste, et aucun autre budget n'existe encore dans Finance › Budgets. Proposez d'abord d'en créer un (Structure, Vie quotidienne, Salaires…) avec propose_budgets."
      : "L'utilisateur ne peut ajouter une dépense à aucun budget : il ne mène aucun projet, ne lit pas le budget des artistes et ne gère pas la Finance.",
  // « Hors budget » asked (Ibé, 30/11/2026: tout rentre dans un budget):
  // answered, no draft.
  offBudgetRefused: (finance: boolean, centers: string[]) =>
    `Aucune dépense ni charge n'est plus rangée « Hors budget » : tout entre dans un budget (un projet, un artiste, ou un autre budget de Finance › Budgets comme Structure, Vie quotidienne, Salaires). Aucun brouillon n'a été préparé.${
      finance
        ? centers.length > 0
          ? ` Demandez dans lequel la ranger. Autres budgets existants : ${centers.slice(0, 8).join(", ")}. Ou proposez d'en créer un avec propose_budgets.`
          : " Aucun autre budget n'existe encore : proposez d'en créer un avec propose_budgets, puis la dépense avec newBudget."
        : " Seule la Finance crée un autre budget : demandez le projet ou l'artiste concerné."
    }`,
  whichBudget: (list: string) =>
    `Aucun budget nommé et PO n'a pas été ouvert depuis la page d'un projet, d'un artiste ou d'un budget : demandez sur quel budget va la dépense. Budgets possibles : ${list}.`,
  budgetNotFound: (name: string, list: string, finance: boolean) =>
    `Budget « ${name} » introuvable parmi ceux où l'utilisateur peut ajouter une dépense (ou nom ambigu). Budgets possibles : ${list}.${finance ? " Si c'est un autre budget proposé dans cette réponse par propose_budgets, rappelez la fonction avec newBudget." : ""}`,
  budgetAmbiguous: (name: string, list: string) =>
    `Plusieurs budgets s'appellent « ${name} » : ${list}. Rappelez la fonction avec budgetKind.`,
  pendingBudget: (name: string) =>
    `Budget « ${name} » pas encore créé : il sera repris dans le formulaire une fois enregistré.`,
  forbiddenBudgets:
    "Seule la Finance (direction, business) crée les autres budgets de Finance › Budgets et y range des dépenses : l'utilisateur n'en a pas le droit.",
  budgetExists: (name: string) =>
    `Un budget « ${name} » existe déjà dans Finance › Budgets : rien à créer.`,
  budgetTwice: (name: string) =>
    `« ${name} » est demandé deux fois : un seul budget est proposé.`,
  // The header of an import written by code: the words parseBudgetImport
  // reads (lib/finance/budget-import.ts, COLUMNS).
  importColumns: [
    "Libellé",
    "Poste",
    "Montant",
    "Fournisseur",
    "Échéance",
    "Statut",
  ],
  rowsSkipped: (count: number, labels: string) =>
    count > 1
      ? `${count} lignes écartées, montant introuvable tel quel dans votre texte : ${labels}.`
      : `1 ligne écartée, montant introuvable tel quel dans votre texte : ${labels}.`,
  rowsFieldDropped: (field: string, count: number, labels: string) =>
    `« ${field} » non repris sur ${count > 1 ? `${count} lignes` : "1 ligne"} (absent tel quel de votre texte ou illisible) : ${labels}.`,
  noRows:
    "Aucune ligne gardée : aucun montant n'a été retrouvé tel quel dans le texte de l'utilisateur. Rien à importer.",
  contractLocked: (title: string) =>
    `Le contrat ${title} ne se modifie plus (en relecture, signé ou résilié) ou l'utilisateur n'en a pas le droit.`,
  unknownMember: (name: string) =>
    `« ${name} » n'est pas un membre de l'équipe trouvé : choisissez la personne dans le formulaire.`,
  unknownProject: (name: string) =>
    `Projet « ${name} » introuvable : choisissez-le dans le formulaire.`,
  unknownOrganization: (name: string) =>
    `Structure « ${name} » introuvable dans le Réseau : ajoutez-la d'abord, ou choisissez-la dans le formulaire.`,
  whichTitle:
    "Aucun titre nommé et PO n'a pas été ouvert depuis la fiche d'un titre : demandez de quel titre il s'agit.",
  whichOrganism:
    "Organisme de la déclaration à préciser : SACEM, SCPP, SPPF, ADAMI ou SPEDIDAM.",
  // A role of the other kind (a « Label » for a person): left out.
  rolesOtherKind: (roles: string, kind: string) =>
    `Rôles écartés, ils ne conviennent pas à une ${kind.toLowerCase()} : ${roles}.`,
  dueDateToChoose: "Échéance à choisir dans le formulaire.",
  dateTimeToChoose: "Date et heure à choisir dans le formulaire.",
  timeToChoose: (day: string) =>
    `Réunion le ${day} : l'heure n'a pas été dite, choisissez-la dans le formulaire.`,
  templateBodyNotPasted:
    "Texte du modèle non repris : PO n'écrit aucune clause, seul un texte collé par vous est gardé tel quel.",
  templateBodyToPaste: "Collez le texte du modèle dans le formulaire.",
  templateUnknownFields: (ids: string) =>
    `Champs inconnus dans le texte : ${ids}. Corrigez-les avant d'enregistrer.`,
  pastedText: (length: number) => `Texte collé (${length} caractères)`,
  // "2026-10-12T15:30" → "12 octobre 2026 à 15:30", written by code.
  dateTime: (local: string) => {
    const [date, time] = local.split("T");
    const [year, month, day] = date.split("-").map(Number);
    return `${day} ${MONTHS[month - 1]} ${year} à ${time}`;
  },
} as const;
