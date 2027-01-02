// Lists of artists, sessions and deals (lib/record-lists), their folders and
// their gestures.
const words = {
  artist: { one: "artiste", many: "artistes", e: "", none: "Aucun artiste" },
  session: { one: "session", many: "sessions", e: "e", none: "Aucune session" },
  deal: { one: "deal", many: "deals", e: "", none: "Aucun deal" },
} as const;
type Kind = keyof typeof words;

const count = (kind: Kind, n: number) =>
  n === 0
    ? words[kind].none
    : `${n} ${n > 1 ? words[kind].many : words[kind].one}`;
const did = (kind: Kind, n: number, verb: string) =>
  `${count(kind, n)} ${verb}${words[kind].e}${n > 1 ? "s" : ""}`;

export const recordLists = {
  title: "Listes",
  count,
  view: { label: "Affichage", folders: "Listes", table: "Tableau" },
  filter: { label: "Liste", all: "Toutes les listes" },
  folders: {
    artist: "Par projet",
    session: "Par ingé son",
    deal: "Par projet",
  },
  empty: (kind: Kind) => `${words[kind].none} dans cette liste`,
  emptyView: (kind: Kind) => `${words[kind].none} dans cette vue`,
  form: {
    title: "Nouvelle liste",
    button: "Nouvelle liste",
    name: "Nom",
    nameRequired: "Donnez un nom à la liste.",
    share: "Partager avec l'équipe",
    submit: "Créer la liste",
    done: "Liste créée",
  },
  pick: {
    search: {
      artist: "Rechercher un artiste",
      session: "Rechercher une session",
      deal: "Rechercher un deal",
    },
    none: "Aucun résultat.",
    required: (kind: Kind) =>
      `Cochez au moins ${words[kind].e ? "une" : "un"} ${words[kind].one}.`,
  },
  add: {
    button: (kind: Kind) => `Ajouter des ${words[kind].many}`,
    title: (name: string) => `Ajouter à « ${name} »`,
    submit: (kind: Kind, n: number) =>
      n === 0 ? "Ajouter" : `Ajouter ${count(kind, n)}`,
    done: (kind: Kind, n: number) =>
      n === 0 ? "Déjà dans la liste" : did(kind, n, "ajouté"),
  },
  addTo: {
    button: "Ajouter à une liste",
    title: (kind: Kind, n: number) => `Ajouter ${count(kind, n)} à une liste`,
    label: "Liste",
    newList: "Nouvelle liste",
    required: "Choisissez une liste.",
    submit: "Ajouter",
  },
  remove: {
    button: "Retirer de la liste",
    done: (kind: Kind, n: number) => did(kind, n, "retiré"),
  },
  undo: "Annuler",
  menu: {
    label: (name: string) => `Actions de la liste ${name}`,
    rename: "Renommer",
    renameTitle: "Renommer la liste",
    save: "Enregistrer",
    renamed: "Liste renommée",
    share: "Partager avec l'équipe",
    shared: "Liste partagée avec l'équipe",
    unshare: "Garder pour moi",
    unshared: "Liste gardée pour vous",
    delete: "Supprimer la liste",
    deleteTitle: (name: string) => `Supprimer « ${name} » ?`,
    deleteBody: {
      artist: "Ses artistes restent dans Artistes.",
      session: "Ses sessions restent dans Sessions studio.",
      deal: "Ses deals restent dans Deals.",
    },
    deleting: "Suppression…",
    deleted: "Liste supprimée",
    cancel: "Annuler",
  },
  createProject: "Créer le projet",
  loadError: "Les listes n'ont pas pu être chargées. Réessayez.",
  errors: {
    failed: "La liste n'a pas pu être enregistrée. Réessayez.",
    forbidden: "Vous ne pouvez pas modifier cette liste.",
    notFound: "Cette liste n'existe plus.",
    nameRequired: "Donnez un nom à la liste.",
    nameTooLong: "Le nom fait 120 caractères au plus.",
  },
} as const;
