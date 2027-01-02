// A collective's missing participation contracts and the direction's
// waivers (lot 12 of docs/pds-mic-plan.md, décision 6): preparing and
// recording stay possible, warned; the shoot and the release are blocked
// without the contract signed or a waiver of that scope.
import { de } from "@/lib/utils/french";

export const participationWaivers = {
  scopes: { shoot: "Tournage", release: "Sortie" },
  // « Dérogation de tournage »
  scopeOf: { shoot: "de tournage", release: "de sortie" },
  // A waiver's line, under the participation's contract.
  line: {
    open: (scope: string, due: string) => `Dérogation ${scope} jusqu'au ${due}`,
    lapsed: (scope: string, due: string) =>
      `Dérogation ${scope} échue le ${due}`,
    revoked: (scope: string) => `Dérogation ${scope} révoquée`,
  },
  // A participation not confirmed takes no waiver: what comes first.
  agreementFirst: "Accord à obtenir d'abord",
  // The warning on a title of « Titres et artistes ».
  titleMissing: (names: string) => `Contrat non signé : ${names}`,
  // Upstream (the overview, the Production's preparation).
  callout: {
    title: "Contrats de participation non signés",
    titleOf: (project: string) =>
      `Contrats de participation non signés · ${project}`,
    // Followed by the names, each the way to its contract.
    both: "Tournage et sortie bloqués sans dérogation :",
    shoot: "Tournage bloqué sans dérogation :",
    release: "Sortie bloquée sans dérogation :",
    // What a name's link opens, for a screen reader.
    open: (artist: string) => `Contrat ${de(artist)}`,
    // Anyone without the Juridique: who answers for it.
    owner: (name: string) => `Le Juridique est suivi par ${name}.`,
  },
  // The shoot step.
  shoot: {
    // Around the names, each the way to its contract ; `before` takes the
    // first one, for « de » or « d' ».
    blocked: {
      before: (first: string) =>
        `Tournage bloqué : contrat non signé ${de(first).slice(0, -first.length)}`,
      after: ", et aucune dérogation de tournage ouverte.",
    },
    how: (count: number) =>
      count > 1
        ? "Faites signer les contrats, ou demandez à la direction une dérogation de tournage pour chacun."
        : "Faites signer le contrat, ou demandez à la direction une dérogation de tournage.",
    readiness: {
      before: (first: string) =>
        `Avant le tournage : contrat non signé ${de(first).slice(0, -first.length)}`,
      after:
        ". « Prête pour tournage » reste possible, mais le tournage sera bloqué sans contrat signé ni dérogation de tournage.",
    },
  },
  // Refusals of the database, the missing contracts named.
  refused: {
    shoot: (names: string) =>
      `Tournage impossible : contrat non signé ${de(names)}, et aucune dérogation de tournage ouverte.`,
    release: (names: string) =>
      `Dépôt impossible : contrat non signé ${de(names)}, et aucune dérogation de sortie ouverte.`,
    someone: "une participation",
  },
  // The direction's gestures, in « Participations et contrats ».
  actions: {
    label: (artist: string) => `Dérogations ${de(artist)}`,
    grant: "Accorder une dérogation",
    revoke: (scope: string) => `Révoquer la dérogation ${scope}`,
    request: "Demander une dérogation",
    refuse: "Refuser la demande",
  },
  // The owner's request, answered by the direction.
  request: {
    title: (artist: string, title: string) =>
      `Demander une dérogation · ${artist} · ${title}`,
    submit: "Demander",
    done: "Dérogation demandée à la direction.",
    pending: "Dérogation demandée à la direction",
    by: (who: string, reason: string) =>
      `Dérogation demandée par ${who} : « ${reason} »`,
  },
  refuse: {
    title: (artist: string, title: string) =>
      `Refuser la dérogation · ${artist} · ${title}`,
    reason: "Motif du refus",
    submit: "Refuser",
    done: "Demande refusée.",
  },
  grant: {
    title: (artist: string, title: string) =>
      `Accorder une dérogation · ${artist} · ${title}`,
    description:
      "Autorise exceptionnellement à avancer sans contrat signé, pour un seul périmètre : une dérogation de tournage ne vaut pas pour la sortie. Elle reste dans l'historique, et vous pouvez la révoquer.",
    scope: "Périmètre",
    reason: "Motif",
    reasonPlaceholder: "Ex. le contrat part en signature lundi",
    risk: "Risque",
    riskPlaceholder: "Ex. image utilisée sans accord écrit",
    due: "Échéance",
    dueHint: "Passée cette date, la dérogation ne couvre plus.",
    submit: "Accorder",
    done: "Dérogation accordée.",
  },
  revoke: {
    title: (scope: string, artist: string) =>
      `Révoquer la dérogation ${scope} · ${artist}`,
    description:
      "La dérogation cesse de couvrir aussitôt. Elle reste dans l'historique, avec qui l'a révoquée et pourquoi.",
    grantedLabel: "Accordée",
    granted: (who: string, date: string) => `Par ${who} le ${date}`,
    reasonLabel: "Motif",
    due: "Échéance",
    reason: "Motif de la révocation",
    submit: "Révoquer",
    done: "Dérogation révoquée.",
  },
  errors: {
    reasonRequired: "Le motif est obligatoire.",
    dueRequired: "Choisissez l'échéance.",
    due_in_past: "L'échéance ne peut pas être passée.",
    contract_signed:
      "Le contrat est déjà signé : aucune dérogation n'est nécessaire.",
    waiver_open: "Une dérogation de ce périmètre est déjà ouverte.",
    participation_not_confirmed:
      "Seule une participation confirmée reçoit une dérogation.",
    title_abandoned: "Ce titre est abandonné : rien n'est bloqué pour lui.",
    waiver_revoked: "Cette dérogation est déjà révoquée.",
    request_open: "Une demande est déjà en attente pour ce contrat.",
    request_decided: "Cette demande a déjà reçu sa réponse.",
    failed: "La dérogation n'a pas pu être enregistrée. Réessayez.",
  } as Record<string, string>,
} as const;
