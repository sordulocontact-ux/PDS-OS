import { de } from "@/lib/utils/french";
// The terms of a deal, named parties and terms added by hand (Ibé, réunion
// du 30/11/2026; proto « Parcours d'un deal » v5, fiches `term` and `add`).

const pointWord = (points: string) =>
  Number(points.replace(",", ".")) < 2 ? "point" : "points";

export const dealTerms = {
  // A written term emptied (« À définir » again), in its form: no state is
  // chosen since 15/12/2026, a term is written or empty.
  clear: "Effacer le terme",
  cleared: "Terme effacé",
  parties: {
    pds: "PDS Records",
    pdsRole: "Label",
    artistRole: "Artiste",
    artistFallback: "L'artiste",
    // A line of a split written before 02/12/2026: no party named.
    unknown: "Partie non nommée",
  },
  split: {
    label: "Répartition",
    // `total` is already said with its « % » (formatShare).
    total: { ok: "100 %", todo: (total: string) => total },
    totalIs: (total: string) => `Total : ${total}. Il faut 100 %.`,
    share: (who: string) => `Part ${de(who)}`,
    remove: (who: string) => `Retirer ${who}`,
    addParty: "Ajouter une partie",
    addPartyTitle: "Ajouter une partie",
    addPartySubmit: "Ajouter",
    party: "Partie",
    partyRequired: "Choisissez une partie.",
    partyAlready: "Cette partie est déjà dans la répartition.",
    // A line with no party yet (a split written before 02/12/2026).
    choose: "Choisir la partie",
  },
  errors: {
    few: (min: number) =>
      min > 1
        ? `Nommez au moins ${min} parties.`
        : "Nommez au moins une partie.",
    party: "Choisissez la partie de chaque ligne.",
    share: "Donnez la part de chaque partie.",
    twice: "Chaque partie n'apparaît qu'une fois.",
    missing: (share: string) =>
      `La répartition doit faire 100 % : il manque ${share}.`,
    over: (share: string) =>
      `La répartition doit faire 100 % : ${share} de trop.`,
    label: "Nommez le terme.",
    value: "Dites ce qui est convenu.",
    // The form of the deal's terms, after a refused sending.
    incomplete: "Complétez ce terme, ou videz-le.",
    undecided: "Confirmez ou écartez ce qui a été dit.",
    toAnswer: (n: number) =>
      n > 1
        ? `${n} termes à régler : ils sont en rouge.`
        : "1 terme à régler : il est en rouge.",
    none: "Réglez au moins un terme.",
    missingCount: (n: number) =>
      n > 1 ? `${n} champs à compléter.` : "Un champ à compléter.",
  },
  // « Droits d'auteur et édition de l'artiste » (spec PDS of 15/12/2026,
  // § 4): the artist's position only, PHONO points out of 100.
  rights: {
    role: "Rôle prévisionnel",
    roles: {
      author: "Auteur",
      composer: "Compositeur",
      author_composer: "Auteur-compositeur",
      arranger: "Arrangeur",
      adapter: "Adaptateur",
      to_confirm: "À confirmer",
    },
    creator: "Part de l'artiste (sur 100)",
    // In the form, where the unit is in the field.
    share: "Part de l'artiste",
    choose: "À choisir",
    editorialShare: "Part éditoriale",
    publisher: "Éditeur de l'artiste",
    publishers: {
      none: "Aucun",
      pds: "PDS",
      other: "Autre éditeur",
      to_confirm: "À confirmer",
    },
    contact: "Éditeur",
    editorial: "Part éditoriale (sur 100)",
    status: "Statut",
    statuses: {
      provisional: "Prévisionnel",
      to_confirm: "À confirmer",
      validated: "Validé",
    },
    rest: "Reste à attribuer",
    unassigned: "Non attribué",
    // « Reste à attribuer » over 100, while typing.
    excess: (points: string) => `${points} de trop`,
    // « 25 points », « 1,5 point » (singular below 2).
    points: (points: string) => `${points} ${pointWord(points)}`,
    suffix: "/ 100",
    // The value in words (a contract, the memo, PO).
    creatorLine: (role: string, points: string) => `${role}, ${points} sur 100`,
    publisherLine: (name: string, points: string | null) =>
      points ? `Éditeur : ${name}, ${points}` : `Éditeur : ${name}`,
    restLine: (points: string) => `Non attribué : ${points}`,
    statusLine: (status: string) => `Statut : ${status}`,
    errors: {
      role: "Choisissez le rôle de l'artiste.",
      creator: "Donnez la part de l'artiste.",
      points: "Un nombre de 0 à 100, deux décimales au plus.",
      publisher: "Choisissez l'éditeur de l'artiste.",
      contact: "Choisissez l'éditeur dans le Réseau.",
      status: "Choisissez le statut.",
      over: (points: string) =>
        `Le total dépasse 100 : ${points} ${pointWord(points)} de trop.`,
    },
  },
  custom: {
    add: "Ajouter un terme",
    title: "Ajouter un terme",
    submit: "Ajouter",
    save: "Enregistrer le terme",
    label: "Terme",
    placeholder: "Compte YouTube",
    value: "Ce qui est convenu",
    done: "Terme ajouté",
    saved: "Terme enregistré",
    remove: "Retirer le terme",
    removeTitle: (label: string) => `Retirer « ${label} » ?`,
    removeBody:
      "Il ne sera plus dans la négociation ni dans le prochain deal memo.",
    removeConfirm: "Retirer",
    removing: "Retrait…",
    removed: "Terme retiré",
  },
  // A term PO read in a call (proto `termCard`): to check by a person.
  proposal: {
    said: "Dit au call :",
    // What was agreed before this call said something else.
    before: (value: string) => `Avant : ${value}`,
    confirm: "Confirmer",
    edit: "Modifier",
    dismiss: "Écarter",
    confirmed: (label: string) => `Terme confirmé : ${label}`,
    dismissed: "Proposition écartée",
    // « Call du Jeu. 10/12/2026 », opening its transcript.
    call: (day: string) => `Call du ${day}`,
    openPassage: (call: string) =>
      `Voir le passage dans le ${call.charAt(0).toLowerCase()}${call.slice(1)}`,
  },
} as const;
