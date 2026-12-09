// The steps of the Plan du projet, made pilotable (PROJ-UX-07): real state,
// pilot and executor, due date, dependencies.
export const planSteps = {
  pilot: "Pilote",
  executor: "Exécutant",
  executorSame: "Le pilote",
  due: "Échéance",
  noDue: "Non définie",
  dueFromFraming: (label: string) => `Échéance du cadrage : ${label}`,
  dependsOn: "Dépend de",
  noDependency: "Aucune",
  status: "Statut réel",
  added: "Étape ajoutée",
  addedStatus: { open: "À faire", done: "Faite" },
  noStatus: "Accès restreint",
  edit: "Modifier l'étape",
  editTitle: "Modifier l'étape",
  editBody:
    "Pilote, exécutant, échéance, colonne et dépendances. Chaque changement reste dans l'historique du plan.",
  editBodyDraft:
    "Pilote, exécutant, échéance, colonne et dépendances. Rien n'est enregistré avant « Lancer le plan ».",
  add: "Ajouter une étape",
  addTitle: "Ajouter une étape",
  addBody:
    "Une étape que le plan ne propose pas : un shooting, un rendez-vous, une validation externe…",
  title: "Nom de l'étape",
  column: "Colonne",
  save: "Enregistrer l'étape",
  saved: "Étape enregistrée.",
  addedToast: "Étape ajoutée au plan.",
  moveUp: "Monter",
  moveDown: "Descendre",
  moved: "Étape déplacée.",
  markDone: "Marquer comme faite",
  reopen: "Rouvrir",
  doneToast: "Étape marquée comme faite.",
  reopenedToast: "Étape rouverte.",
  missingTitle: "Donnez un nom à l'étape.",
  dueInvalid: "Date invalide.",
  launchOne: {
    title: (name: string) => `Lancer ${name} ?`,
    body: (name: string, pilot: string) =>
      `${name} démarre maintenant, piloté par ${pilot}. Le lancement est enregistré à votre nom, avec la date.`,
  },
  launchedBy: (date: string, name: string | null) =>
    name ? `Plan lancé le ${date} par ${name}` : `Plan lancé le ${date}`,
  board: {
    title: "Étapes du plan",
    body: "Le plan lancé, étape par étape : où en est chacune, qui la pilote, qui l'exécute, pour quand, et ce qu'elle attend.",
    views: {
      all: "Toutes",
      active: "En cours",
      next: "Suivantes",
      blocked: "Bloquées",
      done: "Terminées",
    },
    step: "Étape",
    empty: "Aucune étape dans cette vue.",
  },
} as const;

// The plan as cards on its fil conducteur (proto « cadrage-simple.html »,
// Sacha 04/12/2026): one Marketing card, the pilot changed on the card.
export const planCards = {
  marketing: "Marketing",
  marketingSub: "Commence par la Stratégie",
  masterFinal: (day: string) => `Master final le ${day}`,
  release: "Sortie",
  pilot: "Pilote",
  changePilot: (card: string, pilot: string) =>
    `${card}, piloté par ${pilot} : changer le pilote`,
  save: "Enregistrer",
  running: "En cours",
};
