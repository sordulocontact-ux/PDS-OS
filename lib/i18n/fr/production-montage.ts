// « de » elides before a vowel: « On attend la V2 d'Hugo Lenz ».
const de = (name: string) =>
  /^[aeiouyàâéèêëîïôûüh]/i.test(name) ? `d'${name}` : `de ${name}`;

/** Marketing › a shot deliverable › « Montage »: one editor, the video
 * deposited, watched, validated or sent back (proto « La page Montage »,
 * 02/01/2027). */
export const productionMontage = {
  send: {
    title: "Envoyer au monteur",
    editor: "Monteur",
    choose: "Choisir une personne",
    search: "Chercher un monteur",
    known: "Monteurs et vidéastes",
    members: "Membres de PDS",
    network: "Réseau",
    create: (name: string) => `Ajouter « ${name} » au Réseau`,
    createTitle: "Ajouter un monteur au Réseau",
    clear: "Retirer",
    editorSaved: "Monteur enregistré",
    missing: "Choisissez le monteur.",
    due: "Pour le",
    dueSaved: "Date enregistrée",
    duePast: "Choisissez une date à venir.",
    receives: (name: string | null) =>
      name ? `${name} recevra` : "Le monteur recevra",
    word: (name: string | null) =>
      name ? `Un mot pour ${name}` : "Un mot pour le monteur",
    wordPlaceholder: "Ce que vous attendez, ce qu'il faut garder…",
    wordSaved: "Message enregistré",
    submit: "Envoyer le lien",
    sent: (name: string) => `Lien envoyé à ${name}`,
    toCopy: (name: string) =>
      `Le lien ${de(name)} est prêt : copiez-le et envoyez-le.`,
    failed: "Le lien n'a pas pu être créé. Réessayez.",
  },
  waiting: {
    first: (name: string) => `On attend le montage ${de(name)}`,
    firstNobody: "On attend le montage",
    next: (n: number, name: string | null) =>
      name ? `On attend la V${n} ${de(name)}` : `On attend la V${n}`,
    due: (day: string) => `Pour le ${day}`,
    received: (name: string) =>
      `Ce qu${/^[aeiouyàâéèêëîïôûüh]/i.test(name) ? "'" : "e "}${name} a reçu`,
    change: "Changer de monteur",
    changeTitle: "Changer de monteur ?",
    changeBody: (name: string) =>
      `${name} ne verra plus ce montage sur sa page. Ce qui a été déposé reste.`,
    changing: "Changement…",
    changed: "Choisissez le nouveau monteur",
  },
  files: {
    rushes: "Rushes du tournage",
    rushesField: "Où sont les rushes",
    rushesPlaceholder: "Lien Drive, dossier, disque…",
    rushesSaved: "Rushes enregistrés",
    editRushes: "Modifier où sont les rushes",
    brief: "Brief créatif",
    briefFrom: "Conception",
    reference: "Référence",
    file: "Fichier",
    note: "Note",
    link: "Lien",
    add: "Ajouter une référence",
    addLabel: "Référence",
    addPlaceholder: "Coller un lien",
    addSubmit: "Ajouter",
    pickFile: "Choisir un fichier",
    added: "Référence ajoutée",
    missing: "Collez un lien en https://, ou choisissez un fichier.",
    remove: (label: string) => `Retirer « ${label} »`,
    removed: "Référence retirée",
  },
  deposit: {
    self: "Ou déposer la vidéo vous-même",
    first: "Déposer le montage",
    next: (n: number) => `Déposer la V${n}`,
    url: "Lien de la vidéo",
    urlOf: (n: number) => `Lien de la V${n}`,
    placeholder: "Vimeo, Drive, Frame.io…",
    submit: "Déposer",
    file: "Choisir un fichier",
    sending: "Envoi…",
    missing: "Collez un lien en https://, ou choisissez un fichier.",
    tooLarge: "Le fichier dépasse 500 Mo : déposez un lien.",
    done: (n: number) => `V${n} déposée`,
  },
  watch: {
    version: (n: number) => `V${n}`,
    versions: "Version affichée",
    review: (n: number) => `V${n} à regarder`,
    depositedBy: (name: string, day: string) => `Déposée par ${name} le ${day}`,
    open: "Ouvrir la vidéo",
    openVersion: (n: number) => `Ouvrir la V${n}`,
    reviewers: (names: string) => `${names} la regarde`,
    reviewersMany: (names: string) => `${names} la regardent`,
    at: (time: string) => `À ${time}`,
    whole: "Toute la vidéo",
    atHint: "Ce retour porte sur ce moment : changer pour toute la vidéo",
    wholeHint: "Ce retour porte sur toute la vidéo : changer pour ce moment",
    time: "Moment de la vidéo",
    timePlaceholder: "0:42",
    timeInvalid: "Écrivez le moment en mm:ss, par exemple 0:42.",
    comment: "Écrire un retour",
    commentMissing: "Écrivez au moins un retour.",
    added: "Retour ajouté",
    goTo: (time: string) => `Aller à ${time}`,
    general: "Tout",
    remove: (text: string) => `Supprimer le retour « ${text} »`,
    removed: "Retour supprimé",
    none: "Aucun retour.",
    comments: (n: number) => `Retours sur la V${n}`,
    approve: "Valider",
    approved: (n: number) => `V${n} validée`,
    corrections: "Demander des corrections",
    asked: "Corrections demandées",
    askedTo: (name: string) => `Corrections envoyées à ${name}`,
    askedToCopy: (name: string) =>
      `Les corrections sont sur la page ${de(name)}. Aucun e-mail n'est parti : envoyez-lui son lien.`,
  },
  corrections: {
    count: (n: number) =>
      n > 1 ? `${n} corrections demandées` : "1 correction demandée",
    refused: "Version refusée",
    on: (n: number, name: string, day: string) =>
      `Sur la V${n}, par ${name} le ${day}`,
    sent: (n: number, day: string, due: string | null) =>
      [
        n > 1
          ? `${n} corrections envoyées le ${day}`
          : `1 correction envoyée le ${day}`,
        due && `pour le ${due}`,
      ]
        .filter(Boolean)
        .join(" · "),
  },
  approved: {
    title: "Le montage est validé",
    by: (n: number, name: string, day: string) =>
      `V${n}, par ${name} le ${day}`,
    next: "Passer à la livraison",
    watch: "Regarder",
    hide: "Fermer",
  },
  email: {
    sendSubject: (title: string) => `« ${title} » : le montage`,
    sendBody: (due: string | null) =>
      `${due ? `Voici votre page pour le montage, attendu le ${due}.` : "Voici votre page pour le montage."} Vous y retrouvez les rushes, le brief et les références, et vous y déposez votre vidéo.`,
    correctionsSubject: (title: string, n: number) =>
      `« ${title} » : corrections sur la V${n}`,
    correctionsBody: (due: string, lines: string[]) =>
      `Voici les corrections demandées, attendues le ${due} :\n\n${lines.join("\n")}\n\nDéposez la nouvelle version sur votre page.`,
    open: "Ouvrir votre page :",
  },
  // The editor's own page.
  page: {
    card: "Votre montage",
    deposit: "Déposer le montage",
    due: (day: string) => `Pour le ${day}`,
    corrections: (n: number, version: number) =>
      n > 1
        ? `${n} corrections sur la V${version}`
        : `1 correction sur la V${version}`,
    sent: (n: number) => `V${n} envoyée`,
    sentBody: "PDS la regarde. Vous retrouverez la réponse ici.",
    approved: "Votre montage est validé",
    approvedBody:
      "Merci ! Il reste seulement les fichiers finaux, s'ils vous sont demandés plus bas.",
    briefTitle: "Brief créatif",
    briefShow: "Lire le brief",
    concept: "Concept",
    intention: "Intention",
    format: "Format",
    subtitles: "Sous-titres",
    yes: "Oui",
    no: "Non",
    constraints: "À respecter",
    notes: "Notes",
    duration: (min: string, max: string | null) =>
      max && max !== min ? `${min} à ${max}` : min,
    said: "Un mot sur cette version",
    saidPlaceholder: "Ce qui a changé, ce qu'il faut regarder…",
  },
} as const;
