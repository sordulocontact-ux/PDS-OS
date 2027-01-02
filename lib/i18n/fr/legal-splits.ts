// Répartitions confirmées (ticket Juridique 04): the project's page that
// prepares a title's split and follows the answers, and the public page a
// contributor answers from.
import { de } from "@/lib/utils/french";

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
    heading: "Répartition",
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
  // JUR-01, as one list of right holders (proto « Proposé v3 », Sacha
  // 17/12/2026): each creator with what they made, their publisher and
  // their part; each publisher once, under whom it represents.
  editor: {
    title: (title: string) => `Qui a créé « ${title} » ?`,
    add: "Ajouter une personne",
    addConfirm: "Ajouter",
    addLegend: "Personne à ajouter",
    already: "Déjà dans la répartition.",
    made: (name: string) => `Ce qu'a créé ${name}`,
    house: "PDS Éditions",
    you: "C'est vous",
    modePlaceholder: "Éditeur à choisir",
    modeLabel: (name: string) => `Éditeur de ${name || "ce créateur"}`,
    noPublisher: "Sans éditeur",
    newPublisher: "Nouvel éditeur dans le Réseau",
    coeditionOn: "Coédition avec PDS Éditions",
    coeditionOff: "Retirer la coédition de PDS Éditions",
    removeHolder: "Retirer de la répartition",
    actions: (name: string) => `Actions pour ${name}`,
    shareLabel: (name: string) => `Part ${de(name)}`,
    sharePlaceholder: "Part",
    totalLabel: "Total",
    totalRest: (value: string) => `Reste ${value} à répartir`,
    totalFull: "Complet",
    totalTooMuch: (value: string) => `${value} de trop`,
    cancel: "Annuler",
    send: "Envoyer pour confirmation",
    sending: "Envoi…",
    hint: {
      fiche: (name: string) => `Sa fiche de renseignements : « ${name} »`,
      ficheCoedition: (name: string) =>
        `Sa fiche : « ${name} » · contrat d'édition prévu au plan d'action`,
      planned: "Plan d'action · contrat d'édition prévu avec PDS",
      none: (reason: string) => `Plan d'action · « ${reason} »`,
      ficheNone: "Sa fiche : pas d'éditeur",
    },
    represents: (names: string[]) =>
      `Éditeur · représente ${names.join(" et ")}`,
    note: "Raison du changement",
    notePlaceholder: (version: number) =>
      `Ce qui change par rapport à la version ${version}`,
    save: "Enregistrer en brouillon",
    saving: "Enregistrement…",
    saved: "Brouillon enregistré",
    savedRest: (points: string) =>
      `Brouillon enregistré · reste ${points} à attribuer`,
    total: (value: string) => `Total : ${value}`,
    // Under 100 % a draft is saved; above, refused (spec PDS, § 5).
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
    musicMissing: "Ajoutez qui a composé la musique.",
    modeMissing: "Choisissez qui édite sa part.",
    publisherMissing:
      "Choisissez son éditeur dans le Réseau : PDS OS ne le choisit pas à votre place.",
    shareMissing: (name: string, publisher: boolean) =>
      `Indiquez la part ${name.match(/^[AEÉIOUY]/i) ? "d'" : "de "}${name} : chaque ${publisher ? "éditeur" : "créateur"} en a une.`,
    thisCreator: "ce créateur",
    noteMissing: "Dites ce qui change par rapport à la version précédente.",
    missingCount: (n: number) =>
      n === 1 ? "1 manque à corriger." : `${n} manques à corriger.`,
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
    noContact: (name: string) => `${name} n'est pas dans le Réseau.`,
    noEmail: (name: string) =>
      `${name} n'a pas d'adresse e-mail dans le Réseau.`,
    note: {
      noContact: "Pas dans le Réseau : son lien ne pourra pas lui être envoyé.",
      noEmail: "Sans adresse e-mail : son lien ne pourra pas lui être envoyé.",
    },
  },
  // What stops the sending, mended where it is said (réunion du 21/12/2026):
  // the address written on the person's Réseau card, or their card picked.
  fix: {
    addEmail: "Ajouter son e-mail",
    addEmailTitle: "Ajouter son e-mail",
    email: (name: string) => `E-mail ${de(name)}`,
    addEmailSubmit: "Ajouter",
    emailAdded: "Adresse ajoutée à sa fiche",
    choose: "Choisir sa fiche",
    chooseTitle: "Choisir sa fiche",
    card: (name: string) => `Fiche ${de(name)}`,
    chooseSubmit: "Choisir",
    chosen: "Fiche choisie",
    errors: {
      email: "Indiquez une adresse e-mail valide.",
      card: "Choisissez sa fiche dans le Réseau.",
      forbidden:
        "Vous n'avez pas le droit de modifier le Réseau : demandez à la personne qui le tient d'ajouter l'adresse.",
      private:
        "Les coordonnées de ce contact sont privées : demandez à la personne qui le suit d'ajouter l'adresse.",
      already: "Sa fiche a déjà une adresse : elle n'a pas été remplacée.",
      notFound: "Cette fiche n'est plus dans le Réseau.",
      failed: "L'adresse n'a pas pu être ajoutée. Réessayez.",
    },
  },
  // « Relancer » a person who has not answered (spec PDS, § 8): the same
  // link, by e-mail, nothing else changes.
  remind: {
    label: "Relancer par e-mail",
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
