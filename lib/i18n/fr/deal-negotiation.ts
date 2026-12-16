// The section « Négociation » of a deal read as « où on en est » (proto
// docs/protos/negociation-deal.html, v4 « Face à l'objectif », Sacha
// 16/12/2026): three counted groups, the objective above them, the guided
// review of the terms PO read and the step-by-step definition of the empty
// ones.

const plural = (n: number, one: string, many: string) => (n > 1 ? many : one);

export const dealNegotiation = {
  groups: { check: "À vérifier", done: "Convenu", todo: "À définir" },
  outside: (n: number) => (n > 1 ? `${n} hors objectif` : "1 hors objectif"),
  // The same two gestures as « Maintenant », on the group that holds them
  // when the deal has no « Maintenant » of its own for its terms.
  startReview: "Vérifier les termes lus",
  startDefine: "Définir pas à pas",
  // « Objectif de négociation », above the groups: what is on the table
  // face to what the direction validated.
  band: {
    title: "Objectif de négociation",
    share: "Part du master pour PDS",
    toCheck: "À vérifier",
    todo: "À définir",
    goal: (range: string) => `Objectif : ${range}`,
  },
  // « Maintenant » of the negotiator while he writes the deal memo.
  now: {
    check: (n: number) =>
      plural(
        n,
        "Vérifier le terme lu dans le call",
        `Vérifier les ${n} termes lus dans le call`,
      ),
    checkButton: (n: number) =>
      plural(n, "Vérifier le terme lu", "Vérifier les termes lus"),
    define: "Définir les termes du deal",
    defineButton: "Définir pas à pas",
    defineRest: (n: number) =>
      plural(n, "Définir le terme restant", `Définir les ${n} termes restants`),
  },
  // Who is awaited, after « En attente de <nom> : ».
  wait: {
    check: (n: number) =>
      plural(
        n,
        "vérifier le terme lu dans le call",
        `vérifier les ${n} termes lus dans le call`,
      ),
    define: "définir les termes du deal",
  },
  // The guided review (one card at a time, in the page).
  review: {
    title: "Vérifier les termes lus",
    back: "Retour aux termes",
    progress: (i: number, n: number) => `Terme ${i} sur ${n}`,
    previous: "Précédent",
    pass: "Passer",
    finish: "Terminer",
    decided: { ok: "Confirmé", edit: "Modifié", drop: "Écarté" },
    // « 2 termes vérifiés : 1 confirmé, 1 écarté. »
    banner: (confirmed: number, dropped: number, left: number) => {
      const done = confirmed + dropped;
      const parts = [
        confirmed > 0 &&
          plural(confirmed, "1 confirmé", `${confirmed} confirmés`),
        dropped > 0 && plural(dropped, "1 écarté", `${dropped} écartés`),
        left > 0 && `${left} encore à vérifier`,
      ].filter(Boolean);
      return done > 0
        ? `${plural(done, "1 terme vérifié", `${done} termes vérifiés`)} : ${parts.join(", ")}.`
        : null;
    },
  },
  // The step-by-step definition (in the frame at the right).
  define: {
    title: "Définir les termes",
    previous: "Précédent",
    pass: "Passer",
    next: "Continuer",
    need: "Choisissez une réponse, ou passez.",
    step: (i: number, n: number) => `Étape ${i} sur ${n}`,
    // « 2 termes définis, 1 gardé pour plus tard. »
    banner: (set: number, skipped: number) =>
      set > 0
        ? `${plural(set, "1 terme défini", `${set} termes définis`)}${
            skipped > 0
              ? `, ${plural(skipped, "1 gardé", `${skipped} gardés`)} pour plus tard`
              : ""
          }.`
        : null,
    otherShare: "Autre répartition",
    otherPart: "Autre part",
    otherThing: "Autre chose",
    otherDuration: "Autre durée",
    fields: {
      pdsShare: "Part de PDS",
      royalties: "Part",
      amount: "Montant HT",
      detail: "Précision",
      detailPlaceholder: "Sur quoi, combien de temps",
      promoExample: "Deux posts Instagram et sa présence au tournage du clip",
    },
    master: {
      pds: (pct: string) => `PDS ${pct}`,
      rest: (who: string, pct: string) => `${who} ${pct}`,
    },
    advance: {
      none: "Pas d'avance",
      advance: "Avance",
      fee: "Cachet",
      upTo: (max: string) => `Dans l'objectif jusqu'à ${max}`,
      outside: "Hors objectif",
    },
    creditsDefault: (artist: string) => `${artist} en featuring`,
    territories: ["Monde", "France", "Europe", "Francophonie"],
    durations: ["1 an", "3 ans", "5 ans", "10 ans"],
    royalties: [15, 18, 20, 25],
    errors: {
      share: "Donnez la part de PDS, de 1 à 99 %.",
      royalties: "Donnez la part, de 1 à 100 %.",
      amount: "Donnez le montant.",
      text: "Dites ce qui est convenu.",
    },
  },
} as const;
