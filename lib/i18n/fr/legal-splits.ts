// Répartitions confirmées (ticket Juridique 04): the project's page that
// prepares a title's split and follows the answers, and the public page a
// contributor answers from.
export const legalSplits = {
  roles: {
    author: "Paroles",
    composer: "Musique",
    author_composer: "Paroles et musique",
    arranger: "Arrangement",
    adapter: "Adaptation",
    publisher: "Éditeur",
    other: "Autre",
  },
  versionStates: {
    draft: "Brouillon",
    proposed: "Envoyée, en attente",
    partially_confirmed: "Confirmée en partie",
    confirmed: "Confirmée par tous",
    disputed: "Contestée",
    superseded: "Remplacée",
  },
  confirmationStates: {
    none: "Pas encore envoyée",
    pending: "En attente",
    confirmed: "Confirmé",
    disputed: "Contesté",
    revoked: "Lien révoqué",
    expired: "Lien expiré",
  },
  // Spec PDS of 15/12/2026, § 5: a line taken from the artist's deal.
  fromDeal: "Issu du deal",
  // JUR-29: the version comparator.
  changes: {
    title: (n: number) => `Changé depuis la v${n}`,
    none: "Mêmes personnes, mêmes rôles, mêmes parts.",
    added: (name: string, role: string, share: string) =>
      `${name} ajouté·e (${role}, ${share})`,
    removed: (name: string, share: string) => `${name} retiré·e (${share})`,
    role: (name: string, from: string, to: string) =>
      `${name} : ${from} → ${to}`,
    share: (name: string, from: string, to: string) =>
      `${name} : ${from} → ${to}`,
  },
  page: {
    title: "Répartitions",
    description:
      "La répartition de l'édition de chaque titre, confirmée par chaque personne par un lien, sans compte. Une modification crée une nouvelle version à confirmer de nouveau. Elle ne remplace pas la répartition SACEM.",
    empty: "Aucun titre dans ce projet.",
    noCreators:
      "Aucun auteur ni compositeur n'est crédité sur ce titre : préparez la répartition à la main.",
    version: (n: number) => `Version ${n}`,
    total: (value: string) => `Total ${value}`,
    fromTitle:
      "Les parts saisies sur la fiche du titre, prêtes à être envoyées : chaque personne recevra un lien pour confirmer la sienne.",
    editFirst: "Modifier avant l'envoi",
    prepare: "Préparer la répartition",
    resume: "Reprendre le brouillon",
    edit: "Modifier la répartition",
    propose: "Envoyer pour confirmation",
    proposing: "Envoi…",
    newLink: "Nouveau lien",
    disputed: (name: string, comment: string) =>
      `${name} conteste : « ${comment} »`,
    answeredOn: (date: string) => `le ${date}`,
    history: "Versions précédentes",
    columns: {
      person: "Personne",
      role: "Rôle",
      share: "Part",
      state: "Confirmation",
    },
    note: (text: string) => `Raison : ${text}`,
  },
  // JUR-01: who created what, who publishes each creator's share, then the
  // parts, typed by a person.
  editor: {
    title: (title: string) => `Répartition de « ${title} »`,
    lyrics: "Qui a écrit les paroles ?",
    instrumental: "Instrumental, pas de paroles",
    music: "Qui a composé la musique ?",
    parts: "Quelle part proposez-vous à chacun ?",
    publishing: "Quel éditeur pour chacun ?",
    lyricsMissing:
      "Ajoutez qui a écrit les paroles, ou cochez « Instrumental ».",
    musicMissing: "Ajoutez qui a composé la musique.",
    helpTitle: "Comprendre la répartition",
    help: [
      "Chaque créateur a une part de l'œuvre : le total fait 100 %.",
      "Un éditeur reçoit une part prise sur ces 100 % : celle de PDS Éditions, ou celle d'un autre éditeur.",
      "La répartition SACEM (DEP : exécution publique, DR : reproduction) est calculée plus tard à partir de ces parts.",
      "L'interprétation passe par les contrats, pas par cette répartition.",
    ],
    name: "Personne",
    role: "Rôle",
    musicRoles: {
      composer: "Compositeur·rice",
      arranger: "Arrangeur·se",
    },
    // Spec PDS of 15/12/2026, § 5: an adapter adapts a text.
    lyricRoles: {
      author: "Auteur·rice",
      adapter: "Adaptateur·rice",
    },
    share: "Part",
    sharePlaceholder: "0",
    add: "Ajouter une personne",
    remove: (name: string) => `Retirer ${name || "cette ligne"}`,
    house: "PDS Éditions",
    modePlaceholder: "À choisir",
    modeLabel: (name: string) => `Éditeur de ${name || "ce créateur"}`,
    modes: {
      none: "Pas d'éditeur",
      house: "PDS Éditions",
      other: "Un autre éditeur, choisi dans le Réseau",
    },
    modeBadges: {
      house: "PDS Éditions",
      other: "Son éditeur",
      coedition: "Coédition",
      none: "Sans éditeur",
    },
    proposed: (source: string) => `Proposé : ${source}`,
    publisher: "Son éditeur",
    coedition: (publisher: string | null) =>
      `PDS Éditions coédite sa part avec ${publisher ?? "son éditeur"}`,
    hint: {
      fiche: (name: string) => `Sa fiche de renseignements : « ${name} »`,
      ficheCoedition: (name: string) =>
        `Sa fiche : « ${name} » · contrat d'édition prévu au plan d'action`,
      planned: "Plan d'action · contrat d'édition prévu avec PDS",
      none: (reason: string) => `Plan d'action · « ${reason} »`,
    },
    represents: (names: string[]) =>
      `Éditeur · représente ${names.join(" et ")}`,
    note: "Raison du changement",
    notePlaceholder: (version: number) =>
      `Ce qui change par rapport à la version ${version}`,
    save: "Enregistrer en brouillon",
    saving: "Enregistrement…",
    totalOk: "Total : 100 %",
    total: (value: string) => `Total : ${value}`,
    // Under 100 % a draft is saved; above, refused (spec PDS, § 5).
    remaining: (points: string) => `Reste à attribuer : ${points}`,
    totalOver: (points: string) =>
      `${points} en trop : le total ne peut pas dépasser 100 %.`,
    points: (value: string, many: boolean) =>
      `${value} ${many ? "points" : "point"}`,
    nameOnly:
      "Pas dans le Réseau : la répartition ne pourra pas lui être envoyée.",
    invalid: "Vérifiez les noms et les parts (un nombre, 4 décimales au plus).",
    personMissing:
      "Choisissez la personne dans le Réseau, ou gardez seulement son nom.",
    roleMissing: "Indiquez ce qu'il ou elle a créé.",
    modeMissing: "Dites qui édite sa part : PDS OS ne le devine pas.",
    publisherMissing:
      "Choisissez son éditeur dans le Réseau : PDS OS ne le choisit pas à votre place.",
    shareMissing: (name: string, publisher: boolean) =>
      `Indiquez la part ${name.match(/^[AEÉIOUY]/i) ? "d'" : "de "}${name} : chaque ${publisher ? "éditeur" : "créateur"} en a une.`,
    thisCreator: "ce créateur",
    noteMissing: "Dites ce qui change par rapport à la version précédente.",
    missingCount: (n: number) =>
      n === 1
        ? "1 manque à corriger avant d'enregistrer."
        : `${n} manques à corriger avant d'enregistrer.`,
    notInNetwork: "pas encore dans le Réseau",
  },
  // « Envoyer pour confirmation » (spec PDS of 15/12/2026, § 5 and § 8):
  // exactly 100 %, and an address for each right holder.
  send: {
    blocked: (n: number) =>
      n === 1 ? "1 manque avant l'envoi :" : `${n} manques avant l'envoi :`,
    under: (points: string) =>
      `Le total ne fait pas 100 % : il reste ${points} à attribuer.`,
    over: (points: string) => `Le total dépasse 100 % de ${points}.`,
    noContact: (name: string) =>
      `${name} n'est pas dans le Réseau : choisissez la fiche de cette personne dans la répartition.`,
    noEmail: (name: string) =>
      `${name} n'a pas d'adresse e-mail dans le Réseau : ajoutez-la sur sa fiche.`,
    note: {
      noContact: "Pas dans le Réseau : son lien ne pourra pas lui être envoyé.",
      noEmail: "Sans adresse e-mail : son lien ne pourra pas lui être envoyé.",
    },
  },
  // « Relancer » a person who has not answered (spec PDS, § 8): the same
  // link, by e-mail, nothing else changes.
  remind: {
    label: "Relancer par e-mail",
    pending: "Relance…",
    done: (name: string) => `Relance envoyée par e-mail à ${name}`,
    tooSoon: (when: string) =>
      `Déjà relancé il y a moins de 24 h : prochaine relance possible le ${when}.`,
    noEmail:
      "Pas d'adresse e-mail dans le Réseau pour cette personne : copiez son lien et envoyez-le-lui.",
    disabled:
      "PDS OS n'envoie pas d'e-mail ici : copiez le lien et envoyez-le vous-même.",
    failed:
      "L'e-mail de relance n'est pas parti. Réessayez dans un instant, ou copiez le lien.",
    subject: (title: string) =>
      `Rappel · « ${title} » : votre part à confirmer`,
    body: (title: string) =>
      `Petit rappel : la répartition des droits de « ${title} » attend toujours votre réponse. Relisez-la, puis confirmez-la ou contestez-la.`,
  },
  links: {
    // JUR-27: the person keeps the link already sent.
    kept: "Même lien qu'avant : il ouvre maintenant cette version, rien à renvoyer.",
    title: (title: string) => `Liens de confirmation · ${title}`,
    body: "Envoyez à chaque personne son lien (WhatsApp, e-mail…). Il n'est affiché qu'une fois : en cas de perte, créez-en un nouveau, l'ancien ne marchera plus. Il expire dans 30 jours.",
    copy: "Copier le lien",
    copied: "Lien copié",
    close: "Fermer",
    email: "Envoyer par e-mail",
    emailSubject: (title: string) => `Répartition à confirmer · ${title}`,
    // The e-mail PDS OS sends itself (lib/email/contact-email.ts).
    emailed: {
      subject: (title: string) => `« ${title} » : votre part à confirmer`,
      body: (title: string) =>
        `La répartition des droits de « ${title} » est prête : nous vous demandons de la relire, puis de la confirmer ou de la contester.`,
      open: "Voir la répartition :",
      sent: (names: string[]) =>
        names.length === 1
          ? `Confirmation envoyée par e-mail à ${names[0]}`
          : `Confirmation envoyée par e-mail à ${names.join(", ")}`,
      failed: (names: string[]) =>
        `L'e-mail n'est pas parti pour ${names.join(", ")} : envoyez-leur le lien vous-même.`,
    },
    emailBody: (name: string, title: string, url: string) =>
      `Bonjour ${name},\n\nVoici la répartition des droits de « ${title} » à relire et confirmer (ou contester), sans compte :\n${url}\n\nMerci !`,
  },
  errors: {
    total: "La répartition doit faire exactement 100 % pour être envoyée.",
    over: "Le total dépasse 100 % : retirez les points en trop.",
    closed: "Cette version n'est plus active.",
    contactInvalid:
      "Une personne n'est plus dans le Réseau : choisissez-la de nouveau.",
    publisherUnlinked:
      "Dites quels créateurs chaque éditeur représente, dans la répartition.",
    failed: "L'action n'a pas pu être faite. Réessayez.",
  },
  public: {
    title: "Confirmation de répartition",
    you: "vous",
    confirm: "Je confirme",
    dispute: "Je conteste",
    disputeLabel: "Ce qui ne vous convient pas",
    disputeTitle: "Contester la répartition",
    disputeBody:
      "L'équipe lira votre motif ; une nouvelle version vous sera proposée, par ce même lien.",
    sendDispute: "Envoyer ma contestation",
    sending: "Envoi…",
    cancel: "Annuler",
    done: {
      confirmed: "Merci, votre confirmation est enregistrée.",
      disputed:
        "Merci, votre contestation est enregistrée : l'équipe va revenir vers vous.",
    },
    states: {
      confirmed: "Vous avez déjà confirmé cette répartition. Merci !",
      disputed: "Vous avez déjà contesté cette répartition.",
      expired: "Ce lien a expiré : demandez-en un nouveau à l'équipe.",
      revoked:
        "Cette proposition a été remplacée : demandez le nouveau lien à l'équipe.",
    },
    changed:
      "La proposition a changé depuis l'ouverture de la page : rechargez-la avant de répondre.",
    commentRequired: "Dites ce qui ne vous convient pas.",
    failed: "Votre réponse n'a pas pu être envoyée. Réessayez dans un instant.",
    notice:
      "Confirmer n'est pas signer un contrat : c'est votre accord sur ces parts, pour cette version.",
  },
} as const;
