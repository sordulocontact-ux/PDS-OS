// The démarches of the Juridique as steps of its journey (proto « Projet
// complet », juridique-v2.html): their titles, why, what is expected now,
// what a done one gave, and « Prêt pour la sortie ». Words of the proto.

import { contracts } from "@/lib/i18n/fr/contracts";

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
// « de » elides before a vowel: « Fiche d'Owen Delacroix ».
const de = (name: string) =>
  /^[aeiouyàâéèêëîïôûüh]/i.test(name) ? `d'${name}` : `de ${name}`;
// « 1 fiche », « 3 fiches ».
const n = (count: number, one: string, many: string) =>
  `${count} ${count > 1 ? many : one}`;

export const legalDemarches = {
  // A démarche's responsible and due date (DemarcheOwner).
  launched: {
    due: (day: string) => `avant le ${day}`,
    state: { overdue: "Échéance dépassée" },
  },
  // From a contract's value to the person's fiche, and back (JUR-10).
  backToContract: "Retour au contrat",
  groups: {
    dossier: "Dossier",
    // The Dossier folded once its four steps are done (Ibé, 30/11/2026).
    dossierDone: "Dossier · fait",
    tracking: "Suivi",
    proposed: "Suivi · démarches proposées",
    release: "Sortie",
    // A collective (Ibé, 18/11/2026): what is the whole project's, then one
    // group per title (« Néons · Jay »), the abandoned ones last.
    project: "Projet",
    titleWith: (title: string, artists: string) => `${title} · ${artists}`,
    abandoned: (label: string) => `${label} (abandonné)`,
    abandonedState: "Abandonné",
    // Folded in the journey (PDS MIC 3, 06): what waits for another step,
    // and what is done.
    later: (count: number) => `Plus tard · ${count}`,
    finished: (count: number) => `Faites · ${count}`,
    struck: (count: number) => `Abandonnées · ${count}`,
  },
  // In a title's group of a collective, the title is not said again.
  inTitle: {
    split: "Répartition de l'édition",
    sacem: "Déclaration SACEM",
    sacemDecide: "Décision SACEM",
  },
  // A collective's title not in the Catalogue yet (§ 3.6 of Ibé's 18/11).
  attach: {
    // « le titre » goes without saying in a title's row (Sacha, 27/11/2026).
    title: "Rattacher au Catalogue",
    // One question, its two real answers (Sacha, 28/11/2026: two stacked
    // forms read as two things to fill).
    question: "Ce titre est-il déjà au Catalogue ?",
    inCatalogue: "Oui, il y est",
    inCatalogueHint: "Vous le choisissez dans le Catalogue.",
    audio: "Non, pas encore",
    audioHint:
      "Vous déposez son audio : le titre est créé au Catalogue sous un nom provisoire.",
    drop: "Déposer l'audio du titre",
    // « Non, pas encore », one screen: the name (optional, no « * »), the
    // audio (required), its state, then one button.
    nameLabel: "Nom du titre",
    nameHint: "Sans nom, le titre reste « à nommer ».",
    audioLabel: "Audio du titre",
    stateLabel: "État de l'audio",
    replace: "Remplacer le fichier",
    audioMissing: "Déposez l'audio du titre pour le créer au Catalogue.",
    submit: "Ajouter au Catalogue",
    failed: "Le titre n'a pas pu être ajouté au Catalogue.",
    creating: "Ajout au Catalogue…",
    // Left on screen once done: the title is in the Catalogue, its audio too.
    done: (state: string) =>
      `Le titre est au Catalogue, son audio est en « ${state} ».`,
    next: "Continuer",
    onlyOwner: (name: string) =>
      `${name}, responsable du projet, peut rattacher ce titre.`,
  },
  // A title of a collective in the Catalogue without its authors: no
  // split nor SACEM can be proposed (Sacha, 28/11/2026: its Juridique read
  // « Terminé »).
  titleCredits: {
    title: "Créditer les auteurs",
    summary: "Compositeur, auteur ou arrangeur au Catalogue",
    open: "Ouvrir les crédits du titre",
    // The credit added here, in a dialog, without leaving the Juridique.
    add: "Ajouter un compositeur ou un auteur",
    expected: (title: string) =>
      `Ajoutez au moins un compositeur, un auteur ou un arrangeur de « ${title} ».`,
  },
  // Its split and SACEM declaration, not in the plan launched before it: a
  // step of its own, on its title (audit du 29/11/2026).
  titlePlan: {
    title: "Ajouter au plan",
    summary: "Sa répartition et sa déclaration SACEM",
    expected: (title: string) =>
      `Ces démarches de « ${title} » ne sont pas encore dans le plan d'action :`,
    others: (count: number) =>
      count > 1
        ? `Les ${count} autres nouvelles actions du projet sont ajoutées en même temps.`
        : "L'autre nouvelle action du projet est ajoutée en même temps.",
  },
  // The contracts a collective's title needs (Ibé, 18/11/2026, § 3.4): one
  // step in the title's group, a reminder in the Plan d'action.
  titleContracts: {
    title: "Contrats du titre",
    recapTitle: "Contrats des titres",
    // Production and Beatmaker have no contract type of their own.
    kinds: {
      production: "Production",
      image_rights: contracts.types.image_rights,
      publishing: contracts.types.publishing,
      beatmaker: "Beatmaker",
    },
    groupLabel: "Contrats nécessaires",
    confirm: "Confirmer les contrats nécessaires",
    confirming: "Confirmation…",
    edit: "Modifier",
    cancel: "Annuler",
    toConfirm: "À confirmer",
    none: "Aucun contrat nécessaire",
    done: "Contrats du titre confirmés",
    // This title as ticked, and the other titles to confirm as proposed.
    confirmAll: (titles: number) => `Confirmer pour les ${titles} titres`,
    doneAll: "Contrats des titres confirmés",
    errors: {
      abandoned: "Ce titre est abandonné.",
      invalid: "Choisissez parmi les contrats proposés.",
      failed: "La confirmation n'a pas pu être faite. Réessayez.",
    },
  },
  // A collective's title steps as Travail and the home say them: the title
  // named (audit du 29/11/2026).
  titleTodo: {
    attach: (title: string) => `Rattacher « ${title} » au Catalogue`,
    contracts: (title: string) => `Confirmer les contrats de « ${title} »`,
    credits: (title: string) => `Créditer les auteurs de « ${title} »`,
    plan: (title: string) => `Ajouter les démarches de « ${title} » au plan`,
  },
  // A person's fiche, then their agreement: two steps (PDS MIC 3, 09).
  titles: {
    fiche: (name: string) => `Fiche ${de(name)}`,
    person: (name: string) => `Accord ${de(name)}`,
    sacemDecide: (title: string) => `Décision SACEM « ${title} »`,
    clearance: (work: string) => `Autorisation d'utilisation « ${work} »`,
    split: (title: string) => `Répartition de l'édition « ${title} »`,
    sacem: (title: string) => `Déclaration SACEM « ${title} »`,
    ready: "Prêt pour la sortie",
  },
  why: {
    fiche:
      "Ses renseignements, remplis par son lien privé, sans compte : identité, coordonnées, de quoi la payer.",
    person:
      "Sa fiche donne au contrat ce qui lui manque. La direction valide le document avant l'envoi en signature.",
    clearance: "Une œuvre existante non autorisée bloque la sortie.",
    split:
      "Les parts de l'œuvre, saisies par une personne et confirmées par chaque ayant droit par son lien. Confirmer n'est pas signer un contrat.",
    sacem:
      "Le bulletin 725, rempli depuis le dossier et le master final, vérifié avant d'être généré, signé par les créateurs et l'éditeur, puis déposé.",
    ready:
      "Calculé à chaque lecture depuis toutes les sources : le Master, les droits, les métadonnées, les visuels et la Distribution. Seule la direction valide la sortie avant The Orchard.",
  },
  // Who validates a démarche (grid of the open step).
  validator: "La direction",
  validatorRole: "La direction · contrats et conditions",
  readyRole: "Valide la sortie avant The Orchard",
  direction: "La direction",
  holders: "les ayants droit",
  sacemOrg: "La SACEM",
  thirdParty: "un tiers",
  // Prerequisites said in the grid and « Après : … ».
  prereq: {
    fiche: (name: string) => `Fiche ${de(name)}`,
    // Its shortcut in a collective: the title it opens on.
    ficheOn: (name: string, title: string) => `Fiche ${de(name)} · ${title}`,
    // Beyond three people: the fiches still missing, counted.
    fiches: (count: number) =>
      count === 1
        ? "1 fiche de renseignements"
        : `${count} fiches de renseignements`,
  },
  // What is expected now, by whom (the journey's « À vous · … »). A gesture
  // of the démarche's responsible or of the direction names its object and
  // who it is for (« Préparer le contrat de Sami Kader »): it reads alone in
  // Travail and on the home (retour d'Akili du 01/11/2026, Sacha 10/11). The
  // gestures of someone outside stay short: their name comes before them
  // (« Sami Kader · remplir sa fiche »).
  todo: {
    // A guest added after the plan's launch (audit du 28/11/2026).
    addContract: "Ajouter son contrat au plan",
    prepareFiche: (name: string) => `Créer le lien de la fiche ${de(name)}`,
    markSent: (name: string) => `Envoyer à ${name} le lien de sa fiche`,
    fillFiche: "Remplir sa fiche de renseignements",
    review: (name: string) => `Vérifier la fiche ${de(name)}`,
    completeFiche: "Compléter sa fiche",
    link: (name: string) => `Relier ${name} au Réseau`,
    addToNetwork: (name: string) => `Ajouter ${name} au Réseau`,
    mapping: (name: string) => `Décider l'accord ${de(name)}`,
    decideSacem: (title: string) =>
      `Dire si « ${title} » est à déclarer à la SACEM`,
    declareTitle: "Déclarer le titre à la SACEM",
    missing: (name: string) => `Compléter ce qui manque au contrat ${de(name)}`,
    prepareContract: (name: string) => `Préparer le contrat ${de(name)}`,
    generate: (name: string) => `Générer le contrat ${de(name)}`,
    submit: (name: string) => `Soumettre le contrat ${de(name)} à la direction`,
    validateDocument: (name: string) => `Valider le contrat ${de(name)}`,
    validateTemplate: (name: string) => `Valider le modèle « ${name} »`,
    resendTemplate: "Envoyer une nouvelle version du modèle",
    chooseTemplate: "Choisir le modèle du contrat",
    send: (name: string) => `Envoyer le contrat à ${name}`,
    signContract: "Signer et renvoyer le contrat",
    deposit: (name: string) => `Marquer le contrat ${de(name)} comme signé`,
    countersign: (name: string) => `Signer le contrat ${de(name)} pour PDS`,
    checkSigned: (name: string) =>
      `Vérifier la signature ${de(name)} et marquer le contrat signé`,
    decideContract: (name: string) =>
      `Décider de la suite du contrat ${de(name)}`,
    decide: (work: string) => `Décider de la suite pour « ${work} »`,
    ask: (work: string) => `Demander l'autorisation d'utiliser « ${work} »`,
    answer: "Répondre à la demande",
    reply: (work: string) =>
      `Coller la réponse des ayants droit de « ${work} »`,
    validateTerms: (work: string) =>
      `Valider les conditions d'utilisation de « ${work} »`,
    sendLicence: (work: string) => `Envoyer la licence de « ${work} »`,
    signLicence: "Signer la licence",
    secure: (work: string) => `Marquer « ${work} » comme sécurisé`,
    proposeSplit: (title: string) => `Proposer la répartition de « ${title} »`,
    sendSplit: (title: string) =>
      `Envoyer la répartition de « ${title} » pour confirmation`,
    confirmSplit: "Confirmer la répartition",
    confirmSplitOwn: (title: string) =>
      `Confirmer la répartition de « ${title} »`,
    disputed: (title: string) =>
      `Proposer une nouvelle répartition de « ${title} »`,
    bulletin: (title: string) => `Préparer le bulletin SACEM de « ${title} »`,
    signatures: (title: string) =>
      `Recueillir les signatures du bulletin de « ${title} »`,
    signBulletin: "Signer le bulletin",
    signHouse: (title: string) =>
      `Signer le bulletin de « ${title} » pour PDS Éditions`,
    file: (title: string) => `Enregistrer le dépôt SACEM de « ${title} »`,
    sacemAnswer: "Répondre à la déclaration",
    correct: (title: string) => `Corriger la déclaration SACEM de « ${title} »`,
    // Last resort, a step the code does not know: still says which one.
    open: (subject: string) => `Faire avancer la démarche ${de(subject)}`,
  },
  summary: {
    person: "Contrat signé",
    ficheOnly: "Fiche validée",
    noDeal: "Pas d'accord nécessaire",
    clearance: "Autorisation obtenue",
    split: "Confirmée par tous",
    sacem: "Enregistrée par la SACEM",
  },
  obsolete: (reason: string) => `Obsolète · ${lower(reason)}`,
  // Where a title's SACEM item stands, as its decision says (PDS MIC 3, 05).
  reasons: {
    sacemToDecide: "Personne n'a encore dit si ce titre est à déclarer",
    sacemDecided: "Décision SACEM prise",
    sacemNone: "Aucune déclaration à prévoir",
    sacemThirdParty: "Un tiers déclare ce titre",
    sacemThirdPartyOf: (name: string) => `${name} déclare ce titre`,
  },
  // A third party's declaration said done (its decision « Déjà effectuée »).
  sacemDeclared: {
    label: "Marquer comme déclarée",
    pending: "Enregistrement…",
  },
  // The launched Plan d'action as a work queue (PDS MIC 3, 06 and 10): one
  // priority, lots of identical gestures, what waits for an answer, what
  // comes later; by actions, by artists, by titles.
  work: {
    views: {
      label: "Vue du plan",
      actions: "Par actions",
      people: "Par artistes",
      titles: "Par titres",
    },
    priority: "Priorité",
    sacemOpen: "Décider pour ce titre",
    sacemSee: "Voir la décision",
    due: (day: string) => `avant le ${day}`,
    nothing: "Rien à faire de votre côté pour l'instant.",
    more: (count: number) =>
      count > 1 ? `${count} autres lots` : "1 autre lot",
    ownerOnly: (name: string) => `${name}, responsable du projet, s'en charge.`,
    lots: {
      prepareLinks: {
        title: (c: number) =>
          c > 1
            ? `Envoyer les ${c} fiches manquantes`
            : "Envoyer la fiche manquante",
        action: (c: number) =>
          c > 1 ? `Préparer les ${c} liens` : "Préparer le lien",
        pending: "Préparation…",
      },
      sendLinks: {
        title: (c: number) =>
          c > 1
            ? `Envoyer les ${c} liens de fiche`
            : "Envoyer le lien de fiche",
        action: "Envoyer",
      },
      reviewFiches: {
        title: (c: number) =>
          c > 1 ? `Vérifier les ${c} fiches reçues` : "Vérifier la fiche reçue",
        action: "Vérifier",
      },
      network: {
        title: (c: number) =>
          c > 1
            ? `Relier ${c} personnes au Réseau`
            : "Relier une personne au Réseau",
        action: "Relier",
      },
      decide: {
        title: (c: number) =>
          c > 1 ? `Décider les ${c} accords` : "Décider l'accord",
        action: "Décider",
      },
      remind: {
        title: (c: number) =>
          c > 1
            ? `Relancer les ${c} fiches sans réponse`
            : "Relancer la fiche sans réponse",
        action: "Relancer",
      },
      sacem: {
        title: (c: number) =>
          c > 1
            ? `Décider la SACEM de ${c} titres`
            : "Décider la SACEM d'un titre",
        action: "Décider",
      },
      addItems: {
        title: (c: number) =>
          c > 1
            ? `Ajouter les ${c} nouvelles actions au plan`
            : "Ajouter la nouvelle action au plan",
        action: "Ajouter au plan",
        pending: "Ajout…",
      },
      attach: {
        title: (c: number) =>
          c > 1
            ? `Rattacher ${c} titres au Catalogue`
            : "Rattacher un titre au Catalogue",
        action: "Rattacher",
      },
      titleCredits: {
        title: (c: number) =>
          c > 1
            ? `Créditer les auteurs de ${c} titres`
            : "Créditer les auteurs d'un titre",
        action: "Créditer",
      },
      titleContracts: {
        title: (c: number) =>
          c > 1
            ? `Confirmer les contrats de ${c} titres`
            : "Confirmer les contrats d'un titre",
        action: "Confirmer",
      },
      // One lot per gesture, its count (« Générer 3 contrats »).
      gestures: {
        "contract:needs_info": (c: number) =>
          `Compléter ${n(c, "contrat", "contrats")}`,
        "contract:ready_to_generate": (c: number) =>
          `Générer ${n(c, "contrat", "contrats")}`,
        "contract:draft": (c: number) =>
          `Soumettre ${n(c, "contrat", "contrats")} à la direction`,
        "contract:review_required": (c: number) =>
          `Valider ${n(c, "contrat", "contrats")}`,
        "contract:ready_for_signature": (c: number) =>
          `Envoyer ${n(c, "contrat", "contrats")} en signature`,
        "contract:countersign": (c: number) =>
          `Signer ${n(c, "contrat", "contrats")} pour PDS`,
        "contract:check": (c: number) =>
          `Vérifier ${n(c, "signature", "signatures")}`,
        "contract:deposit": (c: number) =>
          `Marquer ${n(c, "contrat signé", "contrats signés")}`,
        "contract:ended": (c: number) =>
          `Décider de la suite de ${n(c, "contrat", "contrats")}`,
        "clearance:ask": (c: number) =>
          `Demander ${n(c, "autorisation", "autorisations")}`,
        "clearance:reply": (c: number) =>
          `Coller ${n(c, "réponse", "réponses")} des ayants droit`,
        "clearance:terms": (c: number) =>
          `Valider les conditions de ${n(c, "autorisation", "autorisations")}`,
        "clearance:send": (c: number) =>
          `Envoyer ${n(c, "licence", "licences")}`,
        "clearance:secure": (c: number) =>
          `Sécuriser ${n(c, "autorisation", "autorisations")}`,
        "clearance:decide": (c: number) =>
          `Décider de la suite de ${n(c, "autorisation", "autorisations")}`,
        "split:propose": (c: number) =>
          `Proposer ${n(c, "répartition", "répartitions")}`,
        "split:send": (c: number) =>
          `Envoyer ${n(c, "répartition", "répartitions")} pour confirmation`,
        "split:confirm": (c: number) =>
          `Confirmer ${n(c, "répartition", "répartitions")}`,
        "split:disputed": (c: number) =>
          `Proposer à nouveau ${n(c, "répartition", "répartitions")}`,
        "bulletin:prepare": (c: number) =>
          `Préparer ${n(c, "bulletin SACEM", "bulletins SACEM")}`,
        "bulletin:signatures": (c: number) =>
          `Faire signer ${n(c, "bulletin SACEM", "bulletins SACEM")}`,
        "bulletin:file": (c: number) =>
          `Enregistrer ${n(c, "dépôt SACEM", "dépôts SACEM")}`,
        "bulletin:correct": (c: number) =>
          `Corriger ${n(c, "déclaration SACEM", "déclarations SACEM")}`,
        other: (c: number) => `Faire avancer ${n(c, "démarche", "démarches")}`,
      } as Record<string, (count: number) => string>,
      open: "Ouvrir",
    },
    // What a lot frees, in a few words.
    impact: {
      contracts: (c: number) => `Débloque ${n(c, "contrat", "contrats")}`,
      titles: (c: number) => `Débloque ${n(c, "répartition", "répartitions")}`,
      both: (contracts: number, titles: number) =>
        `Débloque ${n(contracts, "contrat", "contrats")} et ${n(titles, "répartition", "répartitions")}`,
    },
    // The links just prepared, said in a toast.
    prepared: {
      emailed: (c: number) =>
        c > 1 ? `${c} fiches envoyées par e-mail` : "Fiche envoyée par e-mail",
      links: (c: number) =>
        c > 1 ? `${c} liens à envoyer vous-même` : "1 lien à envoyer vous-même",
      failed: (names: string) => `Pas de lien pour ${names}.`,
    },
    reminded: (c: number) =>
      c > 1 ? `${c} relances envoyées` : "Relance envoyée",
    remindNone: "Personne à relancer par e-mail : envoyez le lien vous-même.",
    waiting: {
      title: "En attente",
      since: (name: string, days: number) =>
        days <= 0 ? `${name} · aujourd'hui` : `${name} · depuis ${days} j`,
      remind: "Relancer",
      reminding: "Relance…",
      open: "Voir",
      groups: {
        fiches: (c: number) => n(c, "fiche envoyée", "fiches envoyées"),
        agreements: (c: number) => n(c, "accord attendu", "accords attendus"),
        signatures: (c: number) =>
          n(c, "contrat en signature", "contrats en signature"),
        direction: (c: number) =>
          `${n(c, "contrat", "contrats")} à valider par la direction`,
        clearances: (c: number) =>
          n(c, "autorisation demandée", "autorisations demandées"),
        splits: (c: number) =>
          n(c, "répartition à confirmer", "répartitions à confirmer"),
        sacemThird: (c: number) =>
          `${n(c, "déclaration SACEM", "déclarations SACEM")} par un tiers`,
        sacemFiled: (c: number) =>
          `${n(c, "déclaration SACEM", "déclarations SACEM")} en traitement`,
      } as Record<string, (count: number) => string>,
    },
    later: {
      title: (c: number) => `Plus tard · ${c}`,
      after: (labels: string) => `Après : ${labels}`,
    },
    people: {
      columns: {
        person: "Personne",
        titles: "Titres",
        progress: "Avancement",
        next: "Prochaine action",
      },
      progress: (done: number, total: number) => `${done} sur ${total}`,
      done: "Terminé",
      open: (name: string) => `Décider l'accord ${de(name)}`,
      empty: "Aucune personne dans ce plan.",
    },
    titles: {
      split: "Répartition",
      splitStates: {
        done: "Confirmée",
        todo: "À proposer",
        later: "Plus tard",
      },
      empty: "Aucun titre dans ce plan.",
    },
  },
  // A démarche proposed while the plan is not launched.
  proposed: {
    comes: "Ce qui viendra",
    owner: "Le responsable",
    person: (name: string) => name,
    gestures: {
      person: [
        ["owner", "Envoyer la fiche"],
        ["them", "Remplir sa fiche de renseignements"],
        ["owner", "Vérifier les réponses"],
        ["owner", "Soumettre à la direction"],
        ["dg", "Valider le document"],
        ["owner", "Envoyer le contrat"],
        ["owner", "Marquer comme signé"],
      ],
      clearance: [
        ["owner", "Demander l'autorisation"],
        ["holders", "Répondre à la demande"],
        ["dg", "Valider les conditions"],
        ["owner", "Envoyer la licence"],
        ["owner", "Marquer comme sécurisé"],
      ],
      split: [
        ["owner", "Proposer la répartition"],
        ["owner", "Envoyer pour confirmation"],
        ["holders", "Confirmer la répartition"],
      ],
      sacem: [
        ["owner", "Préparer le bulletin"],
        ["owner", "Recueillir les signatures"],
        ["owner", "Enregistrer le dépôt"],
        ["sacem", "Enregistrer la réponse de la SACEM"],
      ],
    } as Record<string, ReadonlyArray<readonly [string, string]>>,
    who: {
      owner: "Le responsable",
      dg: "La direction",
      holders: "Les ayants droit, par leur lien",
      sacem: "La SACEM",
    } as Record<string, string>,
  },
  // « Responsable · Changer » on an open démarche.
  responsible: "Responsable et échéance",
  // The démarche's steps inside its card (a person: fiche then contract).
  partsLabel: "Les temps de la démarche",
  ready: {
    verdict: {
      no: "Non prête",
      risk: "Prête à être validée",
      ok: "Prête à être validée",
    },
    summary: {
      no: (n: number) =>
        n === 1
          ? "Non prête · 1 point à résoudre"
          : `Non prête · ${n} points à résoudre`,
      // JUR-07: ready to be validated ≠ validated ≠ delivered.
      risk: "Prête à être validée · des points à suivre",
      ok: "Prête à être validée",
      validated: (name: string) => `Sortie validée par ${name}`,
      delivered: "Livrée au distributeur",
    },
    todo: "Valider la sortie avant The Orchard",
  },
  // « Accords », one card per person (audit du 04/12/2026, decided
  // 05/12/2026): its one state, then, open, its accord, fiche and contract.
  cards: {
    after: (what: string) => `Se débloque après : ${what}`,
    due: (day: string) => `avant le ${day}`,
    borrowing: "Œuvre reprise",
    borrowings: "Œuvres reprises",
    accord: "Accord",
    fiche: "Fiche de renseignements",
    contract: "Contrat",
    // The contract not drafted yet: one line, never an empty document.
    contractLater: "Le contrat se prépare dès que sa fiche est validée.",
    contractTemplate: "Le contrat se prépare dès qu'un modèle est choisi.",
    contractTemplatePending:
      "Le contrat se prépare dès que le modèle est validé.",
    templateSection: "Modèle de contrat",
    change: "Changer l'accord",
    // The contract as a document (lot 3).
    fee: "Rémunération",
    feeChange: "Modifier la rémunération",
    submitTo: (name: string) => `Envoyer à ${name}`,
    save: "Enregistrer",
    cancel: "Annuler",
    missingValue: (label: string, source: string | null) =>
      source ? `${label} manque · ${source}` : `${label} manque`,
    menu: (name: string) => `Actions pour ${name}`,
    owner: "Changer le responsable ou l'échéance",
    contractAwaiting:
      "Le contrat se prépare dès que l'accord du deal est signé.",
    noContract: "Pas de contrat prévu.",
    // An agreement still to decide (a dossier confirmed before 04/12).
    toDecide: "À décider",
    template: (name: string) => `modèle « ${name} »`,
    open: (name: string) => `Ouvrir ${name}`,
    close: (name: string) => `Fermer ${name}`,
    // A compact card's state, said by its dot (CardTabs column, 09/12/2026).
    dot: {
      me: "À vous",
      late: "En retard",
      wait: "En attente",
      lock: "Plus tard",
      done: "Fait",
    },
    // A value written in the contract itself (a deal's term, lot 3).
    slotWrite: (label: string) => `Écrire : ${label}`,
    slotChange: (label: string) => `Corriger : ${label}`,
    valueSaved: "Valeur enregistrée dans le contrat",
    // A main artist of a dossier confirmed before 04/12 (lot 3).
    leadRole: "Artiste principal",
    leadAdd: "Ajouter son contrat au plan",
    leadToNetwork: "À ajouter au Réseau",
    leadAdded: (name: string) => `Contrat de ${name} ajouté au plan`,
    leadFailed: "Le contrat n'a pas pu être ajouté. Réessayez.",
    // A person who works on the project without a credit (studio, lawyer).
    addPerson: "Ajouter une personne",
    addPersonTitle: "Ajouter une personne au dossier",
    closeDialog: "Fermer",
    // The detail under the card, a sentence per fact (proto validé le 07/12).
    accordLine: (nature: string, fee: string | null) =>
      fee ? `${nature}, ${fee}` : nature,
    accordSource: (template: string | null) =>
      template
        ? `Décidé à la Confirmation · modèle « ${template} »`
        : "Décidé à la Confirmation",
    ficheDone: (day: string) => `Fiche validée le ${day}`,
    ficheShow: "Voir la fiche",
    ficheHide: "Masquer la fiche",
    toDecideLine: "Accord à décider",
  },
} as const;
