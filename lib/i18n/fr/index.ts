/**
 * French UI copy. Every user-facing string lives here, never inline in
 * components. One file per domain, so parallel work never edits the same file.
 */
import { errors } from "./errors";
import { aiUsage } from "./ai-usage";
import { googleConnections } from "./google-connections";
import { activations } from "./activations";
import { activationWork } from "./activation-work";
import { activationBrief } from "./activation-brief";
import { activationInfluence } from "./activation-influence";
import { activationPitch } from "./activation-pitch";
import { activationPress } from "./activation-press";
import { activationAgency } from "./activation-agency";
import { activationJourney } from "./activation-journey";
import { activationCreator } from "./activation-creator";
import { dialogs } from "./dialogs";
import { decisions } from "./decisions";
import { desktop } from "./desktop";
import { assistant } from "./assistant";
import { assistantFinanceDrafts } from "./assistant-finance-drafts";
import { assistantRecords } from "./assistant-records";
import { auth } from "./auth";
import { briefRequests } from "./brief-requests";
import { budget } from "./budget";
import { calendar } from "./calendar";
import { calls } from "./calls";
import { sessions } from "./sessions";
import { demos } from "./demos";
import { callPrep } from "./call-prep";
import { meeting } from "./meeting";
import { catalog } from "./catalog";
import { catalogFiles } from "./catalog-files";
import { contracts } from "./contracts";
import { core } from "./core";
import { datePicker } from "./date-picker";
import { artistIdentity } from "./artist-identity";
import { conception } from "./conception";
import { conceptionCall } from "./conception-call";
import { conceptionJourney } from "./conception-journey";
import { conceptionKinds } from "./conception-kinds";
import { conceptionClosure } from "./conception-closure";
import { conceptionRequests } from "./conception-requests";
import { conceptionRoles } from "./conception-roles";
import { conceptionWork } from "./conception-work";
import { conceptionDirection } from "./conception-direction";
import { conceptionIntents } from "./conception-intents";
import { conceptionRefs } from "./conception-refs";
import { conceptionSheet } from "./conception-sheet";
import { design } from "./design";
import { facts } from "./facts";
import { feedback } from "./feedback";
import { preprod } from "./preprod";
import { framing } from "./framing";
import { framingGuide } from "./framing-guide";
import { framingIntel } from "./framing-intel";
import { journey } from "./journey";
import { moduleFrame } from "./module-frame";
import { labo } from "./labo";
import { laboCaptures } from "./labo-captures";
import { legal } from "./legal";
import { legalClearance } from "./legal-clearance";
import { legalContracts } from "./legal-contracts";
import { legalDemarches } from "./legal-demarches";
import { legalDocuments } from "./legal-documents";
import { legalBulletin } from "./legal-bulletin";
import { legalFormalities } from "./legal-formalities";
import { legalForms } from "./legal-forms";
import { invoices } from "./invoices";
import { legalInvoices } from "./legal-invoices";
import { signedReturns } from "./signed-returns";
import { legalJourney } from "./legal-journey";
import { legalCollective } from "./legal-collective";
import { framingJourney } from "./framing-journey";
import { framingBrief } from "./framing-brief";
import { talkWords } from "./brief-talk";
import { designJourney } from "./design-journey";
import { designSteps } from "./design-steps";
import { legalReadiness } from "./legal-readiness";
import { legalSplits } from "./legal-splits";
import { library } from "./library";
import { mailbox } from "./mailbox";
import { notes } from "./notes";
import { masterBrief } from "./master-brief";
import { masterFinal } from "./master-final";
import { masterInvoice } from "./master-invoice";
import { masterListen } from "./master-listen";
import { masterDelay } from "./master-delay";
import { masterAnswer } from "./master-answer";
import { masterInHouse } from "./master-inhouse";
import { masterFileRequests } from "./master-file-requests";
import { participationWaivers } from "./participation-waivers";
import { collectiveReleases } from "./collective-releases";
import { titleReleasePlans } from "./title-release-plans";
import { titleTracks } from "./title-tracks";
import { legalParticipations } from "./legal-participations";
import { masterJourney } from "./master-journey";
import { reviewJourney } from "./review-journey";
import { masterPage } from "./master-page";
import { masterRound } from "./master-round";
import { masterSource } from "./master-source";
import { masterWorkflow } from "./master-workflow";
import { network } from "./network";
import { notifications } from "./notifications";
import { projectHistory } from "./project-history";
import { planSteps } from "./plan-steps";
import { poQuestion } from "./po-question";
import { projectPlan } from "./project-plan";
import { projectWork } from "./project-work";
import { records } from "./records";
import { production, projectReview } from "./production";
import { projectShell } from "./project-shell";
import { productionBrief } from "./production-brief";
import { productionCall } from "./production-call";
import { productionClosure } from "./production-closure";
import { productionCorrections } from "./production-corrections";
import { productionCallSheetPage } from "./production-call-sheet-page";
import { productionDelivery } from "./production-delivery";
import { productionDirection } from "./production-direction";
import { productionJourney } from "./production-journey";
import { productionLink } from "./production-link";
import { portal } from "./portal";
import { contactLinks } from "./contact-links";
import { roles } from "./roles";
import { stepTools } from "./step-tools";
import { productionLocations } from "./production-locations";
import { productionOrganization } from "./production-organization";
import { productionChecklist } from "./production-checklist";
import { productionDirector } from "./production-director";
import { productionProposal } from "./production-proposal";
import { productionLight } from "./production-light";
import { productionCut } from "./production-cut";
import { productionSchedule } from "./production-schedule";
import { productionPlace } from "./production-place";
import { productionProducer } from "./production-producer";
import { productionReady } from "./production-ready";
import { productionShootExternal } from "./production-shoot-external";
import { productionProvider } from "./production-provider";
import { productionNext } from "./production-next";
import { productionImport } from "./production-import";
import { productionNeeds } from "./production-needs";
import { productionMontage } from "./production-montage";
import { productionPost } from "./production-post";
import { productionPrep } from "./production-prep";
import { productionQuotes } from "./production-quotes";
import { productionPreprod } from "./production-preprod";
import { productionShoot } from "./production-shoot";
import { release } from "./release";
import { distribution } from "./distribution";
import { distributionJourney } from "./distribution-journey";
import { projectDates } from "./project-dates";
import { projectTitles } from "./project-titles";
import { artistSelections } from "./artist-selections";
import { recordLists } from "./record-lists";
import { marketing } from "./marketing";
import { marketingActions } from "./marketing-actions";
import { marketingStrategy } from "./marketing-strategy";
import { marketingReview } from "./marketing-review";
import { onboarding } from "./onboarding";
import { shell } from "./shell";
import { strategy } from "./strategy";
import { strategyBrief } from "./strategy-brief";
import { strategyBriefOut } from "./strategy-brief-out";
import { strategyBudget } from "./strategy-budget";
import { strategyCalendar } from "./strategy-calendar";
import { strategyDeliverables } from "./strategy-deliverables";
import { strategyDocuments } from "./strategy-documents";
import { strategyDispositif } from "./strategy-dispositif";
import { strategyDimensions } from "./strategy-dimensions";
import { strategyDraft } from "./strategy-draft";
import { strategyQuestions } from "./strategy-questions";
import { strategyEntry } from "./strategy-entry";
import { strategyFollowUp } from "./strategy-follow-up";
import { strategyJourney } from "./strategy-journey";
import { strategyKpis } from "./strategy-kpis";
import { strategyPilot } from "./strategy-pilot";
import { strategyPressKit } from "./strategy-press-kit";
import { strategyReleasePlan } from "./strategy-release-plan";
import { transmission } from "./transmission";
import { voice } from "./voice";
import { work } from "./work";
import { workflowStatus } from "./workflow-status";

export const fr = {
  decisions,
  desktop,
  aiUsage,
  googleConnections,
  ...core,
  datePicker,
  errors,
  labo,
  laboCaptures,
  auth,
  shell,
  onboarding,
  calendar,
  calls,
  sessions,
  demos,
  callPrep,
  meeting,
  catalog,
  framing,
  framingGuide,
  framingIntel,
  briefRequests,
  planSteps,
  poQuestion,
  strategy,
  strategyEntry,
  strategyDispositif,
  strategyDeliverables,
  strategyCalendar,
  strategyBudget,
  strategyKpis,
  strategyBrief,
  strategyDocuments,
  strategyReleasePlan,
  strategyPressKit,
  strategyFollowUp,
  strategyPilot,
  strategyDraft,
  strategyQuestions,
  strategyDimensions,
  strategyBriefOut,
  strategyJourney,
  design,
  artistIdentity,
  conception,
  conceptionCall,
  conceptionJourney,
  conceptionKinds,
  conceptionClosure,
  conceptionRequests,
  conceptionRoles,
  conceptionWork,
  conceptionIntents,
  conceptionRefs,
  conceptionDirection,
  conceptionSheet,
  production,
  productionPrep,
  productionQuotes,
  productionBrief,
  productionNeeds,
  productionCall,
  productionImport,
  productionPreprod,
  productionShoot,
  productionMontage,
  productionPost,
  productionDelivery,
  productionDirection,
  productionNext,
  productionClosure,
  productionCorrections,
  productionProvider,
  productionJourney,
  journey,
  moduleFrame,
  productionLink,
  productionLocations,
  productionOrganization,
  productionChecklist,
  productionDirector,
  productionProposal,
  productionLight,
  productionCut,
  productionSchedule,
  productionPlace,
  productionProducer,
  productionReady,
  productionShootExternal,
  productionCallSheetPage,
  marketing,
  marketingActions,
  marketingStrategy,
  marketingReview,
  projectReview,
  release,
  distribution,
  distributionJourney,
  projectDates,
  projectTitles,
  artistSelections,
  recordLists,
  assistant,
  assistantFinanceDrafts,
  assistantRecords,
  voice,
  transmission,
  notifications,
  work,
  projectWork,
  projectPlan,
  projectHistory,
  projectShell,
  budget,
  catalogFiles,
  library,
  mailbox,
  notes,
  network,
  contracts,
  facts,
  legal,
  legalClearance,
  legalContracts,
  legalDemarches,
  legalDocuments,
  legalBulletin,
  legalFormalities,
  legalForms,
  invoices,
  legalInvoices,
  signedReturns,
  legalJourney,
  legalCollective,
  framingJourney,
  framingBrief,
  talkWords,
  designJourney,
  designSteps,
  legalReadiness,
  legalSplits,
  masterWorkflow,
  masterJourney,
  reviewJourney,
  masterBrief,
  masterRound,
  masterFinal,
  masterInvoice,
  masterListen,
  masterDelay,
  masterAnswer,
  masterInHouse,
  masterFileRequests,
  participationWaivers,
  collectiveReleases,
  titleReleasePlans,
  titleTracks,
  legalParticipations,
  masterSource,
  masterPage,
  records,
  feedback,
  workflowStatus,
  activations,
  activationWork,
  activationInfluence,
  activationBrief,
  activationPitch,
  activationPress,
  activationAgency,
  activationJourney,
  activationCreator,
  dialogs,
  stepTools,
  roles,
  portal,
  contactLinks,
  preprod,
} as const;
