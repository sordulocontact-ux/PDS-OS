// The titles of a collective project (docs/pds-mic-plan.md, lot 2): the
// board (lot 6, « Titres » by artist since 25/11/2026), its gestures, their
// history.
import { de } from "@/lib/utils/french";

export const projectTitles = {
  guest: {
    add: "Ajouter un invité",
    search: "Rechercher un artiste",
    empty: "Aucun artiste à inviter",
    done: "Invité ajouté",
    failedReason: "Invité non ajouté",
    abandonTitle: "Abandonner aussi le titre",
    abandonedReason: "Plus aucun artiste invité",
  },
  empty: "Aucun titre pour l'instant.",
  // « Titres » of a launched collective, one line a title with its next
  // gesture (TitleLines, Ibé « PDS MIC 3 », subject 01).
  lines: {
    title: "Titres",
    columns: {
      title: "Titre",
      duration: "Durée",
      artists: "Artistes",
      audio: "Audio",
      credits: "Crédits",
    },
    // The real titles first, then these apart; the abandoned ones last.
    toName: "À nommer",
    audio: {
      none: "Sans fichier",
      demo: "Maquette",
      mix: "Mix",
      to_check: "Master à contrôler",
      final: "Master final",
    },
    credits: {
      complete: "Complet",
      to_complete: "Crédits à compléter",
      no_composer: "Compositeurs manquants",
    },
    // A guest not confirmed yet, after their name.
    proposed: "à confirmer",
  },
  // A title without a working title nor a master (Ibé 18/11 : « pourquoi il
  // y a titre sans nom ? ») is called by its guests: « Titre de Jay (à
  // nommer) », « Titre d'Iris Moon & Jay (à nommer) » ; with no guest left,
  // by its number: « Titre 3 (à nommer) ».
  unnamed: (position: number) => `Titre ${position} (à nommer)`,
  unnamedOf: (artists: string) => `Titre ${de(artists)} (à nommer)`,
  // The number, kept as a secondary mark next to a label (« n° 2 »).
  number: (position: number) => `n° ${position}`,
  statuses: {
    planned: "Prévu",
    active: "En cours",
    abandoned: "Abandonné",
  },
  // Under the label: where the title stands in the Catalogue.
  catalog: (title: string) => `Catalogue : ${title}`,
  // « Catalogue : Néons · Maquette · En développement » (demos.badge).
  catalogDemo: (title: string, demoBadge: string) =>
    `Catalogue : ${title} · ${demoBadge}`,
  inCatalog: "Au Catalogue",
  notInCatalog: "Pas encore au Catalogue",
  // Lot 7: its title in the Catalogue under a provisional name.
  catalogProvisional: (name: string) =>
    `Au Catalogue sous un nom provisoire : ${name}`,
  // « Le 11/11 · « Pas retenu » »: the date first, a long reason is cut
  // after two lines; the status already says « Abandonné ».
  abandonedOn: (day: string, reason: string) => `Le ${day} · « ${reason} »`,
  menu: (label: string) => `Actions pour « ${label} »`,
  add: {
    button: "Ajouter un titre",
    title: "Ajouter un titre",
    description:
      "Le nom peut attendre : le titre s'affiche « à nommer » jusque-là.",
    name: "Titre de travail",
    master: "Titre du Catalogue",
    noMaster: "Pas encore au Catalogue",
    masterSearch: "Chercher un titre",
    masterEmpty: "Aucun titre trouvé.",
    masterHint:
      "Choisissez-le seulement s'il existe déjà au Catalogue : il sera rattaché au projet.",
    submit: "Ajouter le titre",
    done: "Titre ajouté.",
  },
  // Lot 10: the titles a marketing action targets (deliverable_titles).
  scope: {
    label: "Titres visés",
    kinds: {
      project: "Tout le projet",
      all_titles: "Tous les titres",
      titles: "Certains titres",
      none: "Aucun titre",
    },
    abandoned: (label: string) => `${label} (abandonné)`,
    edit: "Modifier",
    editLabel: (action: string) =>
      `Modifier les titres visés par « ${action} »`,
    button: "Titres",
    title: (action: string) => `Titres visés par « ${action} »`,
    choice: "Périmètre",
    pick: "Titres",
    // What the chips chose, in words (a chip alone does not say it).
    picked: (labels: string[]) =>
      labels.length === 0
        ? "Aucun titre choisi."
        : `${labels.length} titre${labels.length > 1 ? "s" : ""} : ${labels.join(", ")}.`,
    noTitle:
      "Le projet n'a pas encore de titre : « Tous les titres » vaudra pour ceux qui viendront.",
    submit: "Enregistrer",
    done: "Titres visés enregistrés.",
    // The filter of a list by title.
    filter: "Titre",
    // Not « Tous les titres », which is a scope.
    filterAll: "Tous titres confondus",
    errors: {
      failed: "Les titres visés n'ont pas pu être enregistrés. Réessayez.",
      titlesRequired: "Choisissez au moins un titre.",
      abandoned: "Ce titre est abandonné : il n'est plus proposé.",
      titleNotFound: "Ce titre n'existe plus dans le projet.",
    },
  },
  // Lot 7 (voie A): a title not in the Catalogue yet.
  catalogStart: {
    action: "Déposer un audio",
    done: "Titre créé au Catalogue sous un nom provisoire : déposez l'audio.",
  },
  catalogAttach: {
    action: "Rattacher un titre du Catalogue",
    title: (label: string) => `Rattacher un titre du Catalogue à « ${label} »`,
    placeholder: "Choisir un titre",
    submit: "Rattacher le titre",
    done: "Titre du Catalogue rattaché.",
  },
  // Naming a title where its name is read (Sacha, 27/11/2026): « Nommer »
  // in the list, « Maintenant » on its page, its title edited in place.
  naming: {
    todo: "Nommer le titre",
    field: "Nom du titre",
    submit: "Nommer",
    save: "Enregistrer",
    cancel: "Annuler",
    edit: "Modifier le nom",
    required: "Donnez un nom au titre.",
    named: "Titre nommé.",
    renamed: "Titre renommé.",
  },
  rename: {
    action: "Renommer",
    title: "Renommer le titre",
    // Lot 7: its title in the Catalogue is provisional and takes the name.
    descriptionProvisional:
      "Son titre au Catalogue porte encore un nom provisoire : il prendra ce nom, et ne sera plus provisoire.",
    submit: "Renommer",
    done: "Titre renommé.",
  },
  abandon: {
    action: "Abandonner",
    title: (label: string) => `Abandonner « ${label} »`,
    // Only when its master is a maquette: said in the modal, the one
    // consequence outside the project.
    demoNote: "Sa maquette passe en « abandonnée » au Catalogue.",
    reason: "Motif de l'abandon",
    submit: "Abandonner le titre",
    done: "Titre abandonné.",
  },
  // Done at once from the « ⋯ » (nothing to ask): no dialog.
  reactivate: {
    action: "Réactiver",
    done: "Titre réactivé.",
  },
  // The title's page in the Catalogue, from its « ⋯ ».
  openCatalog: "Voir au Catalogue",

  // « Titres et artistes » (lot 6): each title's cell, beside it one row
  // per participation; where each stands, computed (lib/projects/
  // title-board-rules.ts).
  board: {
    // The « ⋯ » at the head of « Titres » (TitlesActions).
    more: "Plus d'actions sur les titres",
    // An artist's alerts, in a tooltip beside its name.
    alerts: "Alertes",
    label: "Titres du projet, par artiste",
    // The other columns: recap.columns (lot L2b).
    columns: {
      title: "Titre",
      actions: "Actions",
    },
    // The abandoned titles, after the others.
    abandonedGroup: "Abandonnés",
    // An artist's side sheet (TitleArtistSheet, 27/11/2026): everything the
    // row says, and what is changed, block by block.
    sheet: {
      // « Featuring · Néons ».
      identity: (role: string, title: string) => `${role} · ${title}`,
      blocks: {
        title: "Titre",
        status: "Statut",
        contact: "Contact",
        accord: "Accord",
        legal: "Juridique",
        notes: "Notes",
      },
      // The lines of a block.
      lines: {
        name: "Nom",
        role: "Rôle",
        phone: "Téléphone",
        stage: "Étape",
        rate: "Taux",
        nextCall: "Prochain call",
        negotiator: "Négociateur",
        fiche: "Fiche",
        contract: "Contrat",
        sound: "Son",
        declaration: "Déclaration",
        release: "Sortie",
        distribution: "Distribution",
        beatmaker: "Beatmaker",
        abandoned: "Abandonné",
      },
      call: "Appeler",
      whatsapp: "WhatsApp",
      openContact: "Fiche Réseau",
      // A manager kept on the artist's page only.
      openArtist: "Fiche de l'artiste",
    },
    // A title without any artist yet.
    noArtist: "Aucun artiste invité",
    negotiation: {
      // As the Deals page says it.
      unassigned: "À affecter",
      // The link to the deal, for a screen reader: the artist and the step.
      link: (artist: string, stage: string) =>
        `Ouvrir le deal ${de(artist)}, étape ${stage}`,
    },
    master: {
      todo: "À mixer",
      // The recap's Mix cell before the first mix: is the source there?
      sourceReceived: "Son reçu",
      sourceExpected: "Son attendu",
      demo: "Maquette",
      mix: "Mix",
      mixed: "Mix validé",
      final: "Master final",
      // « Mix V2 à valider », « Master V3 attendu » (after changes asked on
      // the V2).
      pending: (round: "mix" | "mastering", number: number) =>
        `${round === "mix" ? "Mix" : "Master"} V${number} à valider`,
      retake: (round: "mix" | "mastering", number: number) =>
        `${round === "mix" ? "Mix" : "Master"} V${number + 1} attendu`,
    },
    // Each title's release deposit (lot 15): its own, else the
    // compilation's it goes out with.
    distribution: {
      withCompilation: (state: string) => `Avec la compilation · ${state}`,
    },
    // A title read in five steps, in the path's order (Ibé 09/12/2026, D9;
    // Sacha 11/12/2026): one column each, a dot and its word.
    steps: {
      negotiation: "Négociation",
      contract: "Contrat",
      sound: "Son",
      declaration: "Déclaration",
      distribution: "Distribution",
      // After a step's date limit, for a screen reader.
      due: "Date limite",
      late: "en retard",
      // The Son before its source: no file, a studio session to come.
      noFile: "Sans fichier",
      sessionOn: (day: string) => `Session le ${day}`,
      sessionToDate: "Session à dater",
      // The Déclaration (the Juridique's Répartition then SACEM): both
      // done, or not open yet.
      declarationDone: "Fait",
      declarationLater: "À venir",
    },
    // The two views of « Titres » (12/12/2026): the five steps of each
    // title, where a collective opens, then each title's journeys.
    views: {
      steps: "Suivi",
      journeys: "Parcours",
      codes: "ISRC et ISWC",
    },
    // « ISRC et ISWC »: the codes of every title, typed or pasted.
    codes: {
      list: "ISRC et ISWC des titres",
      title: "Titre",
      count: (isrc: number, iswc: number, total: number) =>
        `${isrc} / ${total} ISRC · ${iswc} / ${total} ISWC`,
      noSound: "Aucun son au Catalogue",
      sameIswc: (title: string) => `Même ISWC que « ${title} »`,
      pasted: (n: number) =>
        n > 1 ? `${n} codes enregistrés` : `${n} code enregistré`,
      tooMany: (n: number) =>
        n > 1
          ? `${n} codes de trop n'ont pas été repris.`
          : "Un code de trop n'a pas été repris.",
    },
    // « Relancer » in a late row's « ⋯ »: the person's private page
    // e-mailed again (their fiche, their contract to sign).
    nudge: {
      // The person, their Contrat late (the negotiator's: deals.nudge).
      person: (artist: string) => `Relancer ${artist}`,
      failed: "La relance n'est pas partie. Réessayez.",
      noPerson: "Cet artiste n'a pas de contact dans le Réseau.",
    },
    empty: {
      title: "Aucun titre pour l'instant",
      body: "Ajoutez le premier titre : son nom peut attendre.",
      readOnly: "Le responsable du projet ajoute les titres ici.",
    },
  },

  // « Changer l'artiste principal » (lot 6), through set_project_main_artist.
  mainArtist: {
    action: "Changer l'artiste principal",
    title: "Changer l'artiste principal",
    description: (current: string | null) =>
      current ? `Aujourd'hui : ${current}.` : "",
    label: "Artiste principal",
    placeholder: "Choisir un artiste",
    search: "Chercher un artiste",
    empty: "Aucun artiste trouvé.",
    submit: "Changer l'artiste principal",
    done: "Artiste principal changé.",
    same: "C'est déjà l'artiste principal : choisissez-en un autre.",
    artistRequired: "Choisissez le nouvel artiste principal.",
    failed: "L'artiste principal n'a pas pu être changé. Réessayez.",
    notFound: "Ce projet n'existe plus ou ne vous est plus visible.",
  },

  // The artists of each title (lot 3): their participations.
  participations: {
    // « Artistes du projet : PDS, Nadia, Sami » (computed, projectArtists).
    ofProject: (names: string) => `Artistes du projet : ${names}`,
    roles: { featuring: "Featuring", main: "Principal" },
    // A participation's status in the team's words (retours d'Ibé du
    // 18/11/2026: the Excel's orange, then green), said of the artist.
    statuses: {
      proposed: "À contacter",
      invited: "Contacté",
      confirmed: "D'accord",
      declined: "A refusé",
      withdrawn: "Retiré",
    },
    menu: (artist: string, label: string) =>
      `Actions pour ${artist} sur « ${label} »`,
    add: {
      action: "Ajouter un artiste",
      title: (label: string) => `Ajouter un artiste à « ${label} »`,
      // Only the title a simple project shares says something (`shared`:
      // the credits are to check by hand, décision 10); the rule of the
      // credits is not written on the screen.
      description: (mode: "now" | "later" | "manual", shared: string) =>
        mode === "manual" ? `${shared}.` : undefined,
      artist: "Artiste",
      artistPlaceholder: "Choisir un artiste",
      artistSearch: "Chercher un artiste",
      artistEmpty: "Aucun artiste trouvé.",
      // Every artist of the Catalogue is on the title already.
      noArtist:
        "Tous les artistes du Catalogue sont déjà sur ce titre ou en sont l'artiste principal.",
      artistRequired: "Choisissez l'artiste qui participe au titre.",
      role: "Rôle",
      status: "Statut",
      submit: "Ajouter l'artiste",
      done: "Artiste ajouté.",
      // Décision 4.1: the same artist on two titles is allowed, confirmed
      // first (« Jay est déjà invité sur Titre de Jay (à nommer). »).
      alreadyInvited: (artist: string, labels: string[]) => {
        const list =
          labels.length === 1
            ? labels[0]
            : `${labels.slice(0, -1).join(", ")} et ${labels.at(-1)}`;
        return `${artist} est déjà invité sur ${list}. L'inviter aussi sur ce titre ?`;
      },
      alreadyInvitedSubmit: "L'inviter aussi",
      // The other title is still to be named (a guest the creation put
      // beside their son, before 03/12/2026): the participation moves here.
      moveHere: "Déplacer sur ce titre",
    },
    // « Déplacer sur un son » (03/12/2026): a guest on a title « à nommer »
    // moves onto a son of the project, the same participation.
    move: {
      action: "Déplacer sur un son",
      title: (artist: string) => `Déplacer ${artist} sur un son`,
      // What happens to the title left behind, said before.
      description: (label: string) =>
        `Sa participation passe sur le son choisi. « ${label} », sans invité, est abandonné.`,
      target: "Son",
      targetPlaceholder: "Choisir un son",
      targetRequired: "Choisissez le son sur lequel l'artiste participe.",
      submit: "Déplacer",
      // The toast (the period added by the toast).
      done: (artist: string, label: string) =>
        `${artist} est maintenant sur « ${label} »`,
      doneAbandoned: (artist: string, label: string) =>
        `${artist} est maintenant sur « ${label} » · titre à nommer abandonné`,
      // The abandoned title's reason, kept with it.
      reason: (label: string) => `Invité déplacé sur « ${label} »`,
    },
    status: {
      action: "Changer le statut",
      title: (artist: string, label: string) =>
        `Participation ${de(artist)} à « ${label} »`,
      // Only the title a simple project shares says something (`shared`:
      // the credits are to check by hand, décision 10).
      description: (mode: "now" | "later" | "manual", shared: string) =>
        mode === "manual" ? `${shared}.` : undefined,
      label: "Statut",
      submit: "Changer le statut",
      done: "Statut changé.",
      // The toast says where the artist now stands (« Statut changé :
      // D'accord »), the period added by the toast.
      changed: (status: string) => `Statut changé : ${status}`,
    },
    // Détacher (lot 6): the participation is withdrawn, never deleted.
    withdraw: {
      action: "Retirer du titre",
      title: (artist: string, label: string) =>
        `Retirer ${artist} de « ${label} »`,
      // A confirmation needs its sentence: what stays, and the way back.
      description:
        "Les crédits déjà inscrits au Catalogue restent. Vous pourrez le rattacher ensuite.",
      submit: "Retirer du titre",
      pending: "Retrait…",
      done: "Participation retirée",
    },
    // Rattacher (lot 6): a declined or withdrawn participation comes back,
    // proposed.
    reattach: {
      action: "Rattacher au titre",
      done: "Artiste rattaché, à nouveau « À contacter »",
    },
    // The toast of a gesture that credited the title (its `done`, the
    // period added by the toast): « Participation confirmée · 2 crédits
    // ajoutés au titre du Catalogue ».
    credited: (lead: string, count: number) =>
      count === 1
        ? `${lead} · 1 crédit ajouté au titre du Catalogue`
        : `${lead} · ${count} crédits ajoutés au titre du Catalogue`,
    // A title whose master is also in a project that is not collective: no
    // automatic credit (décision 10, client 11/11/2026). « Crédits à
    // vérifier au Catalogue : ce titre est aussi dans le projet Néons »; the
    // name of a project the viewer does not see is never given.
    shared: (names: string[], hidden: number) => {
      const others =
        hidden === 0
          ? []
          : [hidden === 1 ? "un autre projet" : "d'autres projets"];
      const all = [...names, ...others];
      const list =
        all.length === 1
          ? all[0]
          : `${all.slice(0, -1).join(", ")} et ${all.at(-1)}`;
      const where =
        names.length === 0
          ? list
          : names.length === 1
            ? `le projet ${list}`
            : `les projets ${list}`;
      return `Crédits à vérifier au Catalogue : ce titre est aussi dans ${where}`;
    },
    // On a confirmed participation of such a title.
    sharedShort: "Crédits à vérifier au Catalogue",
    addedLead: "Artiste ajouté",
    confirmedLead: "Statut changé : D'accord",
    errors: {
      failed: "La participation n'a pas pu être enregistrée. Réessayez.",
      notFound:
        "Cette participation n'existe plus ou ne vous est plus visible.",
      exists: "Cet artiste participe déjà à ce titre.",
      mainArtist:
        "C'est l'artiste principal du projet : il est crédité sur chaque titre sans participation. Pour qu'il participe à un titre, changez d'abord l'artiste principal.",
      artistNotFound: "Cet artiste n'existe plus ou a été archivé.",
      contactNotFound: "Cet interlocuteur n'est pas un contact du Réseau.",
      unchanged: "La participation a déjà ce statut : choisissez-en un autre.",
      noteTooLong: "La note fait 2 000 caractères au plus.",
      // « Déplacer sur un son ».
      sourceNamed:
        "Seul un invité d'un titre à nommer se déplace : ce titre a déjà un nom.",
      sameTitle: "L'artiste est déjà sur ce titre.",
    },
  },

  // The state of a participation's contract (RecapContract), the same words
  // wherever it shows: the recap's « Contrat » columns, « Participations et
  // contrats ». Without repeating the word contract; the Juridique's own
  // words stay its own (« Contrat nécessaire »).
  participationContract: {
    // By AgreementState.
    states: {
      unmapped: "À rédiger",
      not_needed: "Non requis",
      needs_info: "À rédiger",
      ready_to_generate: "À rédiger",
      draft: "Brouillon",
      review_required: "À valider",
      ready_for_signature: "À envoyer",
      // The Excel's « Contrat envoyé ? » then « Contrat signé ».
      signature_pending: "Envoyé · en attente de retour",
      signed: "Signé",
      ended: "Terminé",
    },
    // Sent, and the signed copy is back (the person signs first, then PDS):
    // ContractBack. Countersigned: « Signé ».
    back: {
      countersign: "Retour reçu · à contresigner",
    },
    // A guest's contract waits for their accord (§ 3.5).
    waitingAgreement: "En attente de l'accord",
    // A contract the reader may not read.
    hidden: "Lié",
    // The « Contrat » column of the board and of the overview's recap, in
    // short (Maël 25/11/2026: « le texte de l'état est beaucoup trop long »);
    // « Participations et contrats » keeps the words above.
    short: {
      signature_pending: "Envoyé",
      countersign: "À contresigner",
      // Before the accord, the Contrat is a step still to come (12/12/2026:
      // the Négociation beside it already says the accord is not there).
      waitingAgreement: "À venir",
    },
  },

  // The recap of a collective (retours d'Ibé du 18/11/2026, lot 2): « Titres
  // et artistes » read as the team's Excel (lib/projects/recap-rules.ts),
  // its gestures (contact, number, note, release) and their history.
  recap: {
    // A participation's status in the Excel's words (orange, then green).
    contactStates: {
      to_contact: "À contacter",
      contacted: "Contacté",
      agreed: "D'accord",
    },
    // The number changed here is the Réseau's.
    phoneChanged: "Numéro changé dans le Réseau",
    // The screen of the recap (lot L2b): its columns, the counters that
    // filter its artists, the title's facts in its cell, and what is edited
    // in place (contact, release, note).
    // « Titres et artistes » (Maël 22/11/2026): one row per artist, the
    // columns of Ibé's Excel; the fiche's personal data stay in the fiche.
    columns: {
      status: "Statut",
      artist: "Artiste",
      // The artist's role, only when the rows do not all have the same.
      role: "Rôle",
      title: "Titre",
      contact: "Contact",
      // The contact's number, its own column (one fact a column, Sacha
      // 27/11/2026).
      phone: "Téléphone",
      // The Excel's « QUESTIONNAIRE REMPLI ».
      fiche: "Fiche de renseignement",
      contract: "Contrat",
      // The Excel's « SORTIE LABEL »: whether the label releases the track,
      // not the project's release (Distribution) nor its date.
      release: "Sortie label",
      distribution: "Distribution",
      // A line cut short, the whole on hover; written in the side sheet.
      note: "Notes",
    },
    // The title's gestures in an artist's « ⋯ », after the artist's own:
    // their words say they are the title's.
    titleActions: {
      add: "Ajouter un artiste au titre",
      rename: "Renommer le titre",
      abandon: "Abandonner le titre",
      reactivate: "Réactiver le titre",
    },
    // Under an artist's name, for whoever does not read the Juridique: the
    // shoot and the release wait for this contract (lot 12).
    contractMissing: "Contrat non signé",
    // The « Filtres » panel's axis (FilterPanel), no filter set.
    allStates: "Tous les statuts",
    // No artist in the states chosen.
    filteredEmpty: "Aucun artiste dans ce statut.",
    facts: {
      mix: "Mix",
      beatmaker: "Beatmaker",
      release: "Sortie",
      distribution: "Distribution",
    },
    release: {
      label: (title: string) => `Sortie de « ${title} »`,
      yes: "Oui",
      no: "Non",
      undecided: "Pas décidé",
    },
    // « Nommer » on a title without a name (Ibé 18/11, 37:03).
    name: {
      action: "Nommer",
      title: (label: string) => `Nommer « ${label} »`,
      submit: "Nommer le titre",
      done: "Titre nommé.",
    },
    note: {
      title: (artist: string) => `Note sur ${artist}`,
      placeholder: "Écrire une note",
      done: "Note enregistrée.",
    },
    accord: {
      // A deal's stage in the recap, short enough for one line (Maël
      // 23/11/2026); the deal's own badge keeps its words elsewhere.
      stages: {
        to_contact: "À contacter",
        call_planned: "Contacté",
        negotiation: "Négociation",
        agreement: "Accord de principe",
        contracting: "Contractualisation",
        signed: "Signé",
        abandoned: "Abandonné",
      },
      agreement: {
        pending: "Accord à valider",
        validated: "Accord validé",
      },
      // Under the board's « Accord » column (Maël 25/11/2026).
      agreementShort: {
        pending: "À valider",
        validated: "Validé",
      },
      // « Call le Sam. 05/12/2026 » (formatDay).
      callOn: (day: string) => `Call le ${day}`,
      // A call to plan: the overview's recap links it to the board, the
      // board says it under the stage (the gesture in the row's « ⋯ »).
      callToPlan: "Call à caler",
    },
    contact: {
      // Under the artist's name, before the contact's name, when it is
      // neither a manager nor named by the participation.
      label: "Contact",
      // What the contact is for the artist, in Ibé's words (« Thibaud
      // manager », « Producteur JL »). « Producteur » is the producer of
      // the label, written on the participation as a free label: the Réseau's
      // `producer` role says « Réalisateur·rice ».
      kinds: { manager: "Manager", producer: "Producteur", other: "Autre" },
      // Its selector, for a screen reader; what it says while there is none.
      of: (artist: string) => `Contact ${de(artist)}`,
      choose: "Choisir dans le Réseau",
      clear: "Retirer le contact",
      hidden: "Coordonnées privées",
      phone: (name: string) => `Numéro de ${name}`,
      picked: "Contact de l'artiste changé.",
      // What the contact is for this artist (Manager, Producteur, Autre).
      role: "Rôle",
      roleSaved: "Rôle du contact changé",
    },
    legal: {
      // The fiche in three words (RecapFicheState, Maël 22/11/2026:
      // « renseignée, envoyée, pas envoyée »); the Juridique keeps its finer
      // ones.
      ficheStates: {
        toSend: "Pas envoyée",
        waiting: "Envoyée",
        filled: "Renseignée",
      },
      // The nuance of a fiche received and not yet validated, read on hover.
      ficheToValidate: "Renseignée, à valider",
      // A collective before its Dossier is confirmed: nothing to send yet.
      ficheAfterDossier: "Après le Dossier",
      ficheAfterDossierFull:
        "La fiche s'envoie une fois le Dossier confirmé : ouvrir le Dossier",
      // The fiche's pill opens the fiche itself, for a screen reader.
      openFiche: (name: string, state: string) =>
        `Ouvrir la fiche de renseignement ${de(name)} : ${state}`,
      // No démarche yet (a guest not credited in the Catalogue): the fiche
      // has no page to open, read on hover.
      ficheLater:
        "Au Juridique une fois l'artiste crédité sur le titre au Catalogue",
    },
    overview: {
      seeAll: "Tout voir",
      empty: "Aucun artiste invité pour l'instant.",
    },
    errors: {
      failed: "La modification n'a pas pu être enregistrée. Réessayez.",
      networkForbidden:
        "Vous ne pouvez pas modifier le Réseau : un membre qui le gère peut ajouter ce contact.",
      phoneTooLong: "Le numéro fait 40 caractères au plus.",
      contactNotFound: "Ce contact n'existe plus dans le Réseau.",
      // A private contact (BIZ 8): its owner and the direction only.
      phonePrivate:
        "Coordonnées privées : seuls la personne qui suit ce contact et la direction peuvent changer son numéro.",
      releaseUnchanged: "La sortie de ce titre est déjà enregistrée ainsi.",
      // « Non » once its release was submitted to the distributor.
      releaseStarted:
        "Sa sortie est déjà soumise au distributeur : elle ne peut plus être retirée d'ici.",
    },
    // The project's Activité (lib/overview/activity.ts).
    events: {
      // « Sortie · Titre de Jay (à nommer) : oui », « … : oui → non ».
      releaseDecided: (label: string, from: string | null, to: string) =>
        `Sortie · ${label} : ${from ? `${from} → ${to}` : to}`,
      release: { yes: "oui", no: "non", undecided: "pas décidé" },
      // « Contrats du titre confirmés · Néons · Production, Édition ».
      contractNeedsConfirmed: (label: string, kinds: string[]) =>
        `Contrats du titre confirmés · ${label} · ${kinds.length ? kinds.join(", ") : "aucun"}`,
      contractKinds: {
        production: "Production",
        image_rights: "Droit à l'image",
        publishing: "Édition",
        beatmaker: "Beatmaker",
      } as Record<string, string>,
    },
  },

  errors: {
    failed: "Le titre n'a pas pu être enregistré. Réessayez.",
    notCollective: "Seul un projet collectif a des titres.",
    notFound: "Ce titre n'existe plus ou ne vous est plus visible.",
    tooLong: "Le titre de travail fait 200 caractères au plus.",
    reasonRequired: "Dites pourquoi le titre est abandonné.",
    reasonTooLong: "Le motif fait 2 000 caractères au plus.",
    alreadyInProject: "Ce titre du Catalogue est déjà un titre du projet.",
    masterNotFound: "Ce titre du Catalogue n'existe plus.",
    singleOneMaster:
      "Un single n'a qu'un titre du Catalogue : changez le format du projet pour en ajouter un autre.",
    abandoned: "Ce titre est abandonné : réactivez-le avant de le modifier.",
    notAbandoned: "Ce titre n'est pas abandonné.",
    // Lot 7: a title of the Catalogue for a title of the project.
    hasMaster: "Ce titre est déjà au Catalogue.",
    masterRequired: "Choisissez un titre du Catalogue.",
    mainArtistRequired:
      "Le projet n'a pas d'artiste principal : choisissez-en un avant de créer le titre au Catalogue.",
    // update_project on a collective (the project's edit form).
    keptInProject:
      "Un titre du projet collectif n'est pas retiré : abandonnez-le depuis « Titres ».",
  },
  // The project's Activité (lib/overview/activity.ts).
  events: {
    added: (label: string) => `Titre ajouté · ${label}`,
    renamed: (from: string, to: string) => `Titre renommé · ${from} → ${to}`,
    // The provisional title of the Catalogue named by the same gesture.
    renamedInCatalog: (from: string, to: string) =>
      `Titre nommé · ${from} → ${to}, au Catalogue aussi`,
    // Lot 7: its title created in the Catalogue (provisional), or attached.
    cataloged: (label: string) =>
      `Titre créé au Catalogue sous un nom provisoire · ${label}`,
    masterAttached: (label: string, master: string) =>
      `Titre du Catalogue rattaché · ${label} → ${master}`,
    abandoned: (label: string, reason: string) =>
      `Titre abandonné · ${label} · « ${reason} »`,
    reactivated: (label: string) => `Titre réactivé · ${label}`,
    // « Artiste ajouté · Nadia (featuring, proposée) · Néons »
    participationAdded: (
      artist: string,
      role: string,
      status: string,
      label: string,
    ) => `Artiste ajouté · ${artist} (${role}, ${status}) · ${label}`,
    // « Participation · Nadia · Néons · Proposée → Confirmée »
    participationStatus: (
      artist: string,
      label: string,
      from: string,
      to: string,
    ) => `Participation · ${artist} · ${label} · ${from} → ${to}`,
    // « Artiste principal · PDS → Nadia Sel » (lot 6).
    mainArtistChanged: (from: string | null, to: string) =>
      from
        ? `Artiste principal · ${from} → ${to}`
        : `Artiste principal · ${to}`,
    // « Dérogation de tournage accordée · Nadia Benali · Titre 2 · jusqu'au
    // 30 nov. 2026 · le contrat part lundi » (lot 12).
    waiverGranted: (
      scope: string,
      artist: string,
      label: string,
      due: string,
      reason: string,
    ) =>
      `Dérogation ${scope} accordée · ${artist} · ${label} · jusqu'au ${due}${reason ? ` · ${reason}` : ""}`,
    waiverRevoked: (
      scope: string,
      artist: string,
      label: string,
      reason: string | null,
    ) =>
      `Dérogation ${scope} révoquée · ${artist} · ${label}${reason ? ` · ${reason}` : ""}`,
  },
} as const;
