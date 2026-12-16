/** Authenticated shell: navigation, projects list, project sidebar. */
export const shell = {
  // components/shell/return-banner.tsx (PROJ-BUG-10).
  returnTo: {
    body: "Vous corrigez ce titre depuis un projet : une fois enregistré, vous y revenez.",
    back: "Revenir au projet",
    dismiss: "Rester ici",
  },
  // The chevron of a collapsible PageSection, read with the section's title.
  section: {
    collapse: (title: string) => `Replier « ${title} »`,
    expand: (title: string) => `Déplier « ${title} »`,
  },
  brand: "PDS OS",
  // First Tab of every page: straight to its content (UX test of 15/11/2026).
  skipToContent: "Aller au contenu",
  nav: {
    label: "Navigation principale",
    home: "Accueil",
    // The assistant's page: the conversation and its history.
    po: "PO",
    work: "Travail",
    projects: "Projets",
    calendar: "Calendrier",
    notes: "Notes",
    sessions: "Sessions studio",
    artists: "Artistes",
    // The list of titles ("masters" in the code), named Catalogue (04/10/2026).
    masters: "Catalogue",
    network: "Réseau",
    contracts: "Contrats",
    files: "Fichiers",
    expenses: "Dépenses",
    finance: "Finance",
    deals: "Deals",
    // The negotiator's own space (Ibé 30/11/2026).
    myDeals: "Mes deals",
    members: "Équipe",
    feedback: "Retours",
    labo: "Repérage",
    mailbox: "Mails",
    settings: "Paramètres",
    // The sidebar's titled groups (lib/ui/nav-items.ts, NAV_GROUPS).
    groups: { space: "Mon espace", label: "Label", business: "Business" },
    // Read after "Équipe" or "Ouvrir le menu" when requests are waiting.
    pendingMembers: (count: number) =>
      count === 1
        ? "1 demande d'accès en attente"
        : `${count} demandes d'accès en attente`,
    openMenu: "Ouvrir le menu",
    menuTitle: "Menu",
    collapse: "Réduire la navigation",
    expand: "Développer la navigation",
    comingSoon: "Bientôt disponible",
  },

  // Bottom of the sidebar: who is signed in, in a menu (Figma "PDS OS", 47:12055).
  account: {
    fallbackName: "Compte",
    open: (name: string) => `Compte de ${name}`,
  },

  // Light or dark interface (docs/DESIGN.md § 3 quater), in the account menu
  // and the mobile drawer. "Système" follows the computer's setting.
  theme: {
    label: "Thème",
    system: "Système",
    light: "Clair",
    dark: "Sombre",
  },
  // Réglages: the new style or the classic one, while Ibé decides
  // (lib/ui/design-style.ts).
  designStyle: {
    title: "Style de l'interface",
    description: "Le nouveau style, ou celui d'avant pour comparer",
    label: "Style de l'interface",
    modern: "Nouveau",
    classic: "Ancien",
  },

  home: {
    welcome: (firstName: string) => `Bonjour ${firstName}`,
    welcomeAnonymous: "Bonjour",
    // The greeting's first word; the first name follows, quieter (as
    // Finance's overview, after Midday).
    hello: "Bonjour",
    // The cards under the greeting (Ibé 30/11/2026: « épurer », cards by
    // role). Every figure is computed by code; the words only frame them.
    cards: {
      label: "Accueil en un coup d'œil",
      // Short sentences only (Sacha 02/12/2026: « trop de texte pour rien »):
      // a list is listed, never counted in a sentence before it.
      also: {
        title: "Aussi à vous",
        open: "Tout voir dans Travail",
      },
      calls: {
        title: "À venir",
        open: "Voir le Calendrier",
      },
      finance: {
        title: (month: string) => `Finance de ${month}`,
        // « Solde 51 665,50 €. En décembre : +22 280 €, −57 777,99 €. »
        balance: "Solde ",
        month: (month: string) => `. En ${month} : `,
        in: (amount: string) => `+${amount}`,
        out: (amount: string) => `−${amount}`,
        late: " en retard",
        noStatement: "Importez un relevé de compte pour voir le solde.",
        open: "Voir la Finance",
      },
      projects: {
        title: "Projets",
        count: (count: number) =>
          `${count} projet${count > 1 ? "s" : ""} en cours`,
        // « Prochaine échéance : Assurance 30, Sam. 05/12/2026. »
        nearest: ". Prochaine échéance : ",
        open: "Voir les projets",
      },
      project: {
        followed: "Rien ne vous attend ici",
        due: "Échéance ",
        open: "Ouvrir le projet",
        openMove: "Ouvrir l'action",
      },
      deals: {
        title: "Deals",
        count: (count: number) =>
          `${count} deal${count > 1 ? "s" : ""} en cours`,
        toValidate: (count: number) => `${count} à valider`,
        nothing: ", rien à valider",
        open: "Voir les deals",
      },
      deal: {
        // What happened on the deal memo, from the circuit's step (Ibé
        // 30/11/2026: « il a répondu », « il a validé, tu peux l'envoyer »),
        // without the deal's name: the card's title says it.
        memo: {
          reply: (who: string) => `${who} a répondu au deal memo`,
          replyNobody: "La contrepartie a répondu au deal memo",
          send: "Deal memo validé, à envoyer",
          recap: "Deal memo à rédiger",
          ctr: "Contrat à préparer",
        },
        due: (day: string) => ` · pour le ${day}`,
        nothing: "Rien à faire pour l'instant",
        open: "Ouvrir le deal",
      },
    },
    // Under the greeting: what waits, counted by code (docs/VISION-UX.md § 2).
    body: "Suivez chaque sortie, du cadrage au bilan",
    // After the summary, for whoever reads Finance (UX test of 15/11/2026).
    // Alone (nothing else waits), it starts the sentence.
    financeUrgent: (count: number, alone: boolean) =>
      count === 1
        ? `${alone ? "Une" : "une"} alerte Finance urgente`
        : `${count} alertes Finance urgentes`,
    summary: (mine: number, toValidate: number) => {
      if (mine === 0) return "Rien ne vous attend pour l'instant";
      if (toValidate === mine)
        return mine === 1
          ? "Une validation vous attend"
          : `${mine} validations vous attendent`;
      const head =
        mine === 1
          ? "Une action vous attend"
          : `${mine} actions vous attendent`;
      if (toValidate === 0) return head;
      return `${head}, dont ${toValidate === 1 ? "une" : toValidate} à valider`;
    },
    // Nothing yet for a new member: what « Maintenant » will hold.
    firstTitle: "Ce qui vous attend arrivera ici",
    firstBody:
      "Chaque action, avec son pourquoi, qui valide et ce qu'elle débloque, et un bouton qui ouvre le geste.",
    also: "Aussi à vous",
    allWork: "Tout voir dans Travail",
    moreInWork: (n: number) => `Et ${n} autre${n > 1 ? "s" : ""} dans Travail`,
    waiting: {
      title: "Ce que vous attendez",
      // « En attente de Lina Haddad : accepter le projet » (Lancement).
      accept: "Accepter le projet",
      launch: "Lancement › Acceptation",
      nobody: "Personne de désigné",
      more: (n: number) =>
        `Et ${n} autre${n > 1 ? "s" : ""} : la Vue d'ensemble de chaque projet dit qui est attendu`,
    },
    projects: {
      title: "Vos projets",
      columns: {
        title: "Projet",
        responsible: "Responsable",
        due: "Échéance",
        mine: "Pour vous",
      },
      inDays: (days: number) =>
        days === 0
          ? "aujourd'hui"
          : days > 0
            ? `dans ${days} jour${days > 1 ? "s" : ""}`
            : `il y a ${-days} jour${days < -1 ? "s" : ""}`,
      // The most pressing move, then how many follow (« Valider le Mix V1 +3 »).
      more: (n: number) => `+${n}`,
      // Before it under the title on a phone.
      mineLabel: "À vous : ",
      followed: "Suivi",
      noDue: "Non définie",
      empty: "Aucun projet pour l'instant.",
    },
  },

  // One name for a project's date (UX test of 09/10/2026: « Date de sortie
  // visée » became « Échéance principale »): by the project's type.
  projectDate: {
    music_release: "Date de sortie visée",
    other: "Échéance du projet",
  },
  // Where a launched project stands (lib/projects/progress.ts).
  progress: {
    framing: "Cadrage",
    plan: "Plan du projet",
    // The Cadrage's step in the list's « Étape » column (Sacha 05/11/2026),
    // after « Cadrage · »: short, the journey's titles repeat « cadrage ».
    framingSteps: {
      start: "Démarrage",
      dimensions: "6 dimensions",
      brief: "Brief de cadrage",
      plan: "Plan du projet",
    } as Record<string, string>,
  },
  projectTypes: {
    music_release: "Musical",
    content: "Contenu",
    event: "Événement",
  },
  // projects.collective (docs/pds-mic-plan.md, décision 2).
  projectCollective: "Projet collectif",

  musicFormats: {
    single: "Single",
    ep: "EP",
    album: "Album",
    mixtape: "Mixtape",
    compilation: "Compilation",
    other: "Autre",
  },

  priorities: { low: "Basse", normal: "Normale", high: "Haute" },

  stageStates: {
    not_started: "À venir",
    in_progress: "En cours",
    awaiting_validation: "À valider",
    validated: "Validée",
  },

  projects: {
    title: "Projets",
    subtitle: "Sorties musicales, contenus et événements.",
    newProject: "Nouveau projet",
    columns: {
      title: "Projet",
      artist: "Artiste",
      responsible: "Responsable",
      type: "Type",
      due: "Échéance",
      status: "Statut",
      priority: "Priorité",
      step: "Étape",
      stage: "Où en est le projet",
    },
    // PROJ-UX-01: steer 30 to 50 projects.
    noDue: "Non définie",
    views: { all: "Tous", drafts: "Brouillons", active: "Actifs" },
    search: "Rechercher un projet, un artiste, un responsable...",
    searchLabel: "Rechercher dans les projets",
    filters: {
      type: "Type",
      responsible: "Responsable",
      status: "Statut",
      due: "Échéance",
      artist: "Artiste",
      allArtists: "Tous les artistes",
      allTypes: "Tous les types",
      allResponsibles: "Tous les responsables",
      allStatuses: "Tous les statuts",
      dues: {
        any: "Toutes les échéances",
        next30: "Dans les 30 jours",
        overdue: "Dépassée",
        none: "Non définie",
      },
      noMatch: "Aucun projet ne correspond à ces filtres.",
    },
    adminStatuses: {
      draft: "Brouillon",
      not_transmitted: "Non transmis",
      pending: "Transmis, à accepter",
      clarification_requested: "Précision demandée",
      refused: "Refusé",
      running: "En cours",
      done: "Terminé",
    },
    // A Contenu or an Événement is « diffused », not distributed.
    phases: { delivery: "Diffusion" },
    // A launched project at one of its workflows (« Master · Brief »).
    workflowStep: (workflow: string, step: string) => `${workflow} · ${step}`,
    allValidated: "Terminé",
    draft: "Brouillon",
    noStage: "—",
    emptyTitle: "Aucun projet pour l'instant",
    emptyBody:
      "Créez le premier projet pour commencer à suivre une sortie, du cadrage au bilan.",
    // Whoever cannot create one (UX test of 15/11/2026): who does, and what lands here.
    emptyBodyReadOnly:
      "La direction crée les projets. Ceux qu'elle vous confie, ou que vous suivez, apparaîtront ici.",
    loadError: "Impossible de charger les projets. Rechargez la page.",
  },

  newProject: {
    title: "Nouveau projet",
    subtitle:
      "Le projet part chez le chef de projet choisi. Il sera lancé une fois qu'il l'aura accepté.",
    sections: {
      project: "Le projet",
      details: "Informations initiales",
      team: "Équipe",
    },
    fields: {
      title: "Titre du projet",
      titleFromMaster: (title: string) =>
        `Repris du titre « ${title} », modifiable.`,
      type: "Type",
      eventSoon: "Bientôt",
      format: "Format",
      contentModes: {
        format: "Format PDS existant",
        one_off: "Contenu ponctuel",
      },
      contentFormat: "Format PDS",
      artist: "Artiste",
      // A song is a « titre » everywhere; « master » is only an audio state
      // and the Master workflow (UX test of 09/10/2026).
      master: "Titre",
      masters: "Titres",
      singleHint: "Un seul titre pour un single.",
      dueDate: "Échéance du projet",
      releaseDate: "Date de sortie visée",
      // Retour Catalogue 66: kept apart from the confirmed and effective dates.
      releaseDateHint:
        "L'intention de départ. La date confirmée se saisit ensuite dans la Sortie, sans effacer celle-ci.",
      budget: "Budget prévisionnel",
      priority: "Priorité",
      priorityHint: "Haute : en tête de l'accueil, de Travail et des projets.",
      // The project's image (retour d'Akili du 05/11/2026): optional.
      cover: "Pochette",
      coverDrop: "Déposer une image ou choisir un fichier",
      coverHint:
        "JPG, PNG ou WebP, carrée de préférence. Sans image, PDS OS reprend la pochette du titre au Catalogue, sinon un visuel par défaut. Le chef de projet pourra la changer depuis le projet.",
      coverChosen: (name: string) => `Image choisie : ${name}`,
      coverRemove: "Retirer l'image",
      // The project exists: only its image could not be filed.
      coverFailed:
        "Projet créé, mais la pochette n'a pas pu être enregistrée : ajoutez-la depuis le projet.",
      initialContext: "Contexte initial",
      initialContextHint:
        "Ajoutez ici les informations déjà connues au moment de créer le projet.",
      team: "Équipe",
      manager: "Chef de projet",
      // Retour Catalogue 71: two responsibilities, two kinds of access.
      managerHint:
        "Pilotage opérationnel : il reçoit le projet, l'accepte et le mène. Seul lui écrit dans le projet lancé.",
      managerPlaceholder: "Choisir un chef de projet",
      managerNone:
        "Aucun chef de projet dans l'organisation : créez d'abord son compte depuis Membres.",
      creatives: "Direction créative",
      creativesHint:
        "Responsabilité créative : conçoit les livrables et répond aux questions de direction artistique. Touchez un nom pour l'ajouter ou le retirer.",
      creativesSelected: (names: string[]) =>
        names.length === 0
          ? "Aucun directeur créatif choisi."
          : `Choisi${names.length > 1 ? "s" : ""} : ${names.join(", ")}.`,
      creativesNone: "Aucun directeur créatif dans l'organisation.",
      // Retour d'Ibé du 02/11/2026: who gives the feedback on the mix.
      masterValidator: "Qui valide les versions du master",
      masterValidatorHint:
        "Fait les retours sur le mix et le mastering : le chef de projet ou un directeur créatif choisi ci-dessus. Modifiable ensuite dans le Brief du Master.",
      masterValidatorPlaceholder: "Choisissez d'abord le chef de projet",
    },
    contentFormatPicker: {
      searchLabel: "Choisir un format PDS",
      placeholder: "Rechercher un format…",
      noResult: (query: string) => `Aucun format ne s'appelle « ${query} ».`,
      allSelected: "Aucun autre format.",
      create: "Créer un format PDS",
      createNamed: (name: string) => `Créer le format « ${name} »`,
      remove: (name: string) => `Retirer ${name}`,
    },
    contentFormatForm: {
      title: "Nouveau format PDS",
      description:
        "Un format se réutilise : chaque édition sera un nouveau projet.",
      name: "Nom du format",
      details: "Description",
      submit: "Créer le format",
      submitting: "Création…",
      cancel: "Annuler",
      close: "Fermer",
      nameTaken: "Un format porte déjà ce nom.",
    },
    artistField: {
      searchLabel: "Rattacher un artiste",
      remove: (name: string) => `Retirer ${name}`,
    },
    // « Projet collectif » (lot 5 of docs/pds-mic-plan.md): several artists
    // and titles in one project, PDS Mic as the model.
    collective: {
      label: "Projet collectif",
      hint: "Plusieurs artistes et plusieurs titres dans un seul projet, chacun avec son propre suivi. Le cadrage reste commun au projet.",
      // A project manager converting the selection handed to her.
      fromSelection:
        "Créé depuis votre sélection d'artistes, ce projet est collectif.",
      // The edit form of a collective: the flag is chosen at creation.
      kept: "Un projet reste collectif après sa création : son artiste principal est crédité en tête sur chaque titre.",
      mainArtist: "Artiste principal",
      mainArtistSearch: "Choisir l'artiste principal",
      selection: "Sélection d'artistes",
      selectionSearch: "Choisir une sélection d'artistes",
      selectionPlaceholder: "Rechercher une sélection…",
      selectionNoResult: (query: string) =>
        `Aucune sélection ne s'appelle « ${query} ».`,
      selectionAllSelected: "Aucune autre sélection.",
      selectionRemove: (name: string) => `Retirer ${name}`,
      // Under the selection chosen: who comes, and how.
      guests: (count: number) =>
        count === 1 ? "1 artiste importé" : `${count} artistes importés`,
      mainInSelection: (name: string) =>
        `${name}, artiste principal, n'est pas ajouté comme invité.`,
      emptySelection:
        "Cette sélection n'a aucun artiste : vous les ajouterez dans le projet.",
      titleFromSelection: (name: string) =>
        `Repris de la sélection « ${name} », modifiable.`,
      // The holder converting: she runs the project.
      managerSelf: "Vous",
      managerSelfHint:
        "Pilotage opérationnel : vous menez ce projet, sans transmission.",
      subtitle:
        "Un projet collectif créé depuis votre sélection : vous le pilotez, il est lancé dès sa création.",
      submitHint: "Vous le pilotez : il est lancé dès sa création.",
      backToSelection: (name: string) => `Retour à ${name}`,
      // The guests named in the form (test UX du 12/11/2026: a collective
      // was created without them), beside or instead of a selection.
      guestsField: "Artistes invités",
      guestIsMain: (name: string) => `${name} est l'artiste principal.`,
      // A son chosen brings its credited artists, read only (15/12/2026).
      sonGuests: (names: string[]) => `feat. ${names.join(", ")}`,
      removeSon: (title: string) => `Retirer ${title}`,
      // « Artistes invités »: the artists without a son (15/12/2026).
      addGuest: "Artiste",
      addGuestSearch: "Inviter un artiste",
      removeGuest: (name: string) => `Retirer ${name}`,
      guestAlready: (name: string) => `${name} est déjà invité.`,
      guestWithSon: (name: string, sons: string) =>
        `${name} vient avec ${sons}.`,
      // Who negotiates the deals of the guests (15/12/2026).
      dealNegotiator: "Négocié par",
      dealNegotiatorPlaceholder: "Choisir qui négocie",
      // The toast once the collective is created: its deals and who has them.
      dealsOpened: (count: number, negotiator: string | null) => {
        const deals = count === 1 ? "1 deal ouvert" : `${count} deals ouverts`;
        return negotiator
          ? `${deals}, confié${count === 1 ? "" : "s"} à ${negotiator}.`
          : `${deals}, à confier : personne ne les négocie encore.`;
      },
      dealsOpenedLink: "Voir les deals",
    },
    // Creating transmits it to the chosen project manager (submitHint).
    submit: "Créer le projet",
    submitting: "Création…",
    submitHint: "Il est transmis au chef de projet choisi.",
    // A refused creation: what is missing, counted beside the button, the
    // first field in error focused (UX test of 12/11/2026: the message
    // stood at the top, out of view).
    missingCount: (count: number) =>
      count === 1
        ? "1 champ à corriger, signalé en rouge."
        : `${count} champs à corriger, signalés en rouge.`,
    // Kept as it is typed (feedback n°6), resumed from this page.
    draft: {
      idle: "Votre saisie est gardée en brouillon : vous pouvez quitter la page et la reprendre ici.",
      saving: "Enregistrement du brouillon…",
      saved: "Brouillon enregistré.",
      error: "Le brouillon n'a pas pu être enregistré. Vérifiez la connexion.",
      untitled: "Projet sans titre",
      notFound:
        "Ce brouillon n'existe plus : le projet a sans doute déjà été créé.",
      delete: "Supprimer le brouillon",
      resume: "Reprendre la création",
      actions: (name: string) => `Actions pour le brouillon « ${name} »`,
      confirmTitle: "Supprimer ce brouillon ?",
      confirmDescription:
        "Ce qui a été saisi sera perdu. Aucun projet n'a été créé.",
      confirm: "Supprimer",
      deleting: "Suppression…",
      cancel: "Annuler",
      close: "Fermer",
      deleteFailed: "Le brouillon n'a pas pu être supprimé. Réessayez.",
    },
    save: "Enregistrer",
    saving: "Enregistrement…",
    cancel: "Annuler",
    errors: {
      notEditable:
        "Ce projet ne se modifie plus ici : il est lancé, ou vous n'en avez pas le droit.",
      mastersRequired:
        "Un projet musical rattache au moins un titre. Rattachez-en un, ou créez-le.",
      singleOneMaster:
        "Un single rattache un seul titre. Retirez-en, ou choisissez un autre format.",
      musicFormatRequired: "Choisissez le format de la sortie.",
      contentModeRequired:
        "Choisissez un format PDS existant ou un contenu ponctuel.",
      contentFormatRequired: "Choisissez le format PDS, ou créez-le.",
      invalidContentFormat: "Ce format n'existe plus. Choisissez-en un autre.",
      invalidArtist: "Cet artiste n'est plus disponible. Retirez-le.",
      typeUnavailable: "Ce type de projet n'est pas encore disponible.",
      invalidType: "Choisissez un type de projet.",
      invalidPriority: "Priorité invalide.",
      invalidBudget: "Montant invalide, par exemple 1500 ou 1 500,50.",
      invalidDate: "Date invalide.",
      invalidMasters: "Un titre sélectionné n'existe plus. Retirez-le.",
      managerRequired: "Choisissez le chef de projet qui recevra le projet.",
      invalidManager:
        "Cette personne n'est plus chef de projet. Choisissez-en un autre.",
      invalidCreatives:
        "Un directeur créatif sélectionné n'est plus disponible. Retirez-le.",
      invalidMasterValidator:
        "Choisissez le chef de projet ou un des directeurs créatifs du projet.",
      // A collective (lot 5 of docs/pds-mic-plan.md).
      mainArtistRequired:
        "Choisissez l'artiste principal : il est crédité en tête sur chaque titre.",
      invalidMainArtist:
        "Cet artiste n'est plus disponible. Choisissez-en un autre.",
      // The titles where the artist takes part, named as the project names
      // them (« Titre 4 · sans nom »); none known: said in general.
      mainArtistIsGuest: (titles: string[]) =>
        titles.length === 0
          ? "Cet artiste participe à un titre du projet. Retirez sa participation avant d'en faire l'artiste principal."
          : titles.length === 1
            ? `Cet artiste participe au titre « ${titles[0]} ». Retirez sa participation avant d'en faire l'artiste principal.`
            : `Cet artiste participe aux titres ${new Intl.ListFormat("fr-FR", { type: "conjunction" }).format(titles.map((t) => `« ${t} »`))}. Retirez ses participations avant d'en faire l'artiste principal.`,
      selectionRequired: "Choisissez une de vos sélections d'artistes.",
      invalidGuests: "Choisissez les artistes invités dans la liste.",
      guestTitleNotChosen:
        "Un invité est sur un titre retiré du projet. Retirez-le ou placez-le sur un titre choisi.",
      selectionNotFound:
        "Cette sélection n'existe plus. Choisissez-en une autre.",
      invalidDealNegotiator:
        "Cette personne ne négocie pas les deals. Choisissez-en une autre.",
      notSelectionHolder:
        "Cette sélection n'est plus à vous : seuls son responsable et la direction en créent le projet.",
    },
  },

  project: {
    creatives: {
      title: "Équipe créative",
      empty: "Aucun directeur créatif sur ce projet.",
      add: "Ajouter",
      adding: "Ajout…",
      placeholder: "Choisir un directeur créatif",
      label: "Directeur créatif",
      remove: (name: string) => `Retirer ${name}`,
      removeShort: "Retirer",
      noneAvailable: "Tous les directeurs créatifs sont déjà sur ce projet.",
      noCreative: "Aucun directeur créatif dans l'équipe pour l'instant.",
      error: "Impossible de modifier l'équipe créative. Réessayez.",
      hint: "Ils voient le projet et tout ce qu'il contient, sans le modifier.",
    },
    back: "Tous les projets",
    // Fil d'Ariane au-dessus d'une sous-page (« Master / Brief Mix/Master »).
    trail: "Fil d'Ariane",
    // Sidebar contextuelle du projet (ticket « Architecture globale »,
    // 08/10/2026) : Vue d'ensemble et Cadrage, puis les workflows en
    // parallèle, puis le pilotage (docs/DESIGN.md § 4).
    sidebar: {
      label: "Sections du projet",
      // Project switcher at the top of the sidebar (Figma "PDS OS", 47:12056).
      switcher: {
        open: (title: string) => `${title} — changer de projet`,
        search: "Rechercher un projet",
        placeholder: "Rechercher…",
        noResult: (query: string) => `Aucun projet pour « ${query} »`,
        loading: "Chargement des projets…",
        error: "Les projets n'ont pas pu être chargés.",
        all: "Tous les projets",
      },
      groups: {
        workflows: "Workflows",
        steering: "Pilotage",
      },
      overview: "Vue d'ensemble",
      // A collective's titles, by title (each with its journeys) or by
      // artist (Maël 25/11/2026); no entry for any other project.
      tracks: "Titres",
      // A collective's releases (lot 13).
      releases: "Sorties",
      // Its titles' Plans de sortie (lot 14).
      releasePlans: "Plans de sortie",
      framing: "Cadrage",
      master: "Master",
      legal: "Juridique",
      marketing: "Marketing",
      distribution: "Distribution",
      // Why a listed section is closed to this viewer.
      restricted: "Réservé à la direction et aux chefs de projet",
      work: "Travail",
      calls: "Notes",
      sessions: "Sessions studio",
      team: "Équipe",
      deliverables: "Livrables",
      files: "Fichiers",
      planning: "Planning",
      budget: "Budget",
      validations: "Validations",
    },
    // The project's pages read again after a change (JUR-12 / JUR-28).
    live: { updating: "Mise à jour…" },
    legalSteps: {
      label: "Étapes juridiques",
      soon: "Bientôt disponible",
      // The overview's two chevrons (« inventory », « plan »): the Dossier,
      // then its démarches (one model for every project since 04/12/2026:
      // no État des lieux, Cadrage juridique nor Plan d'action any more).
      inventory: "Dossier",
      framing: "Questions",
      confirmation: "Confirmation",
      plan: "Démarches",
      tracking: "Suivi",
      // The branches' pages, each opened from an action of the plan.
      branches: {
        forms: "Fiches de renseignements",
        contracts: "Contrats",
        splits: "Répartitions",
        // « Accords » named both the clearances and the contracts (ticket
        // Juridique 01 calls the contracts « Accords »): the clearance of an
        // element taken from another work is an « Autorisation » on screen (JUR-09).
        clearances: "Autorisations",
        formalities: "SACEM",
      },
    },
    // Le workflow Marketing (ticket « Architecture globale », § 4) : une
    // organisation, pas une séquence ; chaque étape s'ouvre dès que sa page
    // existe et que ses prérequis réels sont là (lib/ui/marketing-steps.ts).
    // La Distribution (ticket « Distribution ») : cinq étapes, du contrôle
    // des sources à la clôture (lib/ui/distribution-steps.ts).
    distributionSteps: {
      label: "Étapes de la Distribution",
      prepare: "Préparation",
      dossier: "Dossier",
      tracking: "Suivi",
      online: "Plateformes",
      closure: "Clôture",
    },
    marketingSteps: {
      label: "Étapes du Marketing",
      strategy: "Stratégie",
      conception: "Conception",
      production: "Production",
      activations: "Activations",
      review: "Suivi & bilan",
      soon: "Pas encore de page",
      strategyLocked:
        "Démarre au lancement du plan du projet, après le Cadrage",
    },
    notFoundTitle: "Projet introuvable",
    notFoundBody: "Ce projet n'existe pas ou vous n'y avez pas accès.",
    readOnly:
      "Lecture seule : seul le chef de projet responsable modifie ce projet.",
    readOnlyDesign:
      "Seul le chef de projet responsable écrit le Dossier et relit les versions ; l'équipe créative y dépose les siennes.",
    // How a project moves on (ProjectJourney): one model of progress.
    journey: {
      title: "Comment avance un projet",
      framing: {
        title: "Cadrage",
        body: "Le chef de projet cadre le projet avec PO, puis la direction valide le Brief.",
      },
      plan: {
        title: "Plan du projet",
        body: "Ici, sur la Vue d'ensemble, une fois le Brief validé : il lance les workflows utiles.",
      },
      workflows: {
        title: "Workflows",
        body: "Master, Juridique, Marketing et Distribution, menés en parallèle, chacun avec ses étapes.",
      },
    },
    overview: {
      facts: "Informations",
      artist: "Artiste",
      type: "Type",
      masters: "Titres rattachés",
      noMasters: "Aucun titre rattaché.",
      budget: "Budget prévisionnel",
      priority: "Priorité",
      initialContext: "Contexte initial",
      notProvided: "non renseigné",
      owner: "Responsable",
      noOwner: "Non défini",
      createdAt: "Créé le",
      currentStage: "Où en est le projet",
      stages: "Étapes",
      changedAt: "Mis à jour le",
      // Sections without a tab of their own, when the project uses tabs.
      moreSections: "Aussi dans ce projet",
    },
  },
  // The top band of a page (SectionTopbar): where one is, and the switcher
  // of a record opened from a list (Sacha 24/11/2026).
  topbar: {
    crumb: "Fil d'Ariane",
    switcher: {
      open: (name: string) => `${name} — changer`,
      placeholder: "Rechercher…",
      noResult: (query: string) => `Rien pour « ${query} »`,
      loading: "Chargement…",
      error: "La liste n'a pas pu être chargée.",
      search: {
        budget: "Rechercher un budget",
        deal: "Rechercher un deal",
        contract: "Rechercher un contrat",
        contact: "Rechercher un contact",
        list: "Rechercher une liste",
        artist: "Rechercher un artiste",
        master: "Rechercher un titre",
        demo: "Rechercher une maquette",
        selection: "Rechercher une sélection",
      },
      all: {
        budget: "Tous les budgets",
        deal: "Tous les deals",
        contract: "Tous les contrats",
        contact: "Tout le Réseau",
        list: "Toutes les listes",
        artist: "Tous les artistes",
        master: "Tout le catalogue",
        demo: "Toutes les maquettes",
        selection: "Toutes les sélections",
      },
    },
  },
  // The app's ⌘K search (components/shell/app-search.tsx), at the top of the
  // main sidebar since 24/11/2026.
  appSearch: {
    open: "Rechercher…",
    placeholder: "Rechercher une page, un projet, un artiste, un titre…",
    label: "Rechercher dans PDS OS",
    close: "Fermer la recherche",
    loading: "Recherche…",
    error: "La recherche n'a pas pu être chargée.",
    none: (query: string) => `Rien ne correspond à « ${query} ».`,
    groups: {
      page: "Pages",
      project: "Projets",
      artist: "Artistes",
      master: "Catalogue",
      contact: "Réseau",
      contract: "Contrats",
      deal: "Deals",
      call: "Calls",
      session: "Sessions studio",
      // Finance's records, for who reads Finance (30/11/2026).
      envelope: "Budgets",
      spend: "Dépenses",
      income: "Entrées",
      proof: "Justificatifs",
      transaction: "Opérations bancaires",
      action: "Créer",
    },
    untitled: "Sans titre",
    session: "Session studio",
    keys: { move: "pour choisir", open: "pour ouvrir" },
  },
  // The shell's « + » (components/shell/quick-create/, 27/11/2026): the
  // creations open from any page, also in the ⌘K's « Créer » group.
  quickCreate: {
    open: "Créer",
    actions: {
      conversation: "Nouvelle conversation",
      mail: "Écrire un mail",
      expense: "Ajouter une dépense",
      call: "Nouvelle réunion",
      note: "Nouvelle note",
      contact: "Nouveau contact",
      deal: "Nouveau deal",
    },
  },
} as const;
