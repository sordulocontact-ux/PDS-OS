// A title's point of departure and its master final received from outside
// (Ibé's feedback « PDS MIC 3 », subjects 03 and 12): the Source's file
// card, the question « D'où part ce titre ? », the check at the Master final,
// « Rouvrir le mixage / le mastering ».

export const masterReceived = {
  // « À confirmer : Marée basse · Sans fichier : Velours · Prêt : Ciel
  // bas »: each title named under where its Source stands.
  groups: {
    toConfirm: "À confirmer",
    missing: "Sans fichier",
    awaited: "Voix attendues",
    ready: "Prêt",
  },
  // « D'où part « Ciel bas » ? »: the title named, never « ce titre ».
  // The state of a title on the Source, said by its dot.
  state: {
    missing: "Sans fichier",
    reopened: "Étape rouverte",
    toConfirm: "À confirmer",
    confirmed: "Source confirmée",
    toCheck: "Master final à contrôler",
    checked: "Master final contrôlé",
  },
  start: {
    legend: (title: string) => `D'où part « ${title} » ?`,
    demo: "On part d'une maquette",
    demoHint: "Mixage puis mastering.",
    mix: "Le mix est déjà prêt",
    mixHint: "Le titre passe au mastering.",
    final: "Le master final est déjà prêt",
    finalHint: "Mixage et mastering faits à l'extérieur.",
    import: {
      demo: "Importer la maquette ou la mise à plat",
      mix: "Importer le mix",
      final: "Importer le master final",
    },
  },
  file: {
    state: "État audio",
    format: "Format",
    size: "Poids",
    duration: "Durée",
    importedBy: "Importé par",
    importedOn: "Importé le",
    replace: "Remplacer",
    delete: "Supprimer",
    // The card's « ⋯ » (AudioFileActions).
    menu: (name: string) => `Actions sur ${name}`,
    replaceFile: "Remplacer le fichier",
    deleteFile: "Supprimer le fichier",
    deleteTitle: (name: string) => `Supprimer ${name} ?`,
    deleteBody: "Le fichier quitte le Catalogue du titre.",
    deleting: "Suppression…",
    deleted: "Fichier supprimé",
    listen: (name: string) => `Écouter ${name}`,
  },
  // The received master final.
  check: {
    go: "Contrôler le master final reçu",
    toCheck: "À contrôler",
    checked: "Contrôlé",
    received: "Master final reçu",
    checkedBy: (by: string | null, day: string) =>
      by ? `Validé par ${by} ${day}` : `Validé ${day}`,
    others: "Versions complémentaires",
    mixedBy: "Qui a mixé ?",
    masteredBy: "Qui a masterisé ?",
    mixedLabel: "Mixé par",
    masteredLabel: "Masterisé par",
    submit: "Valider le master final",
    submitting: "Validation…",
    done: "Master final validé",
    toFinal: "Voir le Master final",
    lineage: "Mixage et mastering faits à l'extérieur",
  },
  reopen: {
    open: "Rouvrir une étape",
    title: "Rouvrir une étape",
    legend: "Quelle étape rouvrir ?",
    mix: "Rouvrir le mixage",
    mixHint: "Le titre repart d'une maquette.",
    mastering: "Rouvrir le mastering",
    masteringHint: "Le titre repart d'un mix.",
    reason: "Pourquoi",
    submit: "Rouvrir",
    done: { mix: "Mixage rouvert", mastering: "Mastering rouvert" },
    // On the Source of a reopened title: one line, and the way back.
    line: (stage: "mix" | "mastering", reason: string | null) =>
      `${stage === "mix" ? "Mixage rouvert" : "Mastering rouvert"}${reason ? ` : « ${reason} »` : ""}`,
    keep: "Garder le master reçu",
    kept: "Master reçu gardé",
  },
  errors: {
    failed: "L'enregistrement n'a pas abouti. Réessayez.",
    forbidden: "Seul le responsable du projet décide du point de départ.",
    reason: "Dites pourquoi l'étape est rouverte.",
    stage: "Choisissez l'étape à rouvrir.",
    started:
      "Le workflow a déjà repris ce titre : le master reçu ne revient plus.",
    notFinal: "Ce fichier n'est pas un master final du titre.",
    credit: "Les crédits n'ont pas pu être enregistrés. Réessayez.",
  },
} as const;
