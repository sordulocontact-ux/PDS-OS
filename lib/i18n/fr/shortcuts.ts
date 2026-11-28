import type { ShortcutAction } from "@/lib/shortcuts/definitions";
import type { TargetGroup } from "@/lib/shortcuts/targets";

// Paramètres › Raccourcis clavier (27/11/2026), and the names of the keys
// wherever a shortcut is shown (components/shell/shortcuts/).
export const shortcuts = {
  title: "Raccourcis clavier",
  // The line of Réglages leading to the page.
  settings: {
    description:
      "Les touches de l'app, et vos propres raccourcis vers une action ou une page.",
    open: "Modifier les raccourcis",
  },
  back: "Paramètres",
  actions: {
    search: "Rechercher",
    create: "Créer (le « + »)",
    assistant: "Ouvrir PO",
    capture: "Capturer une zone pour un retour",
  } satisfies Record<ShortcutAction, string>,
  // The targets of one's own shortcuts (lib/shortcuts/targets.ts, 28/11).
  targets: {
    newProject: "Nouveau projet",
    groups: {
      create: "Créer",
      pages: "Pages",
      finance: "Finance",
      settings: "Paramètres",
    } satisfies Record<TargetGroup, string>,
  },
  keys: {
    mod: "⌘",
    space: "Espace",
    // Between the two keys of a sequence: « G puis F ».
    then: "puis",
  },
  sections: {
    app: "Raccourcis de l'app",
    custom: "Mes raccourcis",
  },
  newShortcut: "Nouveau raccourci",
  picker: {
    title: "Nouveau raccourci",
    placeholder: "Rechercher une action ou une page…",
    none: "Aucun résultat",
    close: "Fermer",
    move: "pour choisir",
    open: "pour ouvrir",
  },
  remove: "Retirer",
  removeOf: (action: string) => `Retirer le raccourci « ${action} »`,
  replace: "Remplacer",
  replaceOf: (action: string) =>
    `Remplacer le raccourci de « ${action} » par celui-ci`,
  change: "Modifier",
  changeOf: (action: string) => `Modifier le raccourci « ${action} »`,
  reset: "Rétablir",
  resetOf: (action: string) =>
    `Rétablir le raccourci par défaut de « ${action} »`,
  listening: "Appuyez sur les touches…",
  listeningHint:
    "Une lettre ou un chiffre, deux à la suite, ou avec ⌘ ; Espace deux fois. Échap pour annuler.",
  cancel: "Annuler",
  saved: "Raccourci enregistré",
  restored: "Raccourci par défaut rétabli",
  removed: "Raccourci retiré",
  errors: {
    unsupported:
      "Cette touche ne peut pas servir de raccourci : une lettre ou un chiffre (deux à la suite, ou avec ⌘), ou Espace deux fois.",
    taken: (keys: string) => `${keys} est déjà pris par le navigateur.`,
    owner: (keys: string, action: string) =>
      `${keys} sert déjà à « ${action} ».`,
    // The same, said by the server (the keys are not written there).
    ownerOf: (action: string) => `Ce raccourci sert déjà à « ${action} ».`,
    failed: "Le raccourci n'a pas pu être enregistré. Réessayez.",
    tooMany:
      "Vous avez atteint le nombre maximal de raccourcis. Retirez-en un d'abord.",
  },
} as const;
