// The Juridique of a collective (proto « juridique-par-son », variante
// « Proposition », validée par Sacha le 03/12/2026): « Projet » decides
// everything once (Questions sur les sons, then Confirmation), then each son
// only executes. Written here, never in the components.

import { de } from "@/lib/utils/french";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const legalCollective = {
  // One Dossier for every project (Sacha, 04/12/2026: « aligne le simple sur
  // le collectif »): what says « son » in a collective says « titre » in a
  // project of its own, « le titre » when it has one (lib/legal/intake/
  // sons.ts, dossierNoun). Chosen by the server, read by the components.
  nouns: {
    son: {
      framing: "Questions sur les sons",
      reprise: "Un son reprend-il une œuvre existante ?",
      publisher: "Les sons ont-ils un éditeur ?",
      remove: "Retirer de ce son",
      pick: "Son",
      dictate: "Qui a fait quoi, son par son",
      hint: "« Sur Lignes de fuite, PDS a composé et écrit, Karl Mixe a mixé. »",
      open: "Les questions sur les sons ne sont pas toutes répondues.",
    },
    titles: {
      framing: "Questions",
      reprise: "Un titre reprend-il une œuvre existante ?",
      publisher: "Les titres ont-ils un éditeur ?",
      remove: "Retirer de ce titre",
      pick: "Titre",
      dictate: "Qui a fait quoi, titre par titre",
      hint: "« Sur Lignes de fuite, Mona Lys a écrit, Karl Mixe a mixé. »",
      open: "Les questions ne sont pas toutes répondues.",
    },
    title: {
      framing: "Questions",
      reprise: "Le titre reprend-il une œuvre existante ?",
      publisher: "Le titre a-t-il un éditeur ?",
      remove: "Retirer de ce titre",
      pick: "Titre",
      dictate: "Qui a fait quoi sur le titre",
      hint: "« Mona Lys a écrit, Karl Mixe a mixé. »",
      open: "Les questions ne sont pas toutes répondues.",
    },
  },
  steps: {
    framing: {
      title: "Questions sur les sons",
      todo: "Répondre aux questions",
      summary: "Réponses enregistrées",
    },
    confirmation: {
      title: "Confirmation",
      todo: "Confirmer le dossier",
      summary: "Dossier confirmé",
    },
  },
  // The frieze of « Projet » and of a son (proto « juridique-par-son »,
  // Proposition): four points at most, what is done in parallel on one.
  frieze: {
    label: "Étapes",
    reached: "fait",
    points: {
      // A project of its own (Sacha, 04/12/2026): Questions and
      // Confirmation, then « Dossier » once confirmed (its plan launched).
      dossier: "Dossier",
      questions: "Questions sur les sons",
      confirmation: "Confirmation",
      attach: "Rattacher au Catalogue",
      // « Accord » and « Fiches » as one point since 05/12/2026.
      accords: "Accords",
      split: "Répartition",
      sacem: "SACEM",
      ready: "Prêt pour la sortie",
    },
    // A point's name on a phone (the frieze's five points share 390 px).
    short: {
      ready: "Sortie",
      questions: "Questions",
      attach: "Catalogue",
    } as Partial<Record<string, string>>,
    // A line's state, the day it was reached (« Validée le 03/12 »).
    on: (state: string, day: string) => `${state} le ${day}`,
    // A fiche's line: the gesture in plain words when one is to make, else
    // where it stands with its day (Sacha, 03/12/2026: « À créer »,
    // « Homonyme à relier » read as for a machine).
    fiche: {
      create: "Créer le lien de sa fiche",
      renew: "Créer un nouveau lien",
      send: "Envoyer le lien de sa fiche",
      link: "Relier à sa fiche du Réseau",
      addToNetwork: "Ajouter au Réseau",
      review: "Vérifier sa fiche",
      sent: "Envoyée",
      opened: "Ouverte",
      complement: "Complément demandé",
      received: "Reçue",
      validated: "Validée",
    },
    // The agreements that ask nothing, folded at the foot of « Accord ».
    withoutAccord: (n: number) => `Sans accord · ${n}`,
    // The open line's head closes it (read by a screen reader).
    close: (name: string) => `Fermer ${name}`,
    open: (name: string) => `Ouvrir ${name}`,
  },
  // The header's « ⋯ » once the Dossier is confirmed (DossierMenu).
  dossierMenu: {
    label: "Plus d'actions",
    sons: "Modifier les questions sur les sons",
    own: "Modifier les questions",
  },
  list: {
    project: "Projet",
    son: "Son",
    where: "Où il en est",
    feat: (names: string) => `feat. ${names}`,
    after: "Après : Confirmation",
    done: "Terminé",
    dossierDone: "Dossier confirmé",
    // Said beside the son's point: Travail asks it too.
    creditsMissing: "auteurs à créditer",
    me: "À vous",
    line: (who: string, what: string) => `${who} · ${what}`,
    // The banner after the Confirmation, on the list.
    opened: (n: number) =>
      n === 1
        ? "Dossier confirmé. Le son est ouvert."
        : `Dossier confirmé. Les ${n} sons sont ouverts.`,
  },
  people: {
    // The dashed card at the end of a son (proto « Cartes », 04/12/2026).
    add: "Personne",
    addAction: "Ajouter une personne",
    addLabel: (title: string) => `Ajouter une personne sur « ${title} »`,
    person: "Personne",
    toChoose: "Rôle à choisir",
    featuring: "Featuring",
    mainArtist: "Artiste principal",
    // Short, as the proto says them.
    roles: {
      composer: "Composition",
      lyricist: "Paroles",
      arranger: "Arrangement",
      producer: "Réalisation",
      co_producer: "Coréalisation",
      recording_engineer: "Enregistrement",
      mix_engineer: "Mixage",
      mastering_engineer: "Mastering",
      musician: "Instrument",
      other: "Autre",
    },
    rolesOf: (name: string) => `Rôles ${de(name)}`,
    save: "Enregistrer",
    cancel: "Annuler",
    // The three questions of a son, one line each (Sacha, 17/12/2026).
    lines: {
      write: "Qui a écrit ou composé ?",
      perform: "Qui chante ou joue ?",
      make: "Qui a enregistré, mixé ou masterisé ?",
      unset: "Rôle à choisir",
    },
    addShort: "Ajouter",
    removeFromLine: "Retirer de cette question",
  },
  questions: {
    // The project's questions, in lines (Sacha, 04/12/2026: « des cards
    // sauf pour les questions sur le projet qui seront des lignes »).
    title: "Le projet",
    agreements: "Un accord existe-t-il déjà pour ce projet ?",
    yes: "Oui",
    no: "Non",
    reopen: (question: string) => `Modifier la réponse : ${question}`,
    // The Cadrage's words on a question still open.
    cadrage: (words: string) => `Cadrage : « ${words.trim()} »`,
    // A « Oui » read once the dossier is confirmed: what it names.
    taken: (element: string, work: string, author: string) =>
      author ? `${element} : ${work} (${author})` : `${element} : ${work}`,
    agreementWith: (type: string, party: string) => `${type} avec ${party}`,
    reprisePick: {
      element: "Ce qui est repris",
      work: "Œuvre reprise",
      author: "De qui",
    },
    publisherName: "Éditeur",
    agreementParty: "Avec qui",
    agreementType: "Type d'accord",
  },
  dictate: {
    open: "Dicter ou coller",
    read: "Remplir la liste",
    reading: "PO lit…",
    close: "Fermer",
    filled: (n: number) =>
      n === 1
        ? "PO a rempli 1 ligne : vérifiez-la"
        : `PO a rempli ${n} lignes : vérifiez-les`,
    nothing: "PO n'a trouvé personne à ajouter.",
    failed: "PO n'a pas pu lire ce texte. Réessayez.",
  },
  submit: "Passer à la confirmation",
  submitAgain: "Enregistrer",
  saving: "Enregistrement…",
  saved: "Réponses enregistrées",
  failed: "Les réponses n'ont pas pu être enregistrées. Réessayez.",
  missing: (n: number) =>
    `${n} ${plural(n, "réponse manque", "réponses manquent")} : ${plural(n, "elle est indiquée", "elles sont indiquées")} en rouge.`,
  errors: {
    role: "Choisissez au moins un rôle.",
    person: "Choisissez une personne.",
    answer: "Répondez pour continuer.",
    field: "Renseignez ce champ.",
  },
  confirmation: {
    submit: "Confirmer le dossier",
    confirming: "Confirmation…",
    slot: "À choisir",
    // The menu of a person whose agreement is to choose.
    pick: "Choisir l'accord",
    // The same person on another son: chosen once.
    sameAs: (son: string) => `Comme sur « ${son} »`,
    noAgreement: "Pas d'accord nécessaire",
    reason: "Pourquoi aucun accord ?",
    reasonExample: "Ex. : sa facture porte déjà la cession de ses droits.",
    choose: (name: string) => `Choisissez l'accord ${de(name)}.`,
    // A project of its own: its main artist has a contract like anyone
    // else, so a fiche in the Réseau first (Sacha, 04/12/2026).
    toNetwork: "À ajouter au Réseau",
    network: (name: string) =>
      `Ajoutez ${name} au Réseau pour prévoir son accord.`,
    why: (name: string) => `Dites pourquoi ${name} n'a pas besoin d'accord.`,
    slotLabel: (name: string) => `Accord ${de(name)}`,
    // Short: the line already says the person and their role.
    natures: {
      licence: "Licence du master",
      coproduction: "Coproduction",
      participation: "Participation",
      instrumental_licence: "Licence instrumentale",
      artist_contract: "Contrat d'artiste",
      other: "Autre accord",
    },
    contract: "Contrat en cours",
    project: "Projet",
    rules: "Règles du projet",
    mainArtist: "Pas d'accord, artiste du label",
    mainReason: (name: string) =>
      `${name} est l'artiste du label : ses droits sont déjà couverts par son contrat d'artiste.`,
    guest: "Invité en featuring",
    // The participation's template, chosen once by the direction (Sacha,
    // 03/12/2026).
    template: "Modèle de participation",
    templateSave: "Valider le modèle",
    templateSaving: "Validation…",
    templateSaved: "Modèle de participation validé",
    templateMissing: "Choisissez un modèle.",
    templateFailed: "Le modèle n'a pas pu être validé. Réessayez.",
    templateWaiting: (who: string) =>
      `En attente ${de(who)} : valider le modèle.`,
    templateTodo: "Valider le modèle de participation",
    sacem: "SACEM",
    sacemPds: "Déclarée par PDS",
    sacemPublisher: "Déclarée par l'éditeur",
    missing: (n: number) =>
      `${n} ${plural(n, "accord reste", "accords restent")} à choisir.`,
    failed: "Le dossier n'a pas pu être confirmé. Réessayez.",
  },
  son: {
    openDossier: "Ouvrir le Dossier",
    closed: "Se débloque quand le dossier du projet est confirmé.",
    awaiting: (who: string) => `En attente ${de(who)} : conclure l'accord.`,
    conclude: "Conclure l'accord",
    deal: (name: string) =>
      `Deal ${/^[AEIOUYÉÈ]/i.test(name) ? "d'" : "de "}${name}`,
    openDeal: "Ouvrir le deal",
    businessManager: "le business manager",
  },
} as const;
