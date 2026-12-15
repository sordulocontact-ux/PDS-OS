import type { MovableDealStage } from "@/lib/deals/types";

/** The Business module's deals (BIZ 2 to 4): stages, gestures, errors. */
export const deals = {
  // What a generated contract says of the deal's party (dealFieldValues).
  contractFields: {
    company: "Société",
    person: "Personne physique",
  },
  // The Deals page (BIZ 4): one list, tabs and filters.
  title: "Deals",
  description:
    "Les négociations avec les artistes, les labels et les marques : qui négocie, où en est chaque deal, son rappel.",
  loadError: "Impossible de charger les deals. Rechargez la page.",
  emptyTitle: "Aucun deal pour l'instant",
  emptyBody:
    "Un deal s'ouvre pour un artiste, avec un label ou une marque ; il apparaît ici pour la personne qui le négocie, la direction et le responsable du projet.",
  filtersEmpty: "Aucun deal avec ces filtres",
  filtersEmptyBody: "Retirez un filtre pour revoir les deals.",
  // « Mes deals »: the same list for whoever only negotiates (Ibé 30/11/2026).
  myTitle: "Mes deals",
  myDescription:
    "Les deals que vous négociez : ceux où c'est à vous d'agir d'abord, puis tous les autres.",
  todoEmptyTitle: "Rien à traiter",
  todoEmptyBody: "Aucun de vos deals n'attend un geste de votre part.",
  views: {
    label: "Vues des deals",
    todo: "À traiter",
    open: "En cours",
    followUp: "À relancer",
    signed: "Signés",
    abandoned: "Abandonnés",
  },
  search: {
    label: "Rechercher un deal",
    placeholder: "Rechercher un artiste, un label, une marque, un projet",
    noResult: (query: string) => `Aucun deal ne correspond à « ${query} ».`,
  },
  filters: {
    stage: "Étape",
    stageAll: "Toutes les étapes",
    assignee: "Négocié par",
    assigneeAll: "Tout le monde",
    project: "Projet",
    projectAll: "Tous les projets",
  },
  table: {
    deal: "Deal",
    // Its own column (Sacha 09/12/2026: one fact a column), for a deal that
    // is not under its project's heading.
    project: "Projet",
    // Its own column (Sacha, 24/11/2026): Musique, Label, Partenariat.
    kind: "Type",
    stage: "Étape",
    // The nearest date of a deal (04/12/2026): its reminder (« Rappel »,
    // Ibé 30/11/2026), its follow-up, or the date its negotiator answers by.
    next: "Échéance",
    assignee: "Négocié par",
    unassigned: "À affecter",
    contract: "Contrat",
    // Its own column (Sacha 25/11/2026: one fact a column).
    contractState: "État du contrat",
    followUpDue: (day: string) => `Relance due · ${day}`,
    followUpOn: (day: string) => `Relancer le ${day}`,
    on: (action: string, day: string) => `${action} · ${day}`,
    // The date the negotiator answers by (deals.due_on, PDS MIC).
    // Short: the column is narrow (« Accord attendu le … » was cut).
    dueOn: (day: string) => `Accord avant le ${day}`,
    dueOverdue: (day: string) => `En retard · ${day}`,
  },
  kinds: {
    music: "Musique",
    label: "Label",
    brand_partnership: "Partenariat de marque",
  },
  stages: {
    to_contact: "À contacter",
    // « Contacté » (PDS MIC, Ibé 02/12/2026): the negotiator organizes
    // himself, the call planned is his business.
    call_planned: "Contacté",
    negotiation: "Négociation",
    agreement: "Accord de principe",
    contracting: "Contractualisation",
    signed: "Signé",
    abandoned: "Abandonné",
  },
  // A deal's name: « Nadia · Titre 2 », else its project or artist alone.
  name: {
    title: (position: number) => `Titre ${position}`,
    join: (a: string, b: string) => `${a} · ${b}`,
    fallback: "Deal sans nom",
    // Under the title of a deal's page: « « BENDO » · PDS MIC 5 ».
    quoted: (title: string) => `« ${title} »`,
  },
  // A deal's action in Travail and the home (BIZ 4).
  work: {
    decide: "Valider l'accord de principe",
    // The deal named in the title: two accords side by side on the home
    // differed by their tag only (UX test of 12/11/2026).
    decideOf: (name: string) => `Valider l'accord de principe de ${name}`,
    followUp: "Relancer",
    // The deal memo's steps (proto STEPS).
    memo: {
      recap: (name: string) => `Rédiger le deal memo de ${name}`,
      recapAgain: (name: string) =>
        `Rédiger la nouvelle version du deal memo de ${name}`,
      validate: (name: string) => `Valider le deal memo de ${name}`,
      sendTo: (contact: string) => `Envoyer le deal memo à ${contact}`,
      send: (name: string) => `Envoyer le deal memo de ${name}`,
      replyFrom: (contact: string) => `Vérifier la réponse de ${contact}`,
      reply: (name: string) => `Vérifier la réponse au deal memo de ${name}`,
      contract: (name: string) => `Préparer le contrat de ${name}`,
    },
    todo: {
      to_contact: "Prendre contact",
      call_planned: "Préparer le call",
      negotiation: "Négocier les termes",
      agreement: "Attendre la décision de la direction",
      contracting: "Faire avancer le contrat",
    } as Record<string, string>,
    place: (stage: string) => `Deal › ${stage}`,
    why: {
      deal: "Un deal qui vous est confié : son rappel, sa relance ou son étape à faire avancer.",
      decide:
        "Le business manager propose un accord de principe : validez-le, ou renvoyez-le en négociation avec un motif.",
    },
  },
  agreement: {
    pending: "Accord de principe à valider",
    validated: "Accord de principe validé",
  },
  // The terms of lib/deals/terms.ts (BIZ 3): one label per key.
  terms: {
    // What is discussed, not yet agreed: the memo says what is (Sacha
    // 23/11/2026, « à quoi servent les termes s'ils sont déjà négociés »).
    title: "Négociation",
    // A term still to define, its empty slot (FactSlot).
    define: "Définir",
    labels: {
      songwriting_split: "Splits auteur-compositeur",
      master_split: "Part du master",
      royalties: "Royalties",
      advance: "Avance ou cachet",
      credits: "Crédits",
      territories: "Territoires",
      duration: "Durée",
      exclusivity: "Exclusivité",
      promo: "Promo",
      // Label (ticket PDSBIZ, « Dossier Label / partenariat »).
      deal_nature: "Nature de l'accord",
      scope: "Périmètre",
      minimum_guarantee: "Minimum garanti",
      options: "Options",
      commitments: "Engagements",
      conditions: "Conditions et résiliation",
      // Brand (ticket PDSBIZ, « Dossier Influence »).
      campaign: "Campagne",
      deliverables: "Livrables",
      schedule: "Calendrier et validation",
      fee: "Fee",
      usage_rights: "Droits d'usage",
      paid_media: "Paid media et whitelisting",
      obligations: "Annulation et reporting",
    } as Record<string, string>,
    states: {
      // Who proposed it does not matter on screen (Sacha 02/12/2026: « c'est
      // une proposition, si ça change ça change »): one word for both; the
      // base keeps which side spoke.
      pds_proposal: "Proposition",
      counter_proposal: "Proposition",
      confirmed: "Confirmé",
      to_define: "À définir",
    },
    money: {
      advance: (amount: string) => `Avance de ${amount}`,
      fee: (amount: string) => `Cachet de ${amount}`,
    },
    moneyModes: { advance: "Avance", fee: "Cachet" },
    yes: "Oui",
    no: "Non",
    edit: "Modifier",
    editTitle: (label: string) => `Modifier : ${label}`,
    fields: {
      state: "État",
      value: "Valeur",
      text: "Ce qui est négocié",
      percent: "Part (%)",
      amount: "Montant HT (€)",
      mode: "Nature",
      detail: "Précision",
      role: "Rôle",
      share: "Part (%)",
      addRole: "Ajouter un rôle",
      removeRole: "Retirer",
    },
    save: "Enregistrer le terme",
  },
  // « Nouveau deal » (BIZ 4): the direction and the project managers.
  create: {
    button: "Nouveau deal",
    // The « + » of the shell: the form's options are read when it opens.
    loading: "Chargement du formulaire…",
    loadError: "Impossible de charger le formulaire. Réessayez.",
    noRight:
      "Vous n'ouvrez pas de deal : la direction ou le chef de projet le fait.",
    title: "Nouveau deal",
    description:
      "Pour un artiste, avec un label ou une marque : choisissez parmi ce qui existe, puis qui le négocie.",
    // The business manager's own deal (Ibé 12/11/2026).
    ownDescription:
      "Un deal que vous négociez, pour un artiste ou avec un label ou une marque. Un deal de projet ou de PDS MIC vous est confié par la direction ou le chef de projet.",
    kind: "Type de deal",
    // Who a label or brand deal is negotiated with (Ibé 18/11/2026).
    counterpart: { label: "Label", brand_partnership: "Marque" },
    for: "Pour",
    // Short, side by side as segments (Sacha 30/11/2026: two long choices
    // stacked in their frame).
    forParticipation: "Artiste d'un collectif",
    forOther: "Projet ou artiste",
    participation: "Participation",
    participationPlaceholder: "Choisir un artiste d'un titre",
    participationSearch: "Rechercher un artiste, un titre",
    participationEmpty: "Aucune participation ne correspond.",
    // A collective's deal goes through its guest's participation
    // (20261112130101): the guest is invited on a title first.
    participationHint:
      "Absent de la liste : invitez-le d'abord sur un titre du projet.",
    project: "Projet",
    projectPlaceholder: "Choisir un projet",
    projectSearch: "Rechercher un projet",
    projectEmpty: "Aucun projet ne correspond.",
    artist: "Artiste",
    artistPlaceholder: "Choisir un artiste",
    artistSearch: "Rechercher un artiste",
    artistEmpty: "Aucun artiste ne correspond.",
    // The search of a participation, a project or an artist (SinglePicker).
    noResult: (query: string) => `Aucun résultat pour « ${query} ».`,
    allSelected: "Tout est déjà choisi.",
    remove: (label: string) => `Retirer ${label}`,
    assignee: "Négocié par",
    assigneeHint:
      "Un membre qui négocie ; laissez vide pour l'affecter plus tard.",
    // Nobody chosen yet: the deal is given later.
    assigneePlaceholder: "Plus tard",
    nextAction: "Rappel",
    nextActionOn: "Me le rappeler le",
    submit: "Créer le deal",
    required: {
      participation: "Choisissez la participation.",
      project: "Choisissez le projet.",
      subject: "Choisissez un projet ou un artiste.",
      artist: "Choisissez l'artiste.",
      counterpart: {
        label: "Choisissez le label.",
        brand_partnership: "Choisissez la marque.",
      },
    },
    missingCount: (count: number) =>
      count === 1 ? "1 champ manque." : `${count} champs manquent.`,
  },
  // A deal's page (BIZ 4).
  page: {
    back: "Deals",
    frieze: "Étapes du deal",
    stageReached: "atteinte",
    now: "Maintenant",
    toValidate: "À valider",
    advance: {
      call_planned: "Marquer comme contacté",
      negotiation: "Démarrer la négociation",
      agreement: "Proposer l'accord de principe",
      contracting: "Passer à la contractualisation",
      signed: "Marquer comme signé",
    } as Record<string, string>,
    // « Maintenant » of a music deal to contact, for its negotiator (his
    // own: « Prendre contact ») or the direction (PDS MIC, Ibé 02/12/2026:
    // the business manager plans his calls himself).
    planCall: {
      title: (who: string | null) =>
        who ? `Caler le call avec ${who}` : "Caler le call de négociation",
      mine: "Prendre contact",
    },
    // Where a deal stands for who does not write it (Sacha 24/11/2026).
    waitFor: (who: string, todo: string) =>
      `En attente ${/^[aeiouyhàâéèêëîïôöûü]/i.test(who) ? "d'" : "de "}${who} : ${todo.charAt(0).toLowerCase()}${todo.slice(1)}`,
    waitUnassigned: "En attente : personne ne négocie encore ce deal.",
    waitTodos: { sendBack: "renvoyer l'accord validé" },
    // Who acts and on what, as every « En attente de … » (proto, waitingFor).
    waitDirection: "En attente de la direction : valider l'accord de principe.",
    // The terms the direction validates, recalled above its button (UX test
    // of 12/11/2026: never validate what one has not read).
    recap: "Termes confirmés",
    recapNone: "Aucun terme confirmé pour l'instant.",
    recapOthers: (count: number) =>
      count === 1
        ? "1 autre terme n'est pas confirmé."
        : `${count} autres termes ne sont pas confirmés.`,
    // A stopped deal (UX test of 12/11/2026, PDS MIC 04/12/2026): how it
    // ended, its reason if any, final, and what to do.
    abandonedTitle: {
      refused: "Deal refusé",
      no_answer: "Deal sans réponse",
      withdrawn: "Retiré du projet",
      other: "Deal abandonné",
    },
    abandonedBody:
      "Un deal arrêté ne se rouvre pas : pour reprendre, la direction ouvre un nouveau deal.",
    reopen: "Ouvrir un nouveau deal",
    decideWhy: (who: string) =>
      `${who} propose un accord de principe sur ces termes : validez-le, ou renvoyez-le en négociation avec un motif.`,
    someone: "Le business manager",
    approve: "Valider l'accord de principe",
    refuse: "Renvoyer en négociation",
    refuseReason: "Ce qui reste à négocier",
    // « ⋯ » beside the deal's title (DealStageMenu).
    menu: (name: string) => `Actions pour « ${name} »`,
    otherStage: "Changer d'étape",
    otherStageTitle: "Changer d'étape",
    otherStageDescription:
      "Revenir à une étape, ou en passer une. L'accord de principe attend un terme confirmé, la contractualisation un accord validé, « Signé » un contrat signé.",
    stage: "Étape",
    note: "Pourquoi",
    stageSubmit: "Changer d'étape",
    abandon: "Abandonner",
    abandonTitle: "Abandonner ce deal",
    abandonDescription:
      "Le deal reste consultable ; il ne change plus ensuite.",
    abandonSubmit: "Abandonner le deal",
    sections: {
      next: "Rappel",
      info: "Informations",
      // The view « À contacter »: what PDS OS knows that serves the
      // negotiation (Sacha 01/12/2026, proto deals-parcours prepSec).
      prep: "Pour la négociation",
    },
    // A stage still to come, its view readable: what unlocks it, in one
    // line (VISION-UX § 4, locked steps).
    unlocks: {
      call_planned: "Se débloque quand le call est calé.",
      negotiation: "Se débloque quand un call du deal a eu lieu.",
      agreement: "Se débloque quand la direction valide le deal memo.",
      contracting: "Se débloque quand l'accord est confirmé.",
      signed: "Se débloque quand le contrat est signé.",
    } as Partial<Record<MovableDealStage, string>>,
    next: {
      // A note to oneself, not PO's advice (Ibé 30/11/2026).
      action: "Rappel",
      // One date (UX test of 24/11/2026): « Pour le » and « Relancer le »
      // read as the same, half the reminders never rang.
      remindOn: "Me le rappeler le",
      remindHint: "PDS OS vous prévient ce jour-là.",
      remindedOn: (day: string) => `Rappel le ${day}`,
      call: "Prochain call",
      none: "Aucune",
      // The next action in one sentence (Sacha 20/11/2026: too many tables).
      noneAction: "Aucun rappel.",
      add: "Ajouter un rappel",
      edit: "Modifier",
      editTitle: "Rappel",
      editDescription:
        "Ce que vous voulez faire ensuite, et quand PDS OS vous le rappelle.",
      submit: "Enregistrer",
    },
    info: {
      kind: "Type",
      project: "Projet",
      title: "Titre",
      artist: "Artiste",
      counterpart: { label: "Label", brand_partnership: "Marque" } as Record<
        string,
        string
      >,
      participation: "Participation",
      assignee: "Négocié par",
      unassigned: "À affecter",
      change: "Changer",
      assignTitle: "Confier ce deal",
      assignDescription:
        "À un membre qui négocie : il le verra dans ses deals.",
      assignSubmit: "Confier le deal",
    },
    participationStatuses: {
      proposed: "À contacter",
      invited: "Contacté",
      confirmed: "D'accord",
      declined: "A refusé",
      withdrawn: "Retiré",
    } as Record<string, string>,
  },
  // « Modifier les deals » of a PDS MIC (12/12/2026): each artist added has
  // his deal at once; the ticked ones change negotiator, date and note
  // (the form's fields keep pdsMic.transmit's words).
  editDeals: {
    action: "Modifier les deals",
    actionShort: "Modifier",
    title: "Modifier les deals",
    submit: "Enregistrer",
    done: (count: number, name: string) =>
      `${count} ${count === 1 ? "deal confié" : "deals confiés"} à ${name}`,
    // Only the date or the note changed.
    saved: (count: number) =>
      `${count} ${count === 1 ? "deal modifié" : "deals modifiés"}`,
    nothing: "Rien n'a changé.",
  },
  // « Relancer » a deal's negotiator from the titles of a collective (Ibé
  // 02/12/2026, 12/12/2026): his negotiation is late.
  nudge: {
    action: (name: string) => `Relancer ${name}`,
    done: (name: string) => `${name} est relancé`,
    tooSoon: "Déjà relancé il y a moins de 24 h : réessayez demain.",
    concluded: "Ce deal est conclu ou arrêté : plus rien à relancer.",
    noNegotiator:
      "Ce deal n'est confié à personne : confiez-le d'abord à un négociateur.",
  },
  // The accord of a guest in the Juridique of a collective while his deal
  // is not concluded (12/12/2026): « En attente de Glen : en négociation ».
  legalAccord: {
    // By the deal's stage, after the negotiator's name.
    stage: {
      to_contact: "À contacter",
      call_planned: "En négociation",
      negotiation: "En négociation",
      agreement: "Accord proposé, à valider par la direction",
    } as Record<string, string>,
    // A deal without negotiator (no business manager, or several): the
    // project's owner, else the direction, gives it.
    assign: "Confier le deal à un négociateur",
    direction: "la direction",
    // A deal stopped while the artist is still on the title: the contract
    // stays closed until the artist leaves the title or a new deal opens.
    stopped: (outcome: string) =>
      `Ouvrir un nouveau deal ou retirer l'artiste du titre (deal arrêté : ${outcome})`,
  },
  // PO's reading of the deals (BIZ 4, lib/assistant/read/deals.ts).
  po: {
    count: (n: number) =>
      n === 0
        ? "Aucun deal visible pour vous."
        : n === 1
          ? "1 deal visible pour vous."
          : `${n} deals visibles pour vous.`,
    line: (name: string, stage: string, who: string) =>
      `${name} : ${stage}, négocié par ${who}.`,
    unassigned: "personne pour l'instant",
    next: (action: string, day: string | null) =>
      day ? `Rappel : ${action} (${day}).` : `Rappel : ${action}.`,
    followUp: (day: string) => `Relance prévue le ${day}.`,
    abandoned: (reason: string) => `Abandonné : « ${reason} ».`,
    // The date its negotiator answers by (PDS MIC, 04/12/2026), and how a
    // stopped deal ended.
    due: (day: string, late: boolean) =>
      late ? `Date limite dépassée : ${day}.` : `Date limite : ${day}.`,
    outcome: (outcome: string) => `Issue : ${outcome}.`,
    memo: (n: number, validated: boolean) =>
      `Dernier deal memo : n°${n}, ${validated ? "validé" : "brouillon"}.`,
    calls: (calls: number, proposals: number) =>
      `${calls} call${calls > 1 ? "s" : ""}` +
      (proposals > 0
        ? `, ${proposals} proposition${proposals > 1 ? "s" : ""} de PO à vérifier sur la page du deal.`
        : "."),
    term: (label: string, value: string, state: string) =>
      `${label} : ${value} (${state}).`,
  },
  done: {
    created: "Deal créé",
    assigned: "Deal affecté",
    unassigned: "Deal repris",
    stage: (stage: string) => `Deal passé à l'étape « ${stage} »`,
    agreementValidated: "Accord de principe validé",
    agreementRefused: "Accord de principe renvoyé en négociation",
    abandoned: "Deal abandonné",
    nextAction: "Rappel enregistré",
    term: "Terme enregistré",
  },
  errors: {
    templateNotValidated: "Choisissez un modèle validé.",
    contractFieldsMissing: "Remplissez chaque valeur du contrat.",
    dealContractGenerated: "Le contrat de ce deal est déjà généré.",
    participationContract:
      "Le contrat d'un deal de participation est celui de la participation.",
    generic: "L'enregistrement a échoué. Réessayez.",
    invalid: "Vérifiez les champs du formulaire.",
    forbidden: "Vous n'avez pas le droit de faire ce geste sur ce deal.",
    notFound: "Ce deal est introuvable.",
    closed: "Ce deal est clos : signé ou abandonné, il ne change plus.",
    counterpartRequired: "Choisissez le label ou la marque du deal.",
    counterpartNotFound:
      "Ce label ou cette marque est introuvable dans le Réseau.",
    participationMusicOnly:
      "Une participation à un projet collectif se négocie en deal musical.",
    subjectRequired: "Choisissez un artiste, un projet ou une participation.",
    participationNotFound: "Cette participation est introuvable.",
    participationOtherProject:
      "Cette participation appartient à un autre projet.",
    participationOtherArtist:
      "Cette participation est celle d'un autre artiste.",
    useParticipation:
      "Cet artiste participe au projet : ouvrez le deal sur sa participation.",
    assigneeNotSelf:
      "Un deal que vous ouvrez vous est confié : la direction le confie ensuite à quelqu'un d'autre si besoin.",
    collectiveNeedsParticipation:
      "Un projet collectif se négocie par la participation de l'artiste : invitez-le d'abord sur un titre, depuis le projet.",
    participationNotInPlay:
      "Cette participation n'est plus en jeu (refusée, retirée ou titre abandonné).",
    projectNotFound: "Ce projet est introuvable.",
    artistNotFound: "Cet artiste est introuvable.",
    exists: "Un deal est déjà ouvert pour cette participation.",
    assigneeCannotNegotiate:
      "Un deal se confie à un membre qui négocie (business manager, business).",
    assigneeUnchanged: "Ce deal est déjà confié à cette personne.",
    stageUnchanged: "Le deal est déjà à cette étape.",
    agreementNotValidated:
      "La contractualisation attend un accord de principe validé par la direction.",
    notContracting: "Un deal est signé après la contractualisation.",
    negotiationNeedsCall:
      "La négociation commence après un call : attendez que le call prévu ait eu lieu.",
    agreementNeedsTerms:
      "Confirmez au moins un terme avant de proposer l'accord de principe.",
    contractNotSigned:
      "Le deal passe à « Signé » quand son contrat est signé : faites signer le contrat d'abord.",
    noAgreementPending: "Aucun accord de principe n'attend de décision.",
    reasonRequired: "Dites pourquoi.",
    nextActionUnchanged: "Rien n'a changé.",
    termUnchanged: "Ce terme n'a pas changé.",
    termValueRequired: "Donnez une valeur, ou choisissez « À définir ».",
    termUnknown: "Ce terme n'existe pas pour ce type de deal.",
    textTooLong: "Le texte est trop long.",
  },
} as const;
