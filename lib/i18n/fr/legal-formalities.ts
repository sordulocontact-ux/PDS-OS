// Formalités (ticket Juridique 06): the SACEM 725 bulletin of a title, from
// the data PDS OS already holds to the proof of its registration.
import { de } from "@/lib/utils/french";

export const legalFormalities = {
  definitions: {
    SACEM_725_EDITED_WORK: "Bulletin SACEM 725 · œuvre éditée",
  } as Record<string, string>,
  uneditedWork: "Bulletin SACEM 725 · œuvre non éditée",
  // What an action changed, said once it succeeded (JUR-28).
  transitions: {
    generated: "Bulletin généré : à faire signer par chaque signataire.",
    signed: (signer: string) => `Signature ${de(signer)} enregistrée.`,
    partial:
      "Déclaration partielle enregistrée : le bulletin peut être déposé.",
    submit:
      "Dépôt enregistré : en attente de la réponse de la SACEM, à saisir avec « Enregistrer le résultat ».",
    processing: "Marquée en traitement par la SACEM.",
    correction:
      "Correction demandée : les champs concernés sont rouverts dans le dossier.",
    complete: "Enregistrée par la SACEM : la déclaration est terminée.",
    reject: "Rejet enregistré : préparez une nouvelle déclaration.",
    restart:
      "Nouvelle déclaration : le dossier est rouvert, rien n'est effacé.",
  },
  statuses: {
    none: "Pas encore ouverte",
    collecting_data: "Données à compléter",
    ready_to_generate: "Prête à générer",
    document_ready: "Bulletin généré",
    signatures_pending: "Signatures en cours",
    ready_to_submit: "Prête à déposer",
    submitted: "Déposée",
    processing: "En traitement",
    completed: "Enregistrée",
    action_required: "Correction demandée",
    rejected: "Rejetée",
  } as Record<string, string>,
  genrePlaceholder: "Choisir un genre",
  // JUR-02: the bulletin in five numbered sections.
  sections: {
    work: "1. Œuvre",
    creators: "2. Créateurs",
    publishers: "3. Éditeurs",
    sharing: "4. Répartition",
    exploitation: "5. Exploitation",
  } as Record<string, string>,
  fields: {
    title: "Titre",
    subtitle: "Sous-titre",
    genre: "Genre",
    duration: "Durée",
    group_name: "Nom du groupe",
    iswc: "ISWC",
    performers: "Interprètes",
    first_exploitation: "Date de la première exploitation",
    first_exploitation_place: "Lieu ou diffuseur / exploitant",
    territories: "Territoires cédés",
    arrangement: "Arrangement",
    creators: "Participants",
    publishers: "Éditeur musical",
    phono_split: "Parts Phono entre catégories",
    dep_dr: "Partage des DEP et DR",
    publishing_contract: "Contrat d'édition",
  } as Record<string, string>,
  notes: {
    duration:
      "Seulement la durée du master final, jamais celle d'un brouillon.",
    first_exploitation:
      "Proposée depuis la date de sortie prévue : confirmez-la, ou corrigez-la si l'œuvre a été exploitée avant.",
    iswc: "Seulement s'il est déjà connu : jamais inventé.",
    territories: "« Monde », ou les territoires exacts de la cession.",
    dep_dr:
      "DEP : droits d'exécution publique (radio, télé, concerts, lieux publics). DR : droits de reproduction (disques, streaming). Les catégories (auteurs, compositeurs, éditeurs) et la part de chacune restent celles du Règlement général de la SACEM : seul le partage entre les personnes d'une même catégorie se choisit. Un choix explicite, jamais déduit.",
    creators:
      "Chaque personne qui a écrit, composé ou interprété le titre, choisie dans le Réseau : son identité et son IPI viennent de sa fiche. Dites ses rôles ; les parts se répartissent ensuite par catégorie, en « 4. Répartition ». Cinq créateurs au plus sur le bulletin.",
  } as Record<string, string>,
  sources: {
    toVerify: "À vérifier",
  },
  // A participant's roles (retour d'Ibé du 02/11/2026).
  roles: {
    placeholder: "Choisir ses rôles",
    legend: "Rôle dans l'œuvre",
    author: "Auteur · paroles",
    composer: "Compositeur · musique",
    arranger: "Arrangeur",
    adapter: "Adaptateur",
    performer: "Interprète uniquement",
    mainArtist: "Artiste principal",
    confirmed: "Rôle confirmé",
  },
  qualities: {
    author: "Auteur",
    composer: "Compositeur",
    arranger: "Arrangeur",
    adapter: "Adaptateur",
  },
  // Rubrique D of the bulletin: two choices, each said in full, never a
  // sigle alone (spécification PDS du 15/12/2026 § 6, « UX recommandée »).
  depDrChoices: {
    follow_phono: {
      label: "Comme les parts Phono",
      hint: "Les catégories réglementaires restent conservées : seul le partage entre les personnes d'une même catégorie suit leurs parts Phono.",
    },
    statutory: {
      label: "À parts égales",
      hint: "Les catégories réglementaires restent conservées : chaque personne d'une catégorie reçoit la même part, quelles que soient ses parts Phono.",
    },
  },
  // JUR-23: what the rubrique D does to the DEP and DR, computed by the code.
  // « 4. Répartition »: each category shared on its own.
  categories: {
    // Nobody holds a category yet (no role chosen, no publisher).
    nobody:
      "Les parts se répartissent ici dès qu'un participant a un rôle ou qu'un éditeur est ajouté.",
    names: {
      author: "Auteur",
      composer: "Compositeur",
      publisher: "Éditeur",
    },
    total: (total: string) => `Total : ${total} sur 100 %`,
    equal: "Parts égales",
  },
  sharing: {
    // Behind the ⓘ of « Partage des DEP et DR » (proto v3, 21/12/2026).
    info: "DEP : radio, télé, concerts, lieux publics. DR : disques, streaming. La part de chaque catégorie suit le Règlement général de la SACEM ; seul le partage entre les personnes d'une même catégorie se choisit. Résultat calculé par PDS OS, à vérifier avant le dépôt.",
    // JUR-02: computed by the code, checked by a person (how it is computed
    // stays in the ⓘ of the title: nothing for the machine here).
    toCheck: "À vérifier ligne par ligne avant de cocher",
    title: "Aperçu des DEP et DR",
    columns: {
      name: "Ayant droit",
      category: "Catégorie",
      phono: "Phono",
      dep: "DEP",
      dr: "DR",
    },
    publisher: "Éditeur",
    notComputed: "Non calculé",
    effect: (name: string, kind: string, before: string, after: string) =>
      `${name} : ${kind} ${before} → ${after}`,
    effectIntro: "Avec l'autre choix :",
    rule: (source: string) => `Règle : ${source}.`,
    confirm:
      "Résultat calculé par PDS OS, à confirmer par la personne responsable avant le dépôt. Il ne prouve pas la conformité des contrats.",
    alerts: {
      phono_total: (total: string) =>
        `Total Phono à ${total} : une catégorie n'est pas encore répartie à 100 %.`,
      empty_category: (category: string) =>
        `Aucun ${category} : sa part des DEP et DR reste sans ayant droit.`,
      not_covered: (name: string, quality: string) =>
        `${name} (${quality}) : la règle V1 ne calcule pas cette catégorie, à confirmer avec le référent juridique.`,
      unknown_rule: "La règle enregistrée avec ce dossier n'est plus connue.",
    },
    categories: {
      author: "auteur",
      composer: "compositeur",
      publisher: "éditeur",
    },
  },
  arrangementSegments: {
    all: "Toutes les exploitations",
    specific: "Certaines exploitations",
  },
  arrangementScopes: {
    all: "Autorisé pour toutes les exploitations",
    specific: "Autorisé pour certaines exploitations déterminées",
  },
  creator: {
    person: "Participant",
    lastName: "Nom",
    firstName: "Prénom",
    pseudonym: "Pseudonyme",
    ipi: "IPI / COAD",
    signs: "Signe le bulletin",
    add: "Ajouter un participant",
    remove: "Retirer",
  },
  publisher: {
    none: "Aucun éditeur musical",
    change: "Changer",
    labelWarning:
      "Cette structure est au Réseau comme label, producteur, studio ou distributeur, pas comme éditeur : vérifiez qu'elle édite bien l'œuvre, ou ajoutez-lui le rôle Éditeur dans le Réseau.",
    person: "Éditeur",
    inSplit: "Éditeur de la répartition",
    name: "Dénomination",
    ipi: "IPI / COAD",
    add: "Ajouter un éditeur",
    // JUR-22 / JUR-25: whom it publishes, under which contract.
    represents: "Éditeur de",
    noCreator: "Ajoutez d'abord les créateurs du bulletin.",
    creatorAt: (position: number) => `Créateur ${position}`,
    contract: "Contrat d'édition qui fonde ce lien",
    toObtain: "À obtenir",
  },
  contract: {
    provided: "La copie du contrat d'édition est jointe",
    rubricG: "Date du contrat de cession et d'édition (rubrique G)",
  },
  missing: {
    title: "Le titre",
    title_provisional: "Le nom définitif du titre",
    author_missing: "Un auteur (ou le titre marqué « Instrumental »)",
    composer_missing: "Un compositeur",
    duration: "La durée du master final",
    creators: "Au moins un créateur",
    creators_max: "Cinq créateurs au plus sur le bulletin",
    publishers_max: "Trois éditeurs au plus",
    creator_name: (i: string) => `Le nom du créateur ${i}`,
    creator_role: (i: string) => `Le rôle du participant ${i}`,
    main_artist_role: (i: string) =>
      `La confirmation du rôle de l'artiste principal (participant ${i})`,
    creator_share: (i: string) => `Les parts du participant ${i}`,
    author_total: "Une part Auteur répartie à 100 %",
    composer_total: "Une part Compositeur répartie à 100 %",
    publisher_total: "Une part Éditeur répartie à 100 %",
    publishers_choice: "Un éditeur musical, ou « Aucun éditeur musical »",
    publisher_label: (i: string) =>
      `L'éditeur ${i} : un label ou un producteur n'est pas un éditeur musical`,
    phono_split: "Des parts Phono entre catégories qui font 100 %",
    genre: "Le genre de l'œuvre",
    creator_first: (i: string) => `Le prénom ou le pseudonyme du créateur ${i}`,
    publisher_name: (i: string) => `La dénomination de l'éditeur ${i}`,
    publisher_link: (i: string) => `Les créateurs que publie l'éditeur ${i}`,
    dep_dr: "Le partage des DEP et DR",
    dep_dr_check: "La vérification des parts DEP et DR",
    first_exploitation: "La date de la première exploitation",
    arrangement: "La portée de l'autorisation d'arrangement",
    publishing_contract: "Le contrat d'édition (seuls les éditeurs signent)",
    rubric_g: "La date du contrat d'édition (copie non jointe, rubrique G)",
    borrowing: (work: string) => `L'autorisation d'utilisation de « ${work} »`,
    // Spécification PDS du 15/12/2026 § 9: the title's Répartition
    // confirmed by every rightholder of its version.
    split_unconfirmed: (awaited: string) =>
      `La Répartition confirmée par tous les ayants droit : ${awaited === "1" ? "1 réponse attendue" : `${awaited} réponses attendues`}`,
    split_disputed:
      "La Répartition confirmée par tous les ayants droit : elle est contestée, à corriger puis renvoyer",
    to_verify: (field: string) => `À vérifier : ${field}`,
  },
  // Said under the field that misses, once « Valider le dossier » is tried.
  fieldErrors: {
    title: "Obligatoire sur le bulletin.",
    title_provisional:
      "Titre provisoire : nommez-le avant la version à signer.",
    author_missing:
      "Aucun auteur : sa part des DEP et DR resterait sans ayant droit. Ajoutez un auteur, ou cochez « Instrumental » sur le titre.",
    composer_missing:
      "Aucun compositeur : sa part des DEP et DR resterait sans ayant droit.",
    nameTitle: "Nommer le titre",
    markInstrumental: "Ouvrir les crédits du titre",
    duration: "Donnez la durée.",
    creators: "Le bulletin nomme au moins un auteur ou un compositeur.",
    creator_name: "Le nom civil est obligatoire pour la SACEM.",
    genre: "Choisissez un genre.",
    first_exploitation: "Donnez la date de la première exploitation.",
    dep_dr_check:
      "Vérifiez les parts DEP et DR calculées par le code, puis cochez la case.",
    creator_first:
      "Donnez le prénom, ou le pseudonyme sous lequel la personne est déclarée.",
    publisher_name:
      "La dénomination de la société d'édition, telle qu'elle est déclarée à la SACEM.",
    publisher_link:
      "Cochez le ou les créateurs dont cet éditeur publie la part (coédition : plusieurs éditeurs pour un créateur).",
    creator_role:
      "Dites ce qu'il a fait : auteur, compositeur, arrangeur, adaptateur, ou interprète uniquement.",
    main_artist_role:
      "Confirmez le rôle de l'artiste principal : il n'est pas auteur d'office.",
    category_total:
      "Les parts de cette catégorie doivent faire exactement 100 %.",
    publishers_choice:
      "Ajoutez l'éditeur musical, ou dites qu'il n'y en a pas.",
    publisher_label:
      "Un label ou un producteur n'est pas un éditeur musical : choisissez l'éditeur de l'œuvre, ou ajoutez-lui le rôle Éditeur dans le Réseau.",
    phono_split:
      "Donnez une part à chaque catégorie présente, aucune aux autres, pour un total de 100 %.",
    dep_dr: "Choisissez un partage.",
    arrangement:
      "Un arrangeur est crédité : dites pour quelles exploitations l'arrangement est autorisé.",
    publishing_contract:
      "Seuls les éditeurs signent : la copie du contrat d'édition est obligatoire.",
    rubric_g:
      "Sans copie du contrat d'édition, donnez la date du contrat (rubrique G).",
    to_verify: "Valeur rouverte par la SACEM : vérifiez-la.",
  },
  page: {
    title: "SACEM",
    description:
      "Le bulletin SACEM 725 (œuvre éditée) de chaque titre : PDS OS remplit ce qu'il sait avec sa source, vous complétez et validez, puis signatures, dépôt et preuve. Déposé n'est pas enregistré.",
    empty: "Aucun titre dans ce projet.",
    open: "Ouvrir la formalité",
    validating: "Validation…",
    // The dossier saves itself as it is filled (Sacha, 10/11/2026).
    autosave: {
      saving: "Enregistrement…",
      saved: "Modifications enregistrées",
      failed: "Modifications non enregistrées : vérifiez la connexion.",
    },
    invalid: (n: number) =>
      n === 1
        ? "Dossier enregistré, mais une information manque : elle est en rouge."
        : `Dossier enregistré, mais ${n} informations manquent : elles sont en rouge.`,
    openClearances: "Ouvrir l'autorisation",
    openSplit: "Ouvrir la Répartition",
    // Its line in « 4. Répartition » (spec PDS du 15/12/2026 § 9).
    split: "Répartition du titre",
    splitAwaited: (awaited: string) =>
      `À faire confirmer par tous les ayants droit : ${awaited === "1" ? "1 réponse attendue" : `${awaited} réponses attendues`}`,
    splitDisputed: "Contestée : à corriger, puis à renvoyer pour validation",
    borrowings: "Œuvre préexistante",
    noBorrowing: "Aucune",
    generate: "Générer le bulletin",
    version: (n: number) => `Version ${n}`,
    export: "Exporter en PDF",
    signatures: "Signatures",
    publisherRole: "Éditeur",
    // Who signs, and what the proof is (JUR-26).
    sign: (signer: string) => `Enregistrer la signature ${de(signer)}`,
    signed: (date: string) => `Signé le ${date}`,
    partial: "Déclaration partielle",
    partialReason: "Pourquoi certaines signatures manquent",
    partialDone: (reason: string) => `Déclaration partielle : ${reason}`,
    submit: "Enregistrer le dépôt",
    submitFile: "Accusé de dépôt (PDF)",
    submitProof: "Note",
    proofHint: "Un PDF de 20 Mo au plus.",
    proofChosen: (name: string) => `Fichier choisi : ${name}`,
    proofMissing: "Joignez le PDF : c'est la preuve.",
    // JUR-03: the SACEM's answer, one of three, each with its proof.
    answer: "Enregistrer la réponse de la SACEM",
    outcome: "Réponse",
    outcomes: {
      registered: "Enregistrée",
      fix: "À corriger",
      rejected: "Rejetée",
    },
    completeFile:
      "Preuve de l'enregistrement (e-mail ou relevé de la SACEM, en PDF)",
    externalIdMissing: "L'identifiant SACEM de l'œuvre est obligatoire.",
    rejectReason: "Motif du rejet",
    rejected: (date: string, reason: string) =>
      `Rejetée par la SACEM le ${date} : « ${reason} »`,
    restart: "Préparer une nouvelle déclaration",
    processing: "Marquer en traitement",
    correction: "Correction demandée",
    correctionFields: "Champs à corriger",
    correctionNote: "Ce que demande la SACEM",
    reopened: (fields: string) => `Rouverts par la correction : ${fields}`,
    complete: "Enregistrer le résultat",
    externalId: "Identifiant SACEM de l'œuvre",
    iswc: "ISWC reçu",
    completed: (date: string) => `Enregistrée le ${date}`,
    confirm: "Enregistrer",
    cancel: "Annuler",
  },
  errors: {
    missing: (items: string) => `Il manque : ${items}.`,
    whereShares: "Répartition",
    wherePeople: "bulletin, Participants et parts",
    whereClearances: "Autorisations",
    whereBulletin: "bulletin",
    proof: "Joignez la preuve.",
    proofFile: "Joignez la preuve en PDF.",
    externalId: "L'identifiant SACEM de l'œuvre est obligatoire.",
    reason: "Dites pourquoi.",
    notReady: "Le dossier n'est pas prêt pour cette étape.",
    iswc: "L'ISWC s'écrit T suivi de 10 chiffres.",
    closed: "Cette formalité est close.",
    failed: "L'action n'a pas pu être faite. Réessayez.",
    pdf: "Le PDF n'a pas pu être préparé. Réessayez.",
  },
} as const;
