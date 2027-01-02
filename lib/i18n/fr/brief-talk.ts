// The Brief in conversation with PO (proto brief-questions.html, version
// 13, Sacha 14/12/2026): PO's words in the thread, the question panel's,
// and each brief's questions in everyday words, with their example. The
// labels of the Brief read back say the same thing simply (« La sortie »,
// « L'argent »…). Import-free: the engine reads `talkWords` by its type.

type Origin =
  | { kind: "call"; day: string }
  | { kind: "heard" | "notes" | "known" | "drafted" };

const talkWordsThread = {
  heardOn: (day: string) =>
    `J'ai écouté l'échange du ${day}. Voici ce que j'ai compris :`,
  heard: "D'après l'échange, voici ce que j'ai compris :",
  notes: "D'après vos notes, voici ce que j'ai compris :",
  known: "Voici ce que je sais déjà :",
  drafted: "D'après le Cadrage, voici ce que je propose :",
};

const elide = (word: string) =>
  /^[aeiouéèêh]/i.test(word) ? `d'${word}` : `de ${word}`;
const counted = ["aucune", "une", "deux", "trois", "quatre", "cinq", "six"];
const inWords = (n: number) => counted[n] ?? String(n);

export const talkWords = {
  thread: {
    // The opening sentence, from where what PO understood comes from.
    intro: (o: Origin) =>
      o.kind === "call"
        ? talkWordsThread.heardOn(o.day)
        : talkWordsThread[o.kind],
    start: "Quelques questions pour écrire le Brief.",
    missing: (n: number) =>
      n === 0
        ? "Il ne me manque rien."
        : `Il me manque ${inWords(n)} ${n > 1 ? "réponses" : "réponse"}.`,
    repose: (n: number) =>
      n > 1
        ? `Avant d'envoyer, il me manque encore ${inWords(n)} réponses.`
        : "Il me manque encore une réponse : il me la faut pour envoyer le Brief.",
    confirmed: "Oui, c'est ça",
    passed: "Je passe",
    edited: "modifié",
    document: "Voici le Brief.",
    change: (name: string, text: string) =>
      `${name} demande une modification : « ${text} »`,
    answer: (topic: string) => `Modifier : ${topic}`,
    reply: (topic: string) => `Répondre : ${topic}`,
    you: "Vous",
    po: "PO",
  },
  // The presentation in tiles, in the page (proto brief-questions, version
  // 10, Sacha 14/12/2026): one screen at a time.
  tiles: {
    recapTitle: (o: Origin) =>
      o.kind === "known"
        ? "Voici ce que je sais déjà"
        : o.kind === "drafted"
          ? "Voici ce que je propose"
          : "Voici ce que j'ai compris",
    source: (o: Origin, n: number) =>
      [
        o.kind === "call"
          ? `D'après l'échange du ${o.day}.`
          : o.kind === "heard"
            ? "D'après l'échange."
            : o.kind === "notes"
              ? "D'après vos notes."
              : o.kind === "drafted"
                ? "D'après le Cadrage."
                : "D'après la création du projet.",
        n > 0
          ? `Ensuite, ${inWords(n)} ${n > 1 ? "questions" : "question"}.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    understood: "Compris pendant l'échange",
    // The recap's segment of the bar, when the brief has screens before it.
    recapTopic: "Ce que PO a compris",
    progress: (i: number, n: number) => `Question ${i} sur ${n}`,
    previous: "Précédente",
    pass: "Passer",
    next: "Continuer",
    nextCount: (n: number) => `Continuer (${n})`,
    other: "Autre chose",
    add: "Ajouter",
    unit: "€ HT",
    required: "Il manque cette réponse pour envoyer le Brief.",
    choose: "Choisissez une réponse, ou écrivez-la.",
    ready: "Votre Brief est prêt.",
    grid: "Réponses",
  },
  panel: {
    label: "Question de PO",
    recap: "C'est bien ça ?",
    recapAgain: "Le reste est juste ?",
    yes: "Oui…",
    recapYes: "Oui, c'est ça",
    recapFix: "Corriger…",
    recapFixMore: "Corriger autre chose…",
    pickWrong: "Qu'est-ce qui n'est pas juste ?",
    pickAll: "Que voulez-vous modifier ?",
    toAnswer: "À répondre",
    nothing: "Non précisé",
    said: "Vous l'avez dit",
    yours: "Votre réponse",
    now: "Réponse actuelle",
    none: "Aucune",
    write: "Écrivez votre réponse…",
    sayOtherwise: "Le dire autrement…",
    date: "La date",
    otherDate: "Une autre date",
    amount: "Écrivez le montant, en euros",
    otherAmount: "Un autre montant, en euros",
    addLine: "Ajouter une date à éviter…",
    other: "Autre chose…",
    otherPick: "Autre chose à fabriquer…",
    validate: (n: number) => (n > 0 ? `Valider (${n})` : "Valider"),
    pass: "Passer",
    // A required question asked again, the last one missing: the panel
    // folds, nothing is recorded.
    later: "Plus tard",
    cancel: "Annuler",
    reply: "Répondre",
    counter: (i: number, n: number) => `${i} sur ${n}`,
    previous: "Question précédente",
    next: "Question suivante",
    close: "Réduire les questions",
    resume: (n: number) =>
      n > 0
        ? `Reprendre les questions · reste ${n}`
        : "Reprendre les questions",
    step: (i: number, n: number) => `Étape ${i} sur ${n}`,
    stepBack: "Étape précédente",
    help: "↑↓ pour naviguer · Entrée pour choisir · Échap pour passer",
  },
  measure: {
    metrics: ["écoutes", "vues", "abonnés", "ventes"],
    periods: ["1 mois", "3 mois", "6 mois", "1 an"],
    metricRow: (metric: string) => `Un nombre ${elide(metric)}`,
    another: "Quelle autre mesure ?",
    add: "Ajouter une autre mesure",
    otherMetric: "Autre chose à compter…",
    howMany: (metric: string) => `Combien ${elide(metric)} ?`,
    howManyExample: "Ex. 500 000",
    number: "Écrivez le chiffre",
    howLong: "En combien de temps ?",
    otherPeriod: "Autre durée, ex. 2 mois",
  },
  deadline: {
    what: "Qu'est-ce qui doit être prêt ?",
    when: (what: string) => (what ? `${what} : pour quand ?` : "Pour quand ?"),
    date: "Avant le",
  },
  errors: {
    empty: "Écrivez votre réponse, ou passez.",
    required: "Écrivez votre réponse.",
    date: "Choisissez une date, ou passez.",
    amount: "Écrivez un montant en chiffres, par exemple 15 000.",
    number: "Écrivez un chiffre, par exemple 500 000.",
    pick: "Choisissez au moins une chose.",
  },
  end: {
    modify: "Modifier",
    unchangedLabel:
      "Rien n'a changé depuis la version envoyée : pourquoi la renvoyer ?",
    unchangedRequired: "Dites pourquoi le Brief repart sans changement.",
  },
  // The Brief de cadrage's questions, in everyday words (proto, version 13).
  framing: {
    topics: {
      target_date: "La sortie",
      budget_envelope: "L'argent",
      calendar_constraints: "Les dates à éviter",
      deadlines: "Ce qui doit être prêt à temps",
      objective: "Le but",
      success_criteria: "La réussite",
      main_priority: "Le plus important",
      needs: "Ce qu'il faut fabriquer",
      creative_direction: "Direction créative",
      engineers: "Le son",
      owner: "Responsable",
    },
    questions: {
      target_date: "Quand sort le projet ?",
      budget_envelope: "Combien d'argent pour ce projet ?",
      calendar_constraints: "Des dates à éviter ou à respecter ?",
      deadlines: "Quelque chose doit-il être prêt avant une date ?",
      objective: "Que voulez-vous obtenir avec ce projet ?",
      success_criteria: "À quoi verra-t-on que c'est réussi ?",
      main_priority: "Si une seule chose compte, laquelle ?",
      needs: "Que faut-il fabriquer ?",
      creative_direction: "Qui décide de l'image et du style ?",
    },
    examples: {
      target_date: "Ex. ven. 05/03/2027",
      budget_envelope: "Ex. 15 000 €, hors taxes",
      calendar_constraints: "Ex. l'artiste est en tournée du 2 au 15 février",
      deadlines: "Ex. le son final avant le ven. 05/02/2027",
      objective: "Ex. faire découvrir l'artiste en France et en Belgique",
      success_criteria: "Ex. 500 000 écoutes en 3 mois",
      main_priority: "Ex. tenir la date, quitte à faire moins",
      needs: "Ex. un clip, des vidéos pour les réseaux",
      creative_direction: "Ex. la personne qui choisit le réalisateur du clip",
    },
    priorities: ["Tenir la date", "Tenir le budget", "La qualité avant tout"],
    noAvoid: "Aucune",
    noDeadline: "Non, rien de ce genre",
    nothingReady: "Rien",
    kind: (parts: string[]) => ["Brief de cadrage", ...parts].join(" · "),
    titles: (n: number) => `${n} titres`,
    team: "L'équipe",
    owner: "Responsable",
  },
  // The Brief de sortie's two questions (the rest was decided at the
  // Cadrage, read in the recap).
  marketing: {
    topics: {
      positioning: "Ce qu'on met en avant",
      audiences: "Pour qui",
      planning: "Le rétroplanning",
    },
    questions: {
      positioning: "Qu'est-ce qu'on met en avant avec cette sortie ?",
      audiences: "À qui s'adresse cette sortie ?",
      // The rétroplanning's title once every action is placed (else the
      // instruction of `planning`, below).
      planning: "Vérifiez le planning de la sortie",
    },
    examples: {
      positioning: "Ex. une nuit en ville, douce et un peu triste",
      audiences: "Ex. les 18-25 ans qui écoutent du rap, sur TikTok d'abord",
    },
    decided: "Décidé au Cadrage :",
    decidedTitle: "Décidé au Cadrage",
    facts: {
      release: "La sortie",
      releases: "Les sorties",
      money: "L'argent",
      rest: (rest: string) => `reste ${rest}`,
      objective: "Le but",
      kpis: "La réussite",
      priority: "Le plus important",
    },
    kind: (parts: string[]) => ["Brief de sortie", ...parts].join(" · "),
    // What the rétroplanning's question holds once confirmed (« Modifier »).
    planningCount: (n: number) => (n > 1 ? `${n} actions` : "1 action"),
    // The rétroplanning question's title while an action is missing or
    // undated: the gesture (null once all are placed: `questions.planning`).
    planning: (rows: number, undated: number) =>
      rows === 0
        ? "Ajoutez les actions sur le planning"
        : undated > 0
          ? "Placez chaque action sur le planning"
          : null,
  },
} as const;

export type TalkWords = typeof talkWords;
