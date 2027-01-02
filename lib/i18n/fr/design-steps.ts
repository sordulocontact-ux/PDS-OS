// The content of the Conception's six steps (proto « Projet complet »,
// BODY de0 / de1 / deR / de2 / deB / de3, ficheCard, fieldRow, refTile,
// refAddForm; gestures of mk-actions.js). Exact words of the proto.

const plural = (n: number, one: string, many: string) =>
  `${n} ${n > 1 ? many : one}`;

export const designSteps = {
  waiting: (name: string) => `En attente de ${name}`,
  home: {
    facts: { project: "Projet", release: "Sortie", strategy: "Stratégie" },
    strategyValue: (version: number, at: string) =>
      `Brief de sortie V${version} validé le ${at}`,
    strategyPending: "Brief de sortie pas encore validé",
    received: (n: number) => `Livrables reçus (${n})`,
    noneReceived: "Aucun livrable reçu de la Stratégie pour l'instant.",
    add: "Ajouter un livrable",
    single: "Fiche unique",
    series: (n: number) => `Fiche série · ${plural(n, "élément", "éléments")}`,
    fromStrategy: "Stratégie validée › Livrables engagés",
    addedBy: (origin: string, who: string, why: string) =>
      `${origin} par ${who} : ${why}`,
    confirmed: "Confirmé",
    toQualify: "À qualifier",
    remove: "Retirer",
    removed: "Livrable retiré",
    form: {
      name: "Livrable",
      namePlaceholder: "Ex. : Session acoustique",
      format: "Format",
      formatPlaceholder: "Ex. : 16:9, 4 min",
      origin: "Provenance",
      origins: {
        manual: "Ajout manuel",
        call: "Décision d'un call",
        strategy_decision: "Décision de Stratégie",
      },
      call: "Call",
      callPlaceholder: "Choisir le call",
      lever: "Levier",
      leverPlaceholder: "Choisir le levier",
      why: "Motif",
      whyPlaceholder: "Pourquoi l'ajouter maintenant",
      submit: "Ajouter",
      cancel: "Annuler",
      errors: {
        name: "Nommez le livrable.",
        why: "Dites pourquoi il arrive maintenant.",
        call: "Choisissez le call où il a été décidé.",
        lever: "Choisissez le levier de la Stratégie.",
      },
      added: (name: string) => `${name} ajouté, à qualifier`,
    },
    creative: {
      title: "Responsable créatif",
      label: "Qui prépare la direction artistique",
      // « Rien n'est affecté sans vous » left the screen (audit du parcours
      // Marketing, 04/12/2026: a sentence for the machine).
      suggestion: (name: string) =>
        `Suggestion : ${name}, de l'équipe créative du projet.`,
      noSuggestion: "",
      designate: "Désigner",
      // « Elle écrit aussi les fiches » (assign_design_creative).
      writesSheets: "Écrit aussi les fiches des contenus",
      writesSheetsShort: "écrit aussi les fiches",
      yes: "Oui",
      no: "Non",
      by: (name: string) => `désigné par ${name}`,
      waiting: "désigner le responsable créatif",
      done: (name: string) => `${name} désigné responsable créatif`,
    },
    start: {
      title: "Comment commencer",
      call: {
        title: "Préparer un échange créatif",
        body: "PO prépare l'objectif, les participants, les livrables et les sujets ; il propose ensuite les intentions, avec la phrase exacte.",
      },
      direct: {
        title: "Commencer directement",
        body: "PO montre ce qui est déjà connu et ne demande que ce qui manque.",
      },
      // Once started directly, the way in can still change (as the Cadrage
      // and the Stratégie, Sacha 06/11/2026).
      resume: {
        title: "Reprendre la Conception",
        body: "Les intentions où vous en êtes : rien de ce qui est déjà confirmé n'est perdu.",
        startedOn: (day: string) => `Commencée le ${day}`,
      },
      changeLegend: "Continuer ou changer de départ",
      departure: "Départ",
      chosenCall: "Préparer un échange créatif",
      chosenBy: (name: string, at: string) => `choisi par ${name} le ${at}`,
      change: "Changer",
      direct_: "Commencé directement",
      directBy: (name: string) => `Par ${name}`,
      exchangeOf: (day: string) => `Échange créatif du ${day}`,
      exchangeReady:
        "Compte rendu disponible : les intentions sont proposées dans l'étape suivante",
      meetingName: "Échange créatif",
      summaryNext: (creative: string, validator: string) =>
        `${creative} soumet la direction artistique à ${validator}.`,
      waiting: "choisir comment commencer la Conception",
      started: "Conception commencée",
      callChosen: "Préparez l'échange créatif.",
    },
  },
  intentions: {
    poCall:
      "PO a rangé les intentions dites pendant l'échange, avec la phrase exacte. Confirmez, corrigez ou écartez ; les livrables hériteront de la direction.",
    poDirect:
      "Voici ce que PDS OS sait déjà. Écrivez les intentions qui manquent, en commençant par la direction de la sortie.",
    facts: {
      exchange: "Échange créatif",
      exchangeValue: (day: string, format: string, minutes: number | null) =>
        [day, format, minutes ? `${minutes} min` : null]
          .filter(Boolean)
          .join(" · "),
      roles: "Rôle des livrables",
      audiences: "Publics",
      narrative: "Narratif",
      milestones: "Temps forts",
    },
    formats: { video: "Visio", in_person: "Sur place" },
    direction: "Direction de la sortie",
    state: {
      toConfirm: "À vérifier",
      confirmed: "Confirmé",
      toComplete: "À faire",
      inherits: "Hérite de la direction",
    },
    emptyDirection: "Rien n'a encore été dit sur la direction de la sortie.",
    emptyDeliverable:
      "Rien n'a été dit sur ce livrable : il hérite de la direction de la sortie.",
    add: "Ajouter une intention",
    // « Confirmer les n » at the foot of a section (Sacha, 10/11/2026).
    confirmGroup: {
      label: (n: number) => (n > 1 ? `Confirmer les ${n}` : "Confirmer"),
      pending: "Confirmation…",
      done: (n: number) =>
        n > 1 ? `${n} intentions confirmées` : "Intention confirmée",
    },
    question: "Question",
    intention: "Intention",
    submit: "Ajouter",
    cancel: "Annuler",
    required: "Écrivez l'intention.",
    added: "Ajouté",
    unassigned: "À rattacher",
    more: "Autres actions",
    secondary: {
      import: "Importer un brief existant",
    },
  },
  references: {
    note: "Une référence peut servir plusieurs livrables sans être importée deux fois. Pas de moodboard global imposé.",
    count: (n: number) => plural(n, "référence", "références"),
    toAttach: (n: number) => `${n} à rattacher`,
    unattached: "À rattacher",
    add: "Ajouter une référence",
    emptyDirection: "Aucune référence pour la direction de la sortie.",
    emptyDeliverable:
      "Aucune référence propre : ce livrable hérite de celles de la direction.",
    proposed: "Proposée",
    validated: "Validée",
    alsoFor: (list: string) => `Aussi pour : ${list}`,
    depositedBy: (name: string) => `Déposée par ${name}`,
    attachTo: "Rattacher à…",
    attach: "Rattacher",
    save: "Enregistrer",
    cancel: "Annuler",
    attached: "Référence rattachée.",
    detached: "Référence remise dans « À rattacher ».",
    similar: "Chercher des références semblables",
    form: {
      drop: "Glissez une image, un PDF ou une vidéo, ou choisissez-la",
      title: "Titre",
      link: "Ou un lien",
      linkPlaceholder: "https://…",
      kind: "Sorte",
      rights: "Droits d'usage",
      targets: "Rattacher à",
      noTarget: "Sans rattachement, elle va dans « À rattacher ».",
      notes: "Notes",
      submit: "Ajouter la référence",
      cancel: "Annuler",
      errors: {
        title: "Donnez un titre à la référence.",
        link: "Un lien qui commence par https://.",
        file: "Ce fichier n'a pas pu être envoyé.",
      },
      added: "Référence ajoutée.",
      addedLoose: "Référence ajoutée dans « À rattacher ».",
    },
    kinds: {
      reference: "Référence",
      moodboard: "Moodboard",
      proposal: "Proposition créative",
      work_version: "Version de travail",
    },
    rights: {
      free: "Licence libre",
      internal: "Usage interne",
      to_check: "À vérifier",
    },
  },
  direction: {
    title: "Direction de la sortie",
    fields: [
      "Concept central et message",
      "Codes communs",
      "Ton",
      "Contraintes et lignes rouges",
    ],
    toWrite: "Rien n'a été dit : à écrire",
    writeBy: (name: string) => `À écrire par ${name}`,
    writeRequired: "Écrivez ce point de la direction.",
    typedBy: (name: string) => `Saisi par ${name}`,
    changedBy: (name: string) => `Modifié par ${name}`,
    submitted: "Ce qui est soumis",
    who: (creative: string, validator: string) =>
      `Responsable : ${creative} · validation : ${validator}`,
    sectionMeta: (refs: number, missing: string[]) =>
      `${plural(refs, "référence", "références")}${
        missing.length
          ? ` · à préciser dans la fiche : ${missing.join(", ")}`
          : ""
      }`,
    submit: "Soumettre",
    sectionSubmitted: "Soumise",
    submitTo: (name: string) => `Soumettre à ${name}`,
    resubmit: "Répondre et soumettre à nouveau",
    submittedDone: "Brief créatif envoyé",
    decisionTitle: "Votre décision",
    comment: "Commentaire",
    commentHint: "Obligatoire pour demander des modifications ou refuser",
    approve: "Valider la direction",
    changes: "Demander des modifications",
    refuse: "Refuser",
    commentRequired: "Dites ce qui doit changer.",
    approvedDone: "Direction validée",
    changesDone: "Modifications demandées",
    refusedDone: "Direction refusée",
    approved: (name: string, at: string) =>
      `Direction validée par ${name} le ${at}. Les références soumises sont validées ; les livrables en héritent.`,
    returned: (name: string, refused: boolean) =>
      `${name} (${refused ? "refuser" : "demander des modifications"})`,
    waitingDecision: "valider la direction artistique",
    waitingSubmit: (validator: string) =>
      `soumettre la direction à ${validator}`,
    outdated:
      "Ce qui a été soumis a changé depuis : la décision porte sur une version qui n'est plus à jour.",
  },
  brief: {
    po: "Le code assemble le Brief créatif depuis ce qui est validé : rien n'est écrit par l'IA. Relisez, puis établissez la V1.",
    title: (n: number) => `Brief créatif — V${n}`,
    established: (n: number, name: string, at: string) =>
      `Brief créatif — V${n} établi par ${name} le ${at}. Sans budget.`,
    pdf: "Voir le PDF",
    establish: (n: number) => `Établir le Brief créatif V${n}`,
    establishedDone: (n: number) => `Brief créatif V${n} établi`,
    outdated: (n: number) =>
      `Ce qui est validé a changé depuis la V${n} : établissez la V${n + 1}.`,
    rows: {
      context: "Contexte",
      // Only for a collective whose kept identity no longer matches its
      // main artist (docs/pds-mic-plan.md, § 6 risque 2).
      identity: "Identité de l'artiste",
      goals: "Objectifs créatifs",
      audiences: "Publics et usages",
      narrative: "Narratif",
      principles: "Principes",
      tone: "Ton",
      avoid: "À éviter",
      deliverables: "Livrables",
      references: "Références validées",
      open: "Points encore ouverts",
    },
    identityToCheck: "À vérifier",
    contextValue: (project: string, day: string | null, brief: number | null) =>
      [
        project,
        day ? `sortie le ${day}` : null,
        brief ? `Brief de sortie V${brief}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    none: "Aucun",
    waiting: "établir le Brief créatif V1",
  },
  // The Brief créatif in cards, validated as a document (audit du parcours
  // Marketing, lot 5, 06/12/2026).
  creativeBrief: {
    write: "Écrire le brief créatif",
    fix: "Reprendre le brief créatif",
    doc: (n: number) => `Brief créatif · V${n}`,
    docDraft: "Brief créatif",
    toValidate: "À valider",
    validated: "Validé",
    labels: {
      story: "Intention",
      tone: "Ton",
      look: "Palette",
      musts: "Ce qu'on évite",
      refs: "Références",
    },
    placeholders: {
      story: "Ce que la sortie doit faire ressentir, en deux ou trois phrases.",
      tone: "Lumière, rythme, énergie, ce que dit la voix.",
      look: "Les couleurs, les matières, le grain.",
      musts: "Ce qu'on ne veut voir nulle part.",
    },
    addImages: "Ajouter des images",
    addLink: "Ajouter un lien",
    link: "Lien",
    refsSending: (n: number) =>
      n > 1 ? `Envoi de ${n} fichiers…` : "Envoi du fichier…",
    refsAdded: (n: number) =>
      n > 1 ? `${n} références ajoutées.` : "Référence ajoutée.",
    refRemoved: "Référence retirée.",
    removeRef: (name: string) => `Retirer : ${name}`,
    errors: {
      story: "Écrivez l'intention.",
      tone: "Décrivez le ton.",
      look: "Décrivez la palette.",
      musts: "Écrivez ce qu'on évite.",
      refs: "Ajoutez une image ou un lien.",
      undecided: (n: number) =>
        n > 1
          ? "Gardez ou écartez ces propositions."
          : "Gardez ou écartez cette proposition.",
    },
    keep: "Garder",
    discard: "Écarter",
    kept: "Gardée.",
    discarded: "Écartée.",
    send: (name: string) => `Envoyer à ${name}`,
    resend: "Renvoyer",
    approve: "Valider le brief créatif",
    changes: "Demander une modification",
    approved: "Brief créatif validé.",
    changed: "Modification demandée.",
    reason: "Ce qui doit changer",
    waitWrite: "écrire le brief créatif",
    waitFix: "reprendre le brief créatif",
    waitValidate: "valider le brief créatif",
    establish: "Établir la version (PDF)",
    established: "Version établie.",
    pdf: (n: number) => `Brief créatif V${n} en PDF`,
  },
  sheets: {
    single: "Fiche unique",
    series: (n: number) => `Fiche série · ${plural(n, "élément", "éléments")}`,
    phases: {
      draft: "Brouillon",
      submitted: "En attente de validation",
      changes: "Modifications demandées",
      refused: "Refusée",
      approved: "Validée · Prête pour Production",
      transferred: "Transférée",
    },
    responsible: "Responsable",
    designatedBy: (name: string) => `désigné par ${name}`,
    responsibleLabel: "Qui écrit la fiche",
    suggestion: (name: string) => `Suggestion : ${name}, responsable créatif.`,
    noSuggestion: "",
    designate: "Désigner",
    // A wait, not a lack: never in red (audit du parcours Marketing, B1).
    toDesignate: (name: string) =>
      `En attente de ${name} : désigner qui écrit la fiche.`,
    designated: (name: string, sheet: string) =>
      `${name} responsable de la fiche ${sheet}`,
    validation: (name: string, version: number) =>
      `Validation : ${name} · V${version}`,
    toQualify: (source: string) => `À qualifier · ${source}`,
    toFill: "À faire",
    notFilled: "Non renseigné",
    edit: "Modifier",
    save: "Enregistrer",
    cancel: "Annuler",
    saved: "Modifié.",
    changedBy: (name: string) => `Modifié par ${name}`,
    changedHere: "Modifié dans la fiche",
    datesOrder: (list: string) => `Les dates doivent se suivre : ${list}.`,
    deliveryLimit: (limit: string) => `La livraison doit précéder ${limit}.`,
    series_: "Éléments de la série",
    itemLine: (name: string, phase: string) => `${name} · ${phase}`,
    publishedOn: (day: string) => `Publié le · ${day}`,
    noPublish: "Date de publication à fixer",
    itemObjective: "Objectif",
    itemDate: "Publié le",
    submitTo: (name: string) => `Soumettre à ${name}`,
    resubmit: "Corriger et soumettre à nouveau",
    missing: (list: string) => `Il manque : ${list}`,
    missingError: (list: string) => `Il manque : ${list}.`,
    submittedDone: (title: string) => `Fiche ${title} soumise`,
    approve: "Valider la fiche",
    changes: "Demander une modification",
    refuse: "Refuser",
    comment: "Commentaire",
    commentHint: "Obligatoire pour demander une modification",
    // « Valider la fiche » sends it to the Production by itself (20261206100301).
    approvedSent: (title: string) =>
      `Fiche ${title} validée : elle part en Production.`,
    changesRequired: "Dites ce qui doit changer.",
    refuseRequired: "Dites pourquoi vous refusez.",
    approvedDone: (title: string) => `Fiche ${title} validée`,
    changesDone: "Modifications demandées",
    refusedDone: "Fiche refusée",
    returned: (name: string, refused: boolean) =>
      `${name} (${refused ? "refuser" : "demander des modifications"})`,
    transfer: "Transférer en Production",
    transferredDone: (title: string) => `${title} transféré en Production`,
    newVersion: "Modifier (nouvelle version)",
    newVersionDone: (n: number) =>
      `V${n} ouverte : elle devra être validée à nouveau.`,
    transferred: (name: string, at: string, n: number) =>
      `Transférée en Production par ${name} le ${at} · version V${n}`,
    newerNotTransferred: (n: number) =>
      `la V${n} n'est pas encore transférée : la Production sera prévenue`,
    subtitles: [
      "Oui, intégrés aux exports",
      "Oui, fichier séparé",
      "Oui, intégrés et fichier séparé",
      "Non",
    ],
    money: (amount: string, engaged: boolean) =>
      `${amount} · ${engaged ? "engagé" : "non engagé"}`,
    engaged: "Engagé",
    notEngaged: "Non engagé",
    ratiosJoin: " et ",
    platformsJoin: " · ",
    platformNames: {
      youtube: "YouTube",
      instagram: "Instagram",
      tiktok: "TikTok",
      facebook: "Facebook",
    },
    fields: {
      concept: "Concept",
      intention: "Intention et ton",
      duration: "Durée",
      ratios: "Formats",
      platforms: "Plateformes",
      subtitles: "Sous-titres",
      variants: "Déclinaisons",
      notes: "Notes et contraintes",
      file_format: "Format",
      shoot_date: "Tournage le",
      post_start: "Début de postproduction le",
      post_deadline: "Fin de postproduction le",
      delivery_date: "Livré avant le",
      budget: "Budget",
      dependencies: "Dépendances",
      production_notes: "À préciser pour la production",
    },
    // The format's usual answers, by kind of content (Sacha, 31/12/2026;
    // the list of the social contents is to confirm with Ibé).
    formatChoices: {
      other: ["Reel", "Story", "Carrousel", "Post", "Vidéo longue"],
      campaign: ["Vidéo", "Image", "Carrousel", "Story"],
      cover: ["3000 × 3000 px, JPG ou PNG"],
      clip: [],
      short: [],
    },
    // The Fiche as a form whose controls are in sight (Sacha, 31/12/2026),
    // then the document sent.
    cards: {
      write: "Écrire la fiche",
      fix: "Corriger la fiche",
      doc: (title: string, n: number) => `Fiche · ${title} · V${n}`,
      toValidate: "À valider",
      validated: "Validée",
      changes: "Modification demandée",
      draft: "Brouillon",
      add: "Ajouter",
      reason: "Ce qui doit changer",
      addLabel: "Ajouter un champ à la fiche",
      editLabel: (label: string) => `Modifier : ${label}`,
      readOnlyEmpty: "À écrire",
      send: (name: string) => `Envoyer à ${name}`,
      resend: "Renvoyer",
      missingCount: (n: number) =>
        n === 1
          ? "1 manque : il est en rouge."
          : `${n} manques : ils sont en rouge.`,
      waitWrite: "écrire la fiche",
      waitFix: "corriger la fiche",
      waitValidate: "valider la fiche",
      whoWrites: "Changer qui écrit la fiche",
      more: (title: string) => `Actions pour la fiche ${title}`,
      // The limit of the delivery, under its label.
      deliveryBefore: (day: string) => `Au plus tard : ${day}`,
      publishedOn: (day: string) => `Publication : ${day}`,
      // In the empty concept, by kind of content.
      conceptExamples: {
        other:
          "Ex. : trois extraits du studio, le refrain chanté face caméra, un par jour avant la sortie.",
        clip: "Ex. : une traversée de la ville la nuit, en un seul plan, jusqu'au lever du jour.",
        short:
          "Ex. : les dix secondes du refrain, une image du clip, la date de sortie à la fin.",
        cover:
          "Ex. : un portrait de face, lumière froide, le titre en petit dans un angle.",
        campaign:
          "Ex. : un seul visuel, décliné en affiche et en story, avec la date de sortie.",
      },
      amount: "Montant hors taxes",
      amountError: "Un montant en euros, par exemple 1 500.",
      otherFormat: { chip: "Autre", field: "Autre format" },
      remove: (label: string) => `Retirer : ${label}`,
      // The one optional field left, named on the button itself.
      addOne: {
        intention: "Ajouter l'intention et le ton",
        variants: "Ajouter des déclinaisons",
        notes: "Ajouter des notes",
        budget: "Ajouter un budget",
        dependencies: "Ajouter des dépendances",
        production_notes: "Ajouter une précision pour la production",
      } as Partial<Record<string, string>>,
      help: {
        open: "M'aider à l'écrire",
        loading: "PO rédige…",
        use: "Utiliser ce texte",
        dismiss: "Écarter",
      },
      errors: {
        concept: "Écrivez le concept.",
        intention: "Écrivez l'intention et le ton.",
        duration: "Choisissez la durée.",
        ratios: "Choisissez au moins un format.",
        platforms: "Choisissez au moins une plateforme.",
        subtitles: "Dites s'il faut des sous-titres.",
        variants: "Écrivez les déclinaisons.",
        notes: "Écrivez les notes.",
        file_format: "Choisissez le format.",
        shoot_date: "Choisissez la date.",
        post_start: "Choisissez la date.",
        post_deadline: "Choisissez la date.",
        delivery_date: "Choisissez la date de livraison.",
        budget: "Indiquez le budget.",
        dependencies: "Écrivez les dépendances.",
        production_notes: "Écrivez ce qui reste à préciser.",
      },
    },
    sources: {
      intentionsOf: (title: string) => `Intentions › ${title}`,
      direction: "Direction artistique",
      strategy: "Stratégie › Livrables engagés",
      strategyDue: "Stratégie › Livrables engagés · échéance",
      postStart: "Calculé : le lundi qui suit le tournage",
      postEnd: "Calculé : 8 jours avant la livraison",
      upstream: (day: string) =>
        `Avant l'échéance amont « Production terminée », ${day}`,
      budget: (labels: string) => `Budget › ${labels}`,
      brief: "Brief créatif",
      milestone: (title: string) => `Calendrier de lancement › ${title}`,
      typed: (name: string) => `Saisi par ${name}`,
      stores: "Format demandé par les plateformes",
    },
    limit: (day: string) => `l'échéance amont « Production terminée », ${day}`,
    durationHint: "Ex. : 3 min, 0:45",
    durationError: "Une durée comme 3 min, 0:45 ou 15 s.",
  },
};
