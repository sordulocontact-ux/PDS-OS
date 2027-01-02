// Imported from Ibé's PO foundation (po/lib/auth/redirects.ts), routes extended.
// Les états d'accès et la seule fonction qui décide où envoyer quelqu'un.
// Chaque état a exactement une page qui l'affiche ; toutes les autres y
// renvoient. C'est ce qui garantit l'absence de boucle de redirection.

export type AccessState =
  | "anonymous"
  | "unlinked"
  // La base n'a pas pu répondre. L'accès est refusé par prudence, mais ce
  // n'est pas un problème de compte : c'est une panne, et elle se réessaie.
  | "unavailable"
  | "disabled"
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export const ACCESS_STATES: readonly AccessState[] = [
  "anonymous",
  "unlinked",
  "unavailable",
  "disabled",
  "pending",
  "approved",
  "rejected",
  "suspended",
];

// PDS positions. A position is not a permission: what each one allows is
// decided by the database (role_permissions) and read from get_my_access.
export const ORGANIZATION_ROLES = [
  "general_director",
  "project_manager",
  "creative_director",
  // Business module (BIZ 1, 11/11/2026): Glen negotiates the deals assigned
  // to him, Thibault develops the business.
  "business_manager",
  "business",
] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export function isOrganizationRole(value: unknown): value is OrganizationRole {
  return (
    typeof value === "string" &&
    (ORGANIZATION_ROLES as readonly string[]).includes(value)
  );
}

// Permissions of the V1 matrix (docs/CONTEXTE-PROJET.md § 12). Checks ask
// for a permission, never for a position.
export const PERMISSIONS = [
  "administer",
  "assign_projects",
  "validate",
  "pilot_projects",
  "creative_work",
  "manage_catalog",
  "create_projects",
  // Sees every project, and reads their contracts (the direction).
  "view_all_projects",
  "archive_records",
  "read_feedback",
  // Adds and edits the people and organizations of the network.
  "manage_network",
  // Creates and follows contracts (the direction and project managers).
  "manage_contracts",
  // Sees and runs a project's Juridique (the direction and project managers).
  "manage_legal",
  // Creates and runs the studio sessions (the direction and project managers).
  "manage_sessions",
  // Negotiates the deals assigned to them (business manager, business).
  "negotiate",
  // Reads the artists' budgets and enters their direct spends (the
  // direction, project managers and business managers, BUD 1, 11/11/2026).
  "read_artist_budgets",
  // Opens and changes an artist's envelope (the direction, BUD 2).
  "manage_artist_budgets",
  // Opens a deal on an artist, his own (business manager, Ibé 12/11/2026).
  "open_deals",
  // Reads the Finance page: every total of the team's spending (the
  // direction and business, Sacha 12/11/2026; no longer the business
  // managers, Ibé 30/11/2026).
  "read_finance",
  // Writes the treasury and the money in: the balance, the reserve, the
  // incomes and their receipts (the direction and the Finance, Ibé's ticket
  // « Cockpit Finance » and Sacha, 13/11/2026).
  "manage_finance",
  // Validates the contract templates and the contracts submitted (the
  // business manager, the direction supervising: Ibé, 18/11/2026).
  "validate_contracts",
  // Reads every e-mail of PO's mailbox, not only one's own (the direction,
  // Sacha 23/11/2026).
  "read_mailbox",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export function isPermission(value: unknown): value is Permission {
  return (
    typeof value === "string" &&
    (PERMISSIONS as readonly string[]).includes(value)
  );
}

// The point of an action a production step belongs to (lib/marketing/
// actions/kinds.ts PRODUCTION_POINTS; a cover's journey reads « devis » and
// « montage » as its « versions »).
// Frieze in six points (05/12/2026): the former Préparation is in Tournage,
// the Livraison in Montage; `ligne=` opens the step's line in place
// (components/marketing/action/production-lines.tsx).
const PRODUCTION_SLUG: Record<string, string> = {
  organisation: "devis",
  quote: "devis",
  call: "tournage",
  direction: "tournage",
  "follow-up": "tournage",
  gear: "tournage",
  locations: "tournage",
  "call-sheet": "tournage",
  readiness: "tournage",
  preproduction: "tournage",
  shoot: "tournage",
  rushes: "tournage",
  post: "montage",
  control: "montage",
  delivery: "montage",
};
const productionPointSlug = (step: string) => {
  const [key, anchor] = step.split("#");
  const slug = PRODUCTION_SLUG[key] ?? "devis";
  return `${slug}&ligne=${key}${anchor ? `#${anchor}` : ""}`;
};

export const routes = {
  home: "/",
  login: "/login",
  signup: "/signup",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authConfirm: "/auth/confirm",
  authState: "/auth/state",
  pending: "/pending",
  accessDenied: "/access-denied",
  unavailable: "/unavailable",
  app: "/app",
  assistant: "/app/assistant",
  assistantConversation: (id: string) => `/app/assistant/${id}`,
  work: "/app/work",
  // « Mes tâches »: the person's own to-do list, a section of the Travail.
  workTasks: "/app/work?section=taches",
  // Every visible project's dates, one calendar (?mode=week&date=…).
  calendar: "/app/calendar",
  // Notes: the calls' reports and transcripts, and written notes.
  notes: "/app/notes",
  calls: "/app/calls",
  // A call opened from the Calls section, the navigation staying on Calls:
  // an internal meeting or a project's call (its project linked from it).
  call: (callId: string) => `/app/calls/${callId}`,
  // PROJ-AMEL-01: a call's closed report, as a recipient reads it.
  callReport: (callId: string) => `/app/calls/${callId}/report`,
  // A sent summary of a meeting as a PDF (the e-mail's attachment).
  callSummaryPdf: (callId: string, version: number) =>
    `/api/calls/${callId}/summary?v=${version}`,
  callReportPdf: (callId: string, version: number, scope: string) =>
    `/api/calls/${callId}/report?v=${version}&scope=${scope}`,
  // Every file the viewer may read, across artists, titles, projects, contracts.
  files: "/app/files",
  // PO's mailbox (Sacha 23/11/2026): the e-mails one received and sent
  // through PDS OS, every one for the direction (?vue=recus|envoyes&type=…).
  mailbox: "/app/mail",
  // Every spend the reader may see, projects and artists (BUD 3).
  expenses: "/app/expenses",
  // Finance (Ibé's ticket « Cockpit Finance », 13/11/2026): the overview,
  // with the treasury since 30/11/2026 (?horizon=30|60|90), the budgets
  // (?type=), the money in (?vue=), the spends (?vue=).
  finance: "/app/finance",
  // The month's moves as a calendar (?mois=YYYY-MM).
  financePlanning: "/app/finance/planning",
  financeBudgets: "/app/finance/budgets",
  financeIncomes: "/app/finance/encaissements",
  financeSpends: "/app/finance/depenses",
  financeFundings: "/app/finance/financements",
  financeReconcile: "/app/finance/rapprochement",
  financeReceipts: "/app/finance/justificatifs",
  financeAlerts: "/app/finance/alertes",
  financeExports: "/app/finance/exports",
  // A CSV of Finance (lot 7): ?type=depenses|factures|encaissements|banque.
  financeExport: (type: string) => `/api/finance/export?type=${type}`,
  // One envelope (lot 4): projet | artiste | centre.
  financeBudget: (kind: "projet" | "artiste" | "centre", id: string) =>
    `/app/finance/budgets/${kind}/${id}`,
  // The Business module's deals (BIZ 2 to 4): the list, a deal's page.
  deals: "/app/deals",
  deal: (dealId: string) => `/app/deals/${dealId}`,
  // A deal memo as a PDF (BIZ 7).
  dealMemoPdf: (dealId: string, memoId: string) =>
    `/api/deals/${dealId}/memos/${memoId}`,
  // Features on trial before they enter the app (any member).
  labo: "/app/labo",
  network: "/app/network",
  networkContact: (id: string) => `/app/network/${id}`,
  contracts: "/app/contracts",
  contract: (id: string) => `/app/contracts/${id}`,
  contractTemplates: "/app/contracts/templates",
  // The Modèles tab of the Contrats page, where every link to the templates goes.
  contractTemplateList: "/app/contracts?tab=templates",
  // One template, its own page (JUR-19), by its series.
  contractTemplate: (seriesId: string) =>
    `/app/contracts/templates/${seriesId}`,
  contractDocumentPdf: (id: string) => `/api/contracts/${id}/document`,
  // The same PDF shown in a new tab rather than downloaded.
  contractDocumentView: (id: string) => `/api/contracts/${id}/document?view=1`,
  formalityDraftPdf: (id: string) => `/api/legal/formalities/${id}/draft`,
  formalityDocumentPdf: (id: string, version: number) =>
    `/api/legal/formalities/${id}/document?version=${version}`,
  feedback: "/app/feedback",
  members: "/app/members",
  // Each member's own settings: their requests to PO of the day.
  settings: "/app/settings",
  // Paramètres, one page per subject (27/11/2026); « settings » opens the
  // first one.
  settingsUsage: "/app/settings/utilisation",
  settingsAppearance: "/app/settings/apparence",
  settingsNotifications: "/app/settings/notifications",
  settingsShortcuts: "/app/settings/raccourcis",
  settingsConnections: "/app/settings/connexions",
  settingsBilling: "/app/settings/coordonnees",
  settingsDistribution: "/app/settings/distribution",
  membersNew: "/app/members/new",
  artists: "/app/catalog/artists",
  artist: (id: string) => `/app/catalog/artists/${id}`,
  artistDiscography: (id: string) => `/app/catalog/artists/${id}/discography`,
  artistMasters: (id: string) => `/app/catalog/artists/${id}/masters`,
  artistProjects: (id: string) => `/app/catalog/artists/${id}/projects`,
  artistFiles: (id: string) => `/app/catalog/artists/${id}/files`,
  // Its envelope by poste and its spends (BUD 2), for the budget's readers.
  // « Business » of an artist (BIZ 10): its deals, then its budget.
  artistBusiness: (id: string) => `/app/catalog/artists/${id}/business`,
  artistBudget: (id: string) => `/app/catalog/artists/${id}/business#budget`,
  artistIdentity: (id: string) => `/app/catalog/artists/${id}/identity`,
  // Selections of artists, before a project (lot 4 of docs/pds-mic-plan.md):
  // under the artists, a static segment beside [artistId].
  artistSelections: "/app/catalog/artists/selections",
  artistSelection: (id: string) => `/app/catalog/artists/selections/${id}`,
  artistSessions: (id: string) => `/app/catalog/artists/${id}/sessions`,
  // Studio sessions: their own page, seen from each artist, project and
  // title they concern (retour d'Ibé du 01/11/2026).
  sessions: "/app/sessions",
  session: (id: string) => `/app/sessions/${id}`,
  // The Catalogue's maquettes: titles not yet decided for a release.
  demos: "/app/catalog/demos",
  demosNew: "/app/catalog/masters/new?maquette=1",
  masters: "/app/catalog/masters",
  mastersNew: "/app/catalog/masters/new",
  master: (id: string) => `/app/catalog/masters/${id}`,
  // Six tabs (overview, audio, credits, rights, projects, files); the other
  // sections are blocks of one of them, reached by their anchor. Their old
  // URLs redirect here.
  masterAudio: (id: string) => `/app/catalog/masters/${id}/audio`,
  masterSessions: (id: string) => `/app/catalog/masters/${id}/audio#sessions`,
  masterVariants: (id: string) => `/app/catalog/masters/${id}#variants`,
  masterCredits: (id: string) => `/app/catalog/masters/${id}/credits`,
  masterSplits: (id: string) =>
    `/app/catalog/masters/${id}/credits#splits-master`,
  masterRights: (id: string) => `/app/catalog/masters/${id}/rights`,
  masterDistribution: (id: string) =>
    `/app/catalog/masters/${id}/projects#distribution`,
  masterProjects: (id: string) => `/app/catalog/masters/${id}/projects`,
  masterFiles: (id: string) => `/app/catalog/masters/${id}/files`,
  // Title form pre-filled from another title (name, credits): a variant.
  mastersNewVariantOf: (masterId: string) =>
    `/app/catalog/masters/new?variantOf=${masterId}`,
  // Title form with this artist already credited (from the artist page).
  mastersNewForArtist: (artistId: string) =>
    `/app/catalog/masters/new?artist=${artistId}`,
  projects: "/app/projects",
  projectsNew: "/app/projects/new",
  // Creation form with this master already linked (from the master page).
  projectsNewFromMaster: (masterId: string) =>
    `/app/projects/new?master=${masterId}`,
  // A collective made from this selection of artists (lot 5 of
  // docs/pds-mic-plan.md): from the selection's page.
  projectsNewFromSelection: (selectionId: string) =>
    `/app/projects/new?selection=${selectionId}`,
  project: (id: string) => `/app/projects/${id}`,
  // A collective's titles, each with its journeys (Maël 25/11/2026), and
  // one title's page.
  projectTracks: (id: string) => `/app/projects/${id}/tracks`,
  projectTrack: (id: string, titleId: string) =>
    `/app/projects/${id}/tracks/${titleId}`,
  // « Titres et artistes » of a collective (lot 6 of docs/pds-mic-plan.md).
  projectTitles: (id: string) => `/app/projects/${id}/titles`,
  // Its titles' ISRC and ISWC, all at once.
  projectTitleCodes: (id: string) => `/app/projects/${id}/titles/codes`,
  // A collective's releases (lot 13 of docs/pds-mic-plan.md).
  projectReleases: (id: string) => `/app/projects/${id}/releases`,
  // A collective's Plans de sortie, one per title (lot 14).
  projectReleasePlans: (id: string) => `/app/projects/${id}/release-plans`,
  projectReleasePlan: (id: string, titleId: string) =>
    `/app/projects/${id}/release-plans/${titleId}`,
  // A version of a title's plan: its HTML, ?format=pdf its PDF.
  titlePlanVersion: (projectId: string, versionId: string) =>
    `/api/projects/${projectId}/title-plans/${versionId}`,
  // The shared link of a title's plan version (read without an account).
  sharedTitlePlan: (token: string) => `/t/${token}`,
  // The Cadrage's entry: it opens the step that waits for the viewer.
  projectFraming: (id: string) => `/app/projects/${id}/framing`,
  // One step of the Cadrage (lib/framing/journey.ts): start, brief, plan.
  // Any other value (« dimensions », a dimension, « review »: the screens
  // before 04/12/2026, kept in notifications) is the Brief.
  projectFramingStep: (id: string, step: string) =>
    `/app/projects/${id}/framing/${
      ["start", "brief", "plan"].includes(step) ? step : "brief"
    }`,
  // One question of the Cadrage (lib/framing/dimensions.ts): its line of
  // the Brief, opened (`?ligne=`), when the Brief has one.
  projectFramingQuestion: (id: string, _dimension: string, key: string) =>
    `/app/projects/${id}/framing/brief?ligne=${encodeURIComponent(key)}`,
  // The screens of « Les 6 dimensions » (before 04/12/2026): the Brief.
  // (Extra arguments of the old callers — box, dimension, party — are
  // ignored.)
  projectFramingLine: (id: string, key: string | null, ...old: unknown[]) => {
    void old;
    return `/app/projects/${id}/framing/brief${key ? `?ligne=${encodeURIComponent(key)}` : ""}`;
  },
  projectFramingAfter: (id: string, key?: string) => {
    void key;
    return `/app/projects/${id}/framing/brief`;
  },
  // What PO understood from a framing call: the Brief, pre-filled.
  projectFramingReview: (id: string) => `/app/projects/${id}/framing/brief`,
  // The Plan du projet: step 3 of the Cadrage.
  projectPlan: (id: string) => `/app/projects/${id}/framing/plan`,
  // The shareable Brief, printable as a PDF.
  projectFramingBrief: (id: string) => `/app/projects/${id}/framing/brief`,
  // The same Brief as a downloaded PDF file.
  // `version`: the version the page shows (PROJ-BUG-05), the latest otherwise.
  projectFramingBriefPdf: (id: string, version?: number | null) =>
    `/api/projects/${id}/framing-brief${version ? `?version=${version}` : ""}`,
  // The Marketing by action (proto marketing-action.html, 03/12/2026): one
  // page, the Stratégie, one page per action, the Bilan, the Direction
  // créative. `etape` opens a point of their frieze (« ?etape=devis »).
  projectMarketing: (id: string) => `/app/projects/${id}/marketing`,
  projectMarketingStrategy: (id: string, etape?: string) =>
    `/app/projects/${id}/marketing/strategie${etape ? `?etape=${etape}` : ""}`,
  projectMarketingAction: (id: string, actionId: string, etape?: string) =>
    `/app/projects/${id}/marketing/actions/${actionId}${etape ? `?etape=${etape}` : ""}`,
  projectMarketingBilan: (id: string, etape?: string) =>
    `/app/projects/${id}/marketing/bilan${etape ? `?etape=${etape}` : ""}`,
  projectMarketingCreative: (id: string, etape?: string) =>
    `/app/projects/${id}/marketing/direction-creative${etape ? `?etape=${etape}` : ""}`,
  // The Brief de sortie and its rétroplanning, exported as a PDF.
  projectMarketingPdf: (id: string) => `/api/projects/${id}/marketing-plan`,
  // The old addresses of the five parts of the Marketing now lead to the
  // Marketing by action (03/12/2026); the pages at the old paths redirect.
  projectStrategy: (id: string) => `/app/projects/${id}/marketing/strategie`,
  // A step of the Stratégie's journey (proto « Projet complet »): start,
  // dimensions, validation, validated.
  projectStrategyStep: (id: string, step: string) =>
    `/app/projects/${id}/marketing/strategie?etape=${step === "start" ? "demarrer" : "brief"}`,
  // The Brief de sortie, validated by the direction in its step (ticket
  // Stratégie § 8–9); /strategy/brief redirects there.
  projectStrategyBrief: (id: string) =>
    `/app/projects/${id}/marketing/strategie?etape=brief`,
  // One stored version of the Brief de sortie (V1, V2…), as it was sent.
  // A strategy document's version by its id: redirects to its page.
  projectStrategyDocument: (id: string, documentId: string) =>
    `/app/projects/${id}/strategy/document/${documentId}`,
  projectStrategyBriefVersion: (id: string, version: number) =>
    `/app/projects/${id}/strategy/validation?v=${version}`,
  // A stored version of a strategy document as a PDF file.
  projectStrategyDocumentPdf: (id: string, documentId: string) =>
    `/api/projects/${id}/strategy-documents/${documentId}`,
  // The Plan de sortie generator, one step at a time (ticket Stratégie § 11).
  // Follow-up of a validated strategy, before and after the release.
  projectStrategyFollowUp: (id: string) =>
    `/app/projects/${id}/marketing/bilan?etape=suivi`,
  // A recommendation of the follow-up, from its task or a PO conversation.
  projectStrategyRecommendation: (id: string, recommendationId: string) =>
    `/app/projects/${id}/marketing/bilan?etape=suivi#reco-${recommendationId}`,
  projectStrategyReleasePlan: (id: string, step?: number) =>
    `/app/projects/${id}/strategy/release-plan${step ? `?step=${step}` : ""}`,
  // The Dossier de presse generator, one step at a time (ticket § 12).
  projectStrategyPressKit: (id: string, step?: number) =>
    `/app/projects/${id}/strategy/press-kit${step ? `?step=${step}` : ""}`,
  // A shared external document of the Stratégie, read without an account.
  sharedDocument: (token: string) => `/d/${token}`,
  // The Brief de cadrage's PDF, latest version sent, read without an account.
  sharedFramingBrief: (token: string) => `/b/${token}`,
  // PO's question in « Les 8 dimensions » (lib/strategy/questions.ts), and
  // the one after `key`, chosen by the server once the answer is recorded.
  projectStrategyQuestion: (id: string, key: string) =>
    `/app/projects/${id}/marketing/strategie?etape=brief&q=${encodeURIComponent(key)}`,
  projectStrategyAfter: (id: string, key: string) =>
    `/app/projects/${id}/marketing/strategie?etape=brief&after=${encodeURIComponent(key)}`,
  // A dimension of the Stratégie, in « Les 8 dimensions ».
  projectStrategyDimension: (id: string, dimension: string) =>
    `/app/projects/${id}/marketing/strategie?etape=brief#dim-${dimension}`,
  // The Conception's global part is the Direction créative; its Fiches
  // are in the actions (old paths redirect).
  projectDesign: (id: string) =>
    `/app/projects/${id}/marketing/direction-creative`,
  projectDesignStep: (id: string, step: string) =>
    step === "sheets"
      ? `/app/projects/${id}/marketing`
      : `/app/projects/${id}/marketing/direction-creative?etape=${step}`,
  // A validation request of the Conception, to decide (MKT-C2-11).
  projectDesignDecision: (id: string, submissionId: string) =>
    `/app/projects/${id}/design/decisions/${submissionId}`,
  // A creative proposal: redirects to its deliverable's work (MKT-C2-10).
  projectDesignVersion: (id: string, versionId: string) =>
    `/app/projects/${id}/design/versions/${versionId}`,
  // Conception › Intentions (the old direct work, Chemin B), on one target:
  // a deliverable (design_deliverables.id) or « direction », by its anchor.
  projectDesignWork: (id: string, target?: string) =>
    `/app/projects/${id}/marketing/direction-creative?etape=intentions${target ? `#target-${target}` : ""}`,
  // Moodboards and references, one resource linked to any number of targets.
  projectDesignReferences: (id: string) =>
    `/app/projects/${id}/marketing/direction-creative?etape=references`,
  // The artistic direction: responsible, validators, synthesis, submissions.
  projectDesignDirection: (id: string) =>
    `/app/projects/${id}/marketing/direction-creative?etape=direction`,
  // The Brief créatif global; `version` opens a stored one.
  projectDesignBrief: (id: string, version?: number) =>
    `/app/projects/${id}/marketing/direction-creative?etape=brief${version ? `&v=${version}` : ""}`,
  // A stored version of the Brief créatif as a PDF (MKT-C2-12).
  projectDesignBriefPdf: (id: string, version: number) =>
    `/api/projects/${id}/creative-briefs/${version}`,
  // The Fiches Livrables, then one of them.
  projectDesignSheets: (id: string) => `/app/projects/${id}/marketing`,
  // A Fiche is its action's « Fiche » point (found by the sheet's id).
  projectDesignSheet: (id: string, sheetId: string) =>
    `/app/projects/${id}/marketing/actions/${sheetId}?etape=fiche#sheet-${sheetId}`,
  // One deliverable of the Conception, by its anchor.
  projectDesignDeliverable: (id: string, deliverableId: string) =>
    `/app/projects/${id}/marketing/actions/${deliverableId}`,
  projectCalls: (id: string) => `/app/projects/${id}/calls`,
  projectNotes: (id: string) => `/app/projects/${id}/notes`,
  projectSessions: (id: string) => `/app/projects/${id}/sessions`,
  // A session opened inside the project (lib/sessions/door.ts).
  projectSession: (id: string, sessionId: string) =>
    `/app/projects/${id}/sessions/${sessionId}`,
  projectCall: (id: string, callId: string) =>
    `/app/projects/${id}/calls/${callId}`,
  projectRelease: (id: string) => `/app/projects/${id}/release`,
  // Distribution in five steps (lib/ui/distribution-steps.ts): Préparation
  // above, then the Dossier de livraison, the Suivi of the manual deposit,
  // the Plateformes (detection, links, smartlink) and the Clôture.
  projectReleaseDossier: (id: string) => `/app/projects/${id}/release/dossier`,
  projectReleaseTracking: (id: string) =>
    `/app/projects/${id}/release/tracking`,
  projectReleaseOnline: (id: string) => `/app/projects/${id}/release/online`,
  projectReleaseClosure: (id: string) => `/app/projects/${id}/release/closure`,
  // One step (or view) of the Distribution's journey (lib/ui/distribution-steps.ts).
  // The delivery file being prepared or decided, as a PDF.
  projectDistributionDossierPdf: (id: string) =>
    `/api/projects/${id}/distribution-dossier`,
  projectReleaseStep: (id: string, slug: string) =>
    `/app/projects/${id}/release/${slug}`,
  // Specialised workflows next to the 7 steps, one URL per internal step.
  projectMaster: (id: string) => `/app/projects/${id}/master`,
  projectMasterStep: (id: string, step: string) =>
    `/app/projects/${id}/master/${step}`,
  projectLegal: (id: string) => `/app/projects/${id}/legal`,
  projectLegalStep: (id: string, step: string) =>
    `/app/projects/${id}/legal/${step}`,
  projectActivations: (id: string) => `/app/projects/${id}/marketing`,
  // An activation is an action's page (found by its activation's id).
  projectActivation: (id: string, activationId: string) =>
    `/app/projects/${id}/marketing/actions/${activationId}`,
  // framing, concepts, targets, agency, report.
  projectActivationTab: (id: string, activationId: string, tab: string) =>
    `/app/projects/${id}/activations/${activationId}/${tab}`,
  // A collaboration (Influence) or a press target (RP).
  projectActivationTarget: (
    id: string,
    activationId: string,
    targetId: string,
  ) => `/app/projects/${id}/activations/${activationId}/targets/${targetId}`,
  // The creator's express agreement, without account.
  influenceAgreement: (token: string) => `/i/${token}`,
  projectProduction: (id: string) => `/app/projects/${id}/marketing`,
  // Production of one committed deliverable: its preparation.
  projectProductionSheet: (id: string, deliverableId: string) =>
    `/app/projects/${id}/marketing/actions/${deliverableId}`,
  // Its other tabs: preproduction, shoot, post, delivery.
  // A production step: the point of the action that gathers it (the page
  // maps it for a cover's lighter journey), its section by its key.
  projectProductionStep: (id: string, deliverableId: string, step: string) =>
    `/app/projects/${id}/marketing/actions/${deliverableId}?etape=${productionPointSlug(step)}`,
  // Marketing › Suivi & bilan (ticket « Suivi & bilan »): the dashboard.
  projectReview: (id: string) => `/app/projects/${id}/marketing/bilan`,
  projectReviewReports: (id: string) => `/app/projects/${id}/review/reports`,
  // Marketing › Clôture: preparing and deciding the Marketing closing.
  projectReviewClosure: (id: string) =>
    `/app/projects/${id}/marketing/bilan?etape=cloture`,
  projectReviewReportNew: (id: string) =>
    `/app/projects/${id}/review/reports/new`,
  projectReviewReport: (id: string, reportId: string, compare?: string) =>
    `/app/projects/${id}/review/reports/${reportId}${compare ? `?compare=${compare}` : ""}`,
  projectReviewReportPdf: (id: string, reportId: string) =>
    `/api/projects/${id}/marketing-reports/${reportId}`,
  // Vue d'ensemble › Clôture du projet: the whole project's closing, a
  // process apart from the Marketing closing.
  projectClosure: (id: string) => `/app/projects/${id}/closure`,
  projectWork: (id: string) => `/app/projects/${id}/work`,
  projectTeam: (id: string) => `/app/projects/${id}/team`,
  projectDeliverables: (id: string) => `/app/projects/${id}/deliverables`,
  projectFiles: (id: string) => `/app/projects/${id}/files`,
  projectPlanning: (id: string) => `/app/projects/${id}/planning`,
  projectBudget: (id: string) => `/app/projects/${id}/budget`,
  projectValidations: (id: string) => `/app/projects/${id}/validations`,
  // Public, no account: smartlink of a release.
  smartlink: (token: string) => `/l/${token}`,
  // Public, no account: a fiche de renseignements (Juridique 02).
  legalForm: (token: string) => `/f/${token}`,
  legalSplit: (token: string) => `/s/${token}`,
} as const;

// The Label's pages (the music, from the project to the catalogue) are for
// whoever works on it: the direction, the project managers, the creative
// director.
export const LABEL_WORK: readonly Permission[] = [
  "manage_catalog",
  "pilot_projects",
  "view_all_projects",
  "creative_work",
];

/** Whoever negotiates without working on the label (business manager,
 * business): Deals is his own space, « Mes deals », where he arrives (Ibé
 * 30/11/2026: « le plus important, c'est son espace Mes deals »). */
export const negotiatesOnly = (permissions: readonly Permission[]) =>
  permissions.includes("negotiate") &&
  !LABEL_WORK.some((p) => permissions.includes(p));

/** Where an arrival (sign-in, the site's root, an e-mail link) lands: the
 * home, or « Mes deals » for a negotiator. Only arrivals: the sidebar's
 * « Accueil » still opens the home, so no redirect loop. */
export function destinationFor(
  state: AccessState,
  permissions: readonly Permission[] = [],
): string {
  switch (state) {
    case "anonymous":
      return routes.login;
    case "pending":
    case "unlinked":
      return routes.pending;
    case "unavailable":
      return routes.unavailable;
    case "approved":
      return negotiatesOnly(permissions) ? routes.deals : routes.app;
    case "rejected":
    case "suspended":
    case "disabled":
      return routes.accessDenied;
  }
}

/** Where to go back once the database answers again: a page of the app the
 * person was on, never another site (an open redirect). */
export function safeReturnPath(value: unknown): string {
  return typeof value === "string" &&
    /^\/app(\/|$|\?)/.test(value) &&
    !value.includes("\\") &&
    !value.startsWith("//")
    ? value
    : routes.app;
}

/** /unavailable, remembering the page to return to. */
export function unavailableFrom(path: string): string {
  return `${routes.unavailable}?next=${encodeURIComponent(safeReturnPath(path))}`;
}

export function isAccessState(value: unknown): value is AccessState {
  return (
    typeof value === "string" && (ACCESS_STATES as string[]).includes(value)
  );
}
