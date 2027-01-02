// « Prêt pour la sortie » (ticket Juridique 08, proto « Projet complet »):
// the controls, the verdict, the waivers, the label's policy and the
// direction's final validation.

// « de Marc », « d'Inès ».
const de = (name: string) =>
  /^[aeiouyàâéèêëîïôûüh]/i.test(name) ? `d'${name}` : `de ${name}`;

// « le Master », « la Distribution », « Marketing › Conception ».
const ARTICLE: Record<string, string> = {
  Master: "le Master",
  Catalogue: "le Catalogue",
  Juridique: "le Juridique",
  Distribution: "la Distribution",
};
const withArticle = (source: string) => ARTICLE[source] ?? source;

export const legalReadiness = {
  domains: {
    master: "Master & audio",
    rights: "Droits & juridique",
    metadata: "Métadonnées",
    assets: "Assets & contenus",
    distribution: "Distribution & validations",
  },
  sources: {
    master: "Master",
    catalog: "Catalogue",
    design: "Marketing › Conception",
    project: "Distribution",
    legal: "Juridique",
  } as Record<string, string>,
  unsigned: "Contrat non signé",
  contractOf: (name: string) => `Contrat ${de(name)}`,
  // An invoice received and not paid: followed, never blocking (20/10/2026).
  invoice: {
    label: (name: string) => `Facture ${de(name)}`,
    rib: (at: string) => `Reçue le ${at} : nouveau RIB à confirmer`,
    toPay: (at: string, due: string) =>
      `Reçue le ${at} : à payer avant le ${due}`,
    paid: (day: string) => `Payée le ${day}`,
    nextRib: "Confirmer le nouveau RIB",
    nextPay: "Payer la facture",
    source: "Budget du projet",
  },
  final: "Validation finale avant The Orchard",
  finalLast: "En dernier, par la direction",
  validatedBy: (name: string) => `Validée par ${name}`,
  done: "Fait",
  notYet: "Pas encore",
  toDecide: "À décider",
  verdictBody: {
    no: (n: number) =>
      n === 1
        ? "1 point bloque la livraison."
        : `${n} points bloquent la livraison.`,
    risk: "Rien ne bloque, des points restent à suivre.",
    ok: "Tout est en ordre pour la livraison.",
  },
  // JUR-07: at the top, where the release stands, the direction's decision,
  // the next action, then three figures; the detail folded.
  head: {
    delivered: "Livrée au distributeur",
    validated: "Sortie validée",
    no: "Non prête",
    ready: "Prête à être validée",
    deliveredBody: (date: string) =>
      `Le distributeur a reçu la sortie le ${date}.`,
    validatedBody: (who: string, at: string) =>
      `Validée par ${who} le ${at} : la Distribution livre au distributeur.`,
    undecided: "Décision de la direction : pas encore prise.",
    next: (who: string, what: string) => `Prochaine action : ${who} · ${what}`,
    nextValidate: "valider la sortie avant The Orchard",
    nextDeliver: "livrer au distributeur",
    distribution: "La Distribution",
    projectOwner: "Le responsable du projet",
    validateNote: (n: number) =>
      n > 0
        ? `Valider la sortie autorise la Distribution à livrer. Les ${n} point${n > 1 ? "s" : ""} à suivre restent suivis après.`
        : "Valider la sortie autorise la Distribution à livrer.",
  },
  tiles: {
    controls: "Contrôles validés",
    controlsValue: (ok: number, total: number) => `${ok} sur ${total}`,
    blocking: "Blocages",
    blockingHint: (n: number) =>
      n > 0 ? "À résoudre avant la sortie" : "Rien ne bloque",
    follow: "Points à suivre",
    followHint: (n: number) => (n > 0 ? "Ne bloquent pas la sortie" : "Rien"),
  },
  blockingTitle: "Blocages",
  followTitle: "Points à suivre",
  badge: {
    blocking: "Bloquant",
    notBlocking: "Ne bloque pas",
    ok: "Fait",
    waived: "Dérogation",
    follow: "À suivre",
  },
  responsible: (name: string) => `Responsable : ${name}`,
  next: (text: string) => `Prochaine action : ${text}`,
  source: (source: string, proof: string | null) =>
    proof ? `Source : ${source} · Preuve : ${proof}` : `Source : ${source}`,
  waiver: {
    grant: "Accorder une dérogation",
    why: "Pourquoi vous accordez une dérogation",
    whyMissing: "Une dérogation est motivée : écrivez pourquoi.",
    body: "La sortie passe « À risque ».",
    done: "Dérogation accordée",
    by: (who: string, at: string, reason: string) =>
      `Dérogation ${de(who)} le ${at} : « ${reason} »`,
  },
  all: "Le détail des contrôles",
  allCount: (done: number, total: number) => `${done} faits sur ${total}`,
  policy: {
    title: "Politique du label",
    body: (sacem: boolean) =>
      sacem
        ? "Bloque la sortie : master final absent, œuvre existante non autorisée, métadonnées ou visuels manquants, déclaration SACEM non déposée."
        : "Bloque la sortie : master final absent, œuvre existante non autorisée, métadonnées ou visuels manquants. SACEM : ne bloque pas, la sortie passe « À risque ».",
    by: "Réglée par la direction",
    sacem: "SACEM bloquante",
    saved: "Politique du label enregistrée",
  },
  validate: {
    action: "Valider la sortie avant The Orchard",
    closed:
      "La validation finale s'ouvre quand plus rien ne bloque, ou avec une dérogation.",
    done: "Sortie validée",
    by: (who: string, at: string) => `Sortie validée par ${who} le ${at}.`,
    blocked:
      "Un point bloque encore la sortie : résolvez-le ou accordez une dérogation.",
  },
  errors: {
    failed: "L'action n'a pas pu être faite. Réessayez.",
    already: "La sortie est déjà validée.",
  },
  open: "Ouvrir",
  // The page refait d'après le proto validé le 07/12/2026 (lot 6): the
  // verdict in one line, what blocks as cards, the rest in lines.
  verdict: {
    no: "Non prête",
    ready: "Prête à être validée",
    validated: "Sortie validée",
    delivered: "Livrée au distributeur",
    blocking: (n: number) =>
      n > 1 ? `${n} points bloquent la sortie` : "1 point bloque la sortie",
    nothing: "plus rien ne bloque",
    waived: (who: string) => `avec une dérogation ${de(who)}`,
    validatedBy: (who: string, at: string) =>
      `par ${who} le ${at} : la Distribution peut livrer à The Orchard`,
    deliveredOn: (date: string) => `le distributeur l'a reçue le ${date}`,
  },
  sections: {
    blocking: (n: number) => `Ce qui bloque la sortie · ${n}`,
    follow: (n: number) => `À suivre · ${n}`,
    done: (n: number) => `Fait · ${n}`,
  },
  mine: (what: string) => `À vous · ${what}`,
  waitFor: (who: string, what: string) => `En attente ${de(who)} : ${what}`,
  fixIn: (source: string) => `Corriger dans ${withArticle(source)}`,
  openIn: (source: string) => `Ouvrir ${withArticle(source)}`,
  menu: "Plus d'actions",
  policyDialog: "Politique du label",
} as const;
