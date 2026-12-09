export const core = {
  // Shared by every form (docs/DESIGN.md § 4, « Champs obligatoires »).
  forms: {
    required: "obligatoire",
    // A yes / no of a modal, as segments (components/ui/checkbox-field.tsx).
    yesNo: { no: "Non", yes: "Oui" },
  },
  // The generic dialogs (components/ui/dialog-button.tsx,
  // confirm-button.tsx, dialog-form-actions.tsx).
  dialogs: {
    cancel: "Annuler",
    close: "Fermer",
    saving: "Enregistrement…",
  },
  // A file chosen for a form (components/ui/file-pick-field.tsx).
  filePick: {
    replace: "Remplacer",
    // A file of a modal, as a line of the record's sheet.
    none: "Pas encore",
    join: "Joindre",
  },
  // An awaited due day said in words (components/ui/due-date.tsx).
  dueDate: {
    late: (days: number) => `${days} jour${days > 1 ? "s" : ""} de retard`,
    ahead: (days: number) => `Dans ${days} jours`,
    tomorrow: "Demain",
    today: "Aujourd'hui",
  },
  // What is left of a budget (components/ui/rest-amount.tsx).
  amounts: {
    restWord: "Reste",
    overWord: "Dépassé de",
  },
  // « ‹ 3 sur 8 › » (components/ui/rank-arrows.tsx).
  rankArrows: {
    rank: (n: number, total: number) => `${n} sur ${total}`,
  },
  // The toasts (components/ui/toaster.tsx, toast-card.tsx).
  toast: {
    region: "Notifications",
    close: "Fermer",
  },
  // « Exporter en PDF » (components/ui/pdf-export-button.tsx): the
  // generation and the download fail separately (PROJ-BUG-05).
  pdf: {
    ready: "PDF téléchargé.",
    fileReady: "Fichier téléchargé.",
    expired: "Votre session a expiré. Reconnectez-vous, puis réessayez.",
    notPdf:
      "Le serveur n'a pas renvoyé de PDF : rien n'a été téléchargé. Réessayez.",
    downloadFailed:
      "Le PDF est prêt, mais le téléchargement a échoué. Réessayez.",
  },
  // « Filtres » of a list page (components/ui/url-filters.tsx).
  urlFilters: {
    // The filter button of FilterBar: the filters beyond the first ones.
    more: "Plus de filtres",
    moreCount: (count: number) =>
      `Plus de filtres, ${count} actif${count > 1 ? "s" : ""}`,
    // More than 3 axes: one button, a panel of boxes to tick (FilterPanel).
    panel: "Filtres",
    panelCount: (count: number) =>
      `Filtres, ${count} choix coché${count > 1 ? "s" : ""}`,
    clear: "Effacer les filtres",
  },
  // components/ui/audio-file.tsx, components/ui/audio-player.tsx
  // Every e-mail PDS OS sends with a private link (lib/email/link-email.ts).
  linkEmail: {
    signature: (sender: string) => `${sender}, PDS`,
    validity: (day: string) =>
      `Lien privé, sans compte, valable jusqu'au ${day}.`,
    greeting: (name: string) => `Bonjour ${name.split(" ")[0] ?? name},`,
  },
  audioFile: {
    download: "Télécharger",
    downloadOf: (label: string) => `Télécharger · ${label}`,
    // `label` names the file: « Écouter la V2 ».
    pause: (label: string) => `Pause · ${label}`,
    position: (label: string) => `Position · ${label}`,
    at: (time: string, total: string) => `${time} sur ${total}`,
    unavailable: "Lecture impossible",
  },
  app: {
    name: "PDS OS",
    description: "Gestion du cycle de vie des sorties musicales.",
  },
  home: {
    version: "Version",
    configTitle: "Configuration",
    configValid:
      "Configuration chargée : toutes les variables attendues sont présentes.",
    configInvalid:
      "Configuration incomplète. Variables manquantes ou invalides :",
    issueReason: { missing: "manquante", invalid: "invalide" },
    configHint:
      "Renseignez-les dans .env.local (modèle : .env.example), puis relancez le serveur.",
  },
} as const;
