/** Réseau › Listes: lists of contacts (Ibé, 18/11/2026). */
export const networkLists = {
  title: "Listes",
  open: "Listes",
  back: "Listes",
  backToNetwork: "Réseau",
  views: {
    label: "Filtrer les listes",
    all: "Toutes",
    mine: "Pour moi",
    shared: "Partagées",
  },
  columns: {
    name: "Liste",
    people: "Personnes",
    replied: "Suivi",
    state: "État",
    owner: "Par",
  },
  you: "Vous",
  peopleCount: (n: number) => (n === 1 ? "1 personne" : `${n} personnes`),
  repliedCount: (replied: number, total: number) => `${replied} sur ${total}`,
  // « Mes listes »: what is left to do, else how many answered.
  followCount: (toContact: number, replied: number, total: number) =>
    toContact > 0
      ? `${toContact} à contacter`
      : `${replied} sur ${total} ont répondu`,
  // Three names under a list's name, the others counted.
  names: (names: string[], more: number) =>
    more > 0 ? `${names.join(", ")} et ${more} autres` : names.join(", "),
  // A list's state, beside its name.
  states: {
    private: "Pour moi",
    toValidate: "À valider",
    validated: "Validée",
  },
  // Each person's follow-up (Ibé, 30/11/2026).
  replies: {
    to_contact: "À contacter",
    contacted: "Contacté",
    replied: "A répondu",
  },
  replyToggle: (name: string, next: string) => `${name} : marquer « ${next} »`,
  replyDone: {
    to_contact: "Remis « À contacter »",
    contacted: "Marqué « Contacté »",
    replied: "Marqué « A répondu »",
  },
  // The follow-up filter of a list's page (?suivi=), each with its count.
  follow: {
    label: "Filtrer par suivi",
    all: "Tous",
    to_contact: "À contacter",
    contacted: "Contactés",
    replied: "Ont répondu",
    empty: {
      to_contact: "Tout le monde a été contacté.",
      contacted: "Personne n'attend de réponse.",
      replied: "Personne n'a encore répondu.",
    },
    undo: "Annuler",
    // « Vous · 02/12 » under a person's state: who contacted her, and when.
    byTitle: (name: string) => `Contacté par ${name}`,
  },
  empty: {
    all: {
      title: "Aucune liste",
      body: "Dans le Réseau, cochez des personnes puis « Ajouter à une liste ».",
    },
    mine: {
      title: "Aucune liste pour vous seul",
      body: "Une liste que vous ne partagez pas reste ici.",
    },
    shared: {
      title: "Aucune liste partagée",
      body: "Une liste partagée avec l'équipe se retrouve ici.",
    },
    people: {
      title: "Personne dans cette liste",
      body: "Ajoutez des personnes du Réseau.",
      readOnly: "Les personnes ajoutées s'afficheront ici.",
    },
  },
  search: {
    label: "Rechercher dans la liste",
    placeholder: "Nom, métier…",
    noResult: (query: string) => `Personne ne correspond à « ${query} ».`,
  },
  people: {
    name: "Personne",
    contact: "Contact",
    reply: "Suivi",
    manager: (name: string) => `manager : ${name}`,
    deal: "Deal",
    createDeal: "Créer un deal",
    menu: (name: string) => `Actions pour ${name}`,
    remove: "Retirer de la liste",
    removed: "Retiré de la liste",
  },
  new: {
    button: "Nouvelle liste",
    title: "Nouvelle liste",
    name: "Nom de la liste",
    namePlaceholder: "Médias pour Jay, campagne d'influence…",
    nameRequired: "Donnez un nom à la liste.",
    share: "Partager avec l'équipe",
    shareHint: "Sinon, elle reste visible par vous seul.",
    submit: "Créer la liste",
    done: "Liste créée",
    removeContact: (name: string) => `Retirer ${name} de la liste`,
  },
  // The people of a form (« Nouvelle liste », a move, what PO prepares):
  // searched in the Réseau, each one a pill.
  pick: {
    label: "Personnes",
    placeholder: "Rechercher dans le Réseau",
    noResult: (query: string) =>
      `Personne ne s'appelle « ${query} » dans le Réseau.`,
    allIn: "Tout le Réseau est déjà choisi.",
    create: "Créer un contact",
    createNamed: (query: string) => `Créer « ${query} » dans le Réseau`,
    remove: (name: string) => `Retirer ${name}`,
    required: "Choisissez au moins une personne.",
  },
  addTo: {
    button: "Ajouter à une liste",
    title: (n: number) =>
      n === 1
        ? "Ajouter 1 personne à une liste"
        : `Ajouter ${n} personnes à une liste`,
    description: "Une liste existante ou une nouvelle.",
    list: "Liste",
    placeholder: "Choisir une liste",
    newList: "Nouvelle liste",
    listRequired: "Choisissez une liste.",
    submit: "Ajouter",
    done: (n: number, list: string) =>
      n === 0
        ? `Déjà tous dans « ${list} »`
        : n === 1
          ? `1 personne ajoutée à « ${list} »`
          : `${n} personnes ajoutées à « ${list} »`,
  },
  // The ticked people of a list: to another list, or out of this one.
  move: {
    button: "Déplacer",
    title: "Déplacer vers une autre liste",
    list: "Vers la liste",
    submit: "Déplacer",
    done: (n: number, list: string) =>
      n === 0
        ? "Ces personnes ne sont plus dans la liste"
        : n === 1
          ? `1 personne déplacée dans « ${list} »`
          : `${n} personnes déplacées dans « ${list} »`,
  },
  removePeople: {
    button: "Retirer de la liste",
    title: (n: number) =>
      n === 1
        ? "Retirer 1 personne de la liste ?"
        : `Retirer ${n} personnes de la liste ?`,
    from: (list: string) => `Retirer de « ${list} »`,
    body: "Elles restent dans le Réseau. Leur suivi dans cette liste est perdu.",
    submit: "Retirer",
    pending: "Retrait…",
    cancel: "Annuler",
    done: (n: number) =>
      n === 0
        ? "Ces personnes ne sont plus dans la liste"
        : n === 1
          ? "1 personne retirée de la liste"
          : `${n} personnes retirées de la liste`,
  },
  addPeople: {
    button: "Ajouter des personnes",
    title: "Ajouter des personnes",
    description: "Chaque personne choisie est ajoutée tout de suite.",
    label: "Rechercher dans le Réseau",
    placeholder: "Nom, métier…",
    noResult: (query: string) =>
      `Personne ne s'appelle « ${query} » dans le Réseau.`,
    allIn: "Tout le Réseau est déjà dans la liste.",
    create: "Créer un contact",
    createNamed: (query: string) => `Créer « ${query} » dans le Réseau`,
    added: (name: string) => `${name} ajouté à la liste`,
    close: "Terminé",
  },
  validate: {
    button: "Valider la liste",
    done: "Liste validée",
    undo: "Retirer la validation",
    undone: "Validation retirée",
  },
  share: {
    on: "Partager avec l'équipe",
    onDone: "Liste partagée avec l'équipe",
    off: "Garder pour moi",
    offDone: "Liste gardée pour vous",
  },
  rename: {
    action: "Renommer",
    title: "Renommer la liste",
    description: "Le nouveau nom s'affiche pour tous ceux qui la voient.",
    submit: "Renommer",
    done: "Liste renommée",
  },
  remove: {
    action: "Supprimer la liste",
    title: (name: string) => `Supprimer « ${name} » ?`,
    body: "La liste disparaît. Ses personnes restent dans le Réseau.",
    confirm: "Supprimer",
    pending: "Suppression…",
    cancel: "Annuler",
    done: "Liste supprimée",
  },
  // « Contacter » from a list (ticket « Réseau en dossiers », decision 7):
  // one e-mail per person, « {prénom} » filled by the code.
  contact: {
    button: "Contacter",
    buttonCount: (n: number) => `Contacter (${n})`,
    rowLabel: (name: string) => `Contacter ${name}`,
    title: (n: number, name: string | null) =>
      n > 1
        ? `Écrire à ${n} personnes`
        : name
          ? `Écrire à ${name}`
          : "Contacter",
    to: "À",
    separate: "Un mail par personne. Personne ne voit les autres.",
    via: (name: string) => `Écrire à ${name} ou à son manager`,
    viaManager: "Son manager",
    managerOf: (artist: string) => `manager de ${artist}`,
    remove: (name: string) => `Retirer ${name}`,
    subject: "Objet",
    subjectMissing: "Écrivez l'objet du mail.",
    message: "Message",
    messageMissing: "Écrivez le message.",
    defaultSubject: "PDS Records",
    defaultMessage:
      "Bonjour {prénom},\n\nOn aimerait beaucoup travailler avec toi chez PDS Records. Tu aurais dix minutes cette semaine pour en parler ?",
    preview: "Aperçu",
    previewFor: "Aperçu pour",
    noAddress: "Sans adresse e-mail",
    nobodyByMail: "Aucune de ces personnes n'a d'adresse e-mail.",
    noCoordinates: "Aucune coordonnée",
    mark: "Marquer « Contacté »",
    markLabel: (name: string) => `Marquer « Contacté » : ${name}`,
    marked: (name: string) => `${name} : contacté`,
    send: "Envoyer",
    sendCount: (n: number) => `Envoyer ${n} mails`,
    sending: "Envoi…",
    missing: (n: number) =>
      n === 1 ? "Il manque 1 champ." : `Il manque ${n} champs.`,
    sent: (n: number) => (n === 1 ? "1 mail envoyé" : `${n} mails envoyés`),
    notSent: (names: string[]) => `Non envoyé : ${names.join(", ")}`,
    already: (names: string[]) => `Déjà contacté : ${names.join(", ")}`,
    notMarked: (names: string[]) =>
      `Suivi à mettre à jour à la main : ${names.join(", ")}`,
    errors: {
      invalid: "Le mail n'est pas valide : vérifiez l'objet et le message.",
      tooMany: (max: number) => `${max} personnes au plus par envoi.`,
      disabled:
        "La boîte de PDS OS n'est pas branchée : aucun mail n'est parti.",
      noneSent: "Aucun mail n'est parti.",
      nobody: "Plus personne à contacter dans cette sélection.",
    },
  },
  listMenu: "Actions de la liste",
  createProject: "Créer un projet",
  project: {
    title: "Nouveau projet",
    subtitle: (list: string) => `Depuis la liste « ${list} »`,
    // People of the list who are not artists of the Catalogue: a project
    // takes artists of the Catalogue only.
    notInCatalog: (names: string[]) =>
      names.length === 1
        ? `${names[0]} n'est pas au Catalogue : non repris dans le projet.`
        : `${names.join(", ")} ne sont pas au Catalogue : non repris dans le projet.`,
  },
  loadError: "Les listes n'ont pas pu être chargées. Rechargez la page.",
  errors: {
    failed: "La liste n'a pas pu être enregistrée. Réessayez.",
    notFound: "Cette liste n'existe plus ou ne vous est pas visible.",
    nameRequired: "Donnez un nom à la liste.",
    nameTooLong: "Le nom tient en 120 caractères.",
    contactNotFound: "Une des personnes n'est plus dans le Réseau.",
    notInList: "Cette personne n'est plus dans la liste.",
    notShared: "Seule une liste partagée avec l'équipe se valide.",
    forbidden: "Vous ne pouvez pas modifier cette liste.",
    sameList: "Choisissez une autre liste que celle-ci.",
  },
};
