// The Cadrage as a journey of four steps (proto « Projet complet », module
// framing: FR_STEPS, frActors, frSummary, frEntry, frDims, frBrief,
// frPlanView). Exact words of the proto; written here, never in components.

const plural = (n: number, one: string, many: string) =>
  `${n} ${n > 1 ? many : one}`;

export const framingJourney = {
  module: "Cadrage",
  frieze: "Étapes du Cadrage",
  owner: "Responsable du projet",
  validatorRole: "Validation de la direction",
  // « Qui fait quoi » of the Cadrage.
  roleWhat: {
    owner: "Mène le cadrage, envoie le Brief et lance le plan",
    validator: "Valide le Brief de cadrage",
  },
  // « S'ouvre après : Les 6 dimensions. » (Marketing wording).
  blocked: (prereqs: string) =>
    `S'ouvre après : ${prereqs}${/[.?!]$/.test(prereqs) ? "" : "."}`,
  steps: {
    // Three points on the frieze (proto « cadrage-simple.html », Sacha
    // 04/12/2026); no line under the title (« pas de phrase sous un titre »).
    start: { title: "Démarrer", why: "" },
    brief: { title: "Brief de cadrage", why: "" },
    plan: { title: "Plan du projet", why: "" },
  },
  todo: {
    start: "Démarrer le cadrage",
    hold: "Tenir l'échange de cadrage",
    holdOn: (day: string) => `Tenir l'échange de cadrage du ${day}`,
    // The same numbers as « Avancement » (Sacha, 03/12/2026: one count
    // for the same thing).
    answer: (questions: number, verify: number) =>
      [
        questions
          ? `Répondre à ${plural(questions, "question", "questions")}`
          : "",
        verify
          ? `${questions ? "vérifier" : "Vérifier"} ${plural(verify, "information", "informations")}`
          : "",
      ]
        .filter(Boolean)
        .join(" et "),
    // Only contradictions left.
    decide: "Trancher ce qui se contredit",
    send: "Envoyer le Brief",
    resend: "Renvoyer le Brief",
    validate: "Valider le Brief",
    launch: "Lancer le plan",
    // The plan launched, a workflow left to launch from it.
    launchWorkflows: (names: string) => `Lancer depuis le plan : ${names}`,
  },
  summary: {
    exchange: (day: string) => `Échange du ${day}`,
    direct: "Commencé directement",
    confirmed: (n: number) =>
      plural(n, "information confirmée", "informations confirmées"),
    validated: (n: number) => `Version ${n} validée`,
    launched: (day: string) => `Lancé le ${day}`,
  },
  // « Ensuite » of the plan: the Stratégie's first step.
  strategyNext: { module: "Stratégie", label: "Démarrer la stratégie" },
  // Gestures, for the toast and the result banner (rule 7).
  done: {
    started: "Cadrage commencé",
    briefSent: "Brief envoyé en validation",
    briefValidated: "Brief validé",
    changesRequested: "Modification demandée",
    planSaved: "Plan enregistré",
    planLaunched: "Plan lancé",
  },
  start: {
    notKnown: "Pas encore connu",
    // One short line a card (Sacha, 03/12/2026: « énormément d'information
    // pour rien »).
    choices: {
      // Proto « cadrage-simple.html » (04/12/2026): no more questions by
      // PO, the Brief is the form.
      po: {
        title: "Commencer directement",
        body: "Le Brief s'ouvre, pré-rempli.",
      },
      call: {
        title: "Préparer un échange",
        body: "Un call ; ce qui s'y dit pré-remplit le Brief.",
      },
      // Once started with PO, the way in can still change (Sacha 01/11/2026).
      resume: {
        title: "Reprendre avec PO",
        body: "Là où vous en étiez.",
        startedOn: (day: string) => `Commencé le ${day}`,
      },
    },
    changeLegend: "Continuer ou changer de départ",
    waiting: (name: string) => `En attente de ${name} : démarrer le cadrage`,
    departure: "Départ",
    // Started directly, an exchange can still be prepared (Sacha 01/11).
    exchangeLater: "Préparer un échange",
    departureCall: (when: string) => `Échange de cadrage du ${when}`,
    departureDirect: (name: string | null, when: string) =>
      name
        ? `Commencé directement par ${name} le ${when}`
        : `Commencé directement le ${when}`,
    meetingName: "Échange de cadrage",
    // Held, the step is done: on to the Brief (no summary to send).
    toBrief: "Ouvrir le Brief de cadrage",
    summaryNext: "Le Brief de cadrage part en validation",
  },
  dimensions: {
    // The contradictions to resolve, at the head (PDS MIC 3, 04).
    // After PO's question (Ibé, 30/11/2026: « À décider » took too much
    // room at the head, « pas engageant »; its title reworded).
    decisions: { title: "Encore à trancher", act: "Ouvrir la question" },
    question: "Question de PO",
    missing: "Information manquante",
    toConfirm: "À vérifier",
    toTreat: (n: number) => `${n} à traiter`,
    toVerify: (n: number) => `${n} à vérifier`,
    toAnswer: (n: number) => `${n} à répondre`,
    // On the right of « Avancement », for the whole step.
    counter: (done: number, verify: number, answer: number) =>
      [
        `${done} ${done > 1 ? "faites" : "faite"}`,
        verify ? `${verify} à vérifier` : "",
        answer ? `${answer} à répondre` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    // A line opened in place (Sacha 09/11/2026).
    close: "Fermer",
    questions: (n: number) => plural(n, "question", "questions"),
    // Under a dimension's proposals (Sacha 29/10/2026).
    confirmAll: (n: number) => (n > 1 ? `Confirmer les ${n}` : "Confirmer"),
    confirmedAll: (n: number, dimension: string) =>
      `${plural(n, "information confirmée", "informations confirmées")} · ${dimension}`,
    open: (label: string) => `Ouvrir : ${label}`,
    complete: "Complète",
    listTitle: "Avancement",
    // PO's reading of the initial context failed at the start.
    contextUnread:
      "PO n'a pas encore lu le contexte initial : ses propositions n'apparaissent pas.",
    reread: "Relire le contexte",
    rereading: "PO lit le contexte…",
    done: "Les 6 dimensions sont complètes.",
    doneBody: "Le Brief de cadrage peut être envoyé en validation.",
    // The banner after an answer (lot 3 of Ibé's feedback): the verb of
    // the button, then the question's name.
    answered: (done: string, label: string) => `${done} · ${label}`,
    gesture: {
      confirmed: "Réponse confirmée",
      saved: "Réponse enregistrée",
      dismissed: "Question écartée",
      skipped: "Question passée",
      notApplicable: "Marquée non applicable",
      later: "Reportée, avec une tâche",
    },
    frozen: (name: string) =>
      `Le cadrage est figé pendant la relecture du Brief par ${name}.`,
    // What a line still needs, in words on its right (only an exception
    // shows: nothing once done, Sacha 09/11/2026); « Répondre » for the one
    // who answers.
    lineStates: {
      answer: "Répondre",
      toAnswer: "À répondre",
    },
    states: {
      // Plain states (Ibé, 02/11/2026): to do, to check, done.
      known: "Fait",
      confirmed: "Fait",
      to_confirm: "À vérifier",
      to_verify: "À vérifier",
      missing: "À faire",
      na: "Non applicable",
      later: "Plus tard",
      toReview: "À revoir",
    },
    confirmedBy: (name: string) => `Confirmé par ${name}`,
    na: (reason: string) => `Non applicable · « ${reason} »`,
    later: (day: string) => `À définir avant le ${day}`,
    toReview: (name: string, comment: string) =>
      `À revoir · demande de ${name} : « ${comment} »`,
    dictation:
      "La dictée reste disponible pour remplir plusieurs réponses d'un coup.",
  },
  brief: {
    versionTitle: (n: number) => `Brief de cadrage · version ${n}`,
    notYet: (n: number) =>
      `Le Brief se crée quand les 6 dimensions sont complètes : ${plural(n, "point", "points")} à traiter dans « Les 6 dimensions ».`,
    sendTo: (name: string) => `Envoyer en validation à ${name}`,
    // While it runs (lot 3 of Ibé's feedback).
    sending: "Envoi en validation…",
    question: "Le projet est-il assez clair pour que PO organise la suite ?",
    approve: "Valider le Brief",
    requestChange: "Demander une modification",
    // The direction marks the dimensions in the document it reads (Sacha
    // 29/10/2026).
    mark: "Marquer à revoir",
    marked: "À revoir",
    markHint:
      "Marquez dans le Brief les dimensions à revoir : seules celles-là se rouvrent.",
    markedList: (names: string) =>
      `À revoir : ${names}. Seules ces dimensions se rouvrent.`,
    whatChanges: "Ce qui doit changer",
    sendRequest: "Envoyer la demande",
    dimsRequired: "Marquez au moins une dimension à revoir dans le Brief.",
    commentRequired: "Dites ce qui doit changer.",
    returned: (name: string, comment: string, dims: string) =>
      `Retour de ${name} : « ${comment} » · ${dims}`,
    changedSince: (version: number, list: string) =>
      `Changé depuis la version ${version} : ${list}`,
    change: (label: string, before: string, after: string) =>
      `${label}, ${before} → ${after}`,
    previous: (n: number) =>
      n > 1 ? `Versions précédentes (${n})` : "Version précédente",
    detailed: "Demander des corrections détaillées",
    // The PDF's head (lib/framing/brief-pdf.ts).
    pdf: {
      eyebrow: "Brief de cadrage",
      version: "Version",
      draft: "Brouillon",
      state: "État",
      notSent: "Pas encore envoyée",
      sentAt: "Envoyée le",
      approvedAt: "Validée le",
      // The editorial layout (Ibé, 07/11/2026): cover, contents, summary,
      // sections, sources and validation history.
      contents: "Sommaire",
      summaryTitle: "Synthèse du projet",
      summaryIntro: "Ce qu'il faut retenir du cadrage pour agir.",
      closing: "Sources et validation",
      sourcesTitle: "Sources",
      historyTitle: "Historique de validation",
      sent: "Envoyée en validation",
      approved: "Validée",
      changes: "Modification demandée",
      noHistory: "Pas encore envoyée en validation.",
      confidential: "Document interne",
    },
    // The shared link opened when no version can be read any more.
    unavailable: "Ce Brief n'est plus partagé.",
    openRequests: (n: number) =>
      `${plural(n, "demande obligatoire reste ouverte", "demandes obligatoires restent ouvertes")} : elle${n > 1 ? "s" : ""} empêche${n > 1 ? "nt" : ""} de valider. Levez-la${n > 1 ? "s" : ""} ou demandez une modification.`,
  },
  plan: {
    // The proposal, in one card (proto « Suite du Cadrage », Sacha 29/10/2026).
    title: "Organisation du projet",
    starts: (list: string) =>
      `Lancer le plan démarre : ${list}. Chaque pilote voit son étape dans Travail.`,
    moreSettings: "Autres réglages",
    modifyStep: (name: string) => `Modifier ${name}`,
    group: "Marketing",
    columnOf: (name: string) => `Colonne de ${name}`,
    pilotOf: (name: string) => `Pilote de ${name}`,
    details: "Détail de chaque étape, ajouts et revue",
    stepsTitle: "Étapes du plan",
  },
} as const;
