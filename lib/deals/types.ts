// The Deal of the Business module (BIZ 2, docs/ARCHITECTURE.md « Business »):
// a negotiation file, not a project. Client-safe: the words of the stages
// are in lib/i18n/fr/deals.ts; who may do what is decided by the database.

/** The stages, in their order; « abandoned » beside them. */
export const DEAL_STAGES = [
  "to_contact",
  "call_planned",
  "negotiation",
  "agreement",
  "contracting",
  "signed",
  "abandoned",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

/** The stages whose call of negotiation is still to hold (Ibé 18/11/2026:
 * the call before any contract). */
export const NEGOTIATION_CALL_STAGES = [
  "to_contact",
  "call_planned",
  "negotiation",
] as const satisfies readonly DealStage[];

/** The stages a deal moves between by « Passer à l'étape » (set_deal_stage). */
export const MOVABLE_DEAL_STAGES = [
  "to_contact",
  "call_planned",
  "negotiation",
  "agreement",
  "contracting",
  "signed",
] as const satisfies readonly DealStage[];
export type MovableDealStage = (typeof MOVABLE_DEAL_STAGES)[number];

export function isDealStage(value: unknown): value is DealStage {
  return (
    typeof value === "string" &&
    (DEAL_STAGES as readonly string[]).includes(value)
  );
}

export const isClosedStage = (stage: DealStage) =>
  stage === "signed" || stage === "abandoned";

/** The kinds of deal (never « influence »: the word is the influence PDS
 * buys, lib/activations). A label or brand deal names the organization PDS
 * negotiates with (its counterpart, Ibé 18/11/2026). */
export const DEAL_KINDS = ["music", "label", "brand_partnership"] as const;
export type DealKind = (typeof DEAL_KINDS)[number];

/** Whether a kind is negotiated with an organization of the Réseau. */
export const hasCounterpart = (kind: DealKind) => kind !== "music";

export type AgreementStatus = "pending" | "validated";

/** How a stopped deal ended (PDS MIC, Ibé 02/12/2026): refused, no answer,
 * withdrawn from the project, other (its reason written). A deal abandoned
 * before 04/12/2026 has none: read as « other ». */
export const DEAL_OUTCOMES = [
  "refused",
  "no_answer",
  "withdrawn",
  "other",
] as const;
export type DealOutcome = (typeof DEAL_OUTCOMES)[number];

export function isDealOutcome(value: unknown): value is DealOutcome {
  return (
    typeof value === "string" &&
    (DEAL_OUTCOMES as readonly string[]).includes(value)
  );
}

/** A deal as its pages read it, with what the reader may do on it. */
export type Deal = {
  id: string;
  kind: DealKind;
  stage: DealStage;
  agreementStatus: AgreementStatus | null;
  participationId: string | null;
  projectId: string | null;
  // The project's name even when the reader does not see the project (the
  // business manager); a link only when he does.
  projectTitle: string | null;
  projectVisible: boolean;
  artistId: string | null;
  artistName: string | null;
  // The organization of the Réseau a label or brand deal is negotiated with.
  counterpartId: string | null;
  counterpartName: string | null;
  // The picture a deal wears (DealPhoto): the artist's for a music deal, the
  // counterpart's logo for a label or brand deal; null without one.
  pictureUrl: string | null;
  // The participation's title: its name, else « Titre n ».
  titleLabel: string | null;
  titlePosition: number | null;
  participationStatus: string | null;
  // The participation's contract status, never copied on the deal.
  contractStatus: string | null;
  assignee: { id: string; name: string } | null;
  // The reader negotiates it: « Négocié par » is not shown to him (Ibé
  // 30/11/2026: « c'est lui qui négocie »).
  mine: boolean;
  nextAction: string | null;
  nextActionOn: string | null;
  followUpOn: string | null;
  // The date the negotiator answers by: the project's accords date when a
  // PDS MIC's deal opens (12/12/2026), following the shoot, or chosen in
  // « Modifier les deals » (transmit_participations).
  dueOn: string | null;
  // How it ended once abandoned (null: open, or abandoned before 04/12/2026
  // = « other »); the reason beside it.
  outcome: DealOutcome | null;
  abandonReason: string | null;
  stageChangedAt: string;
  createdAt: string;
  // The reader's gestures (the database decides again on each write).
  canWrite: boolean;
  canAssign: boolean;
  canDecide: boolean;
  // « Caler le call » on the negotiator's free slots: the deal's negotiator
  // or the direction, a music deal before its accord; never the project's
  // owner any more (can_plan_negotiation_call, 20261204100101).
  canPlanCall: boolean;
  // The reader owns the deal's project: she runs its calls (is_call_owner,
  // Sacha 21/11/2026: « c'est elle qui fait la réunion »).
  ownsProject: boolean;
  // The deal's project has an owner: she writes the negotiation objective,
  // else the direction does (20261201130101).
  projectHasOwner: boolean;
  // Her id: she prepares the contract (memoStep `ctr`, 20261204100101).
  projectOwnerId: string | null;
  // Her name: she prepares the contract, writes the objective (« En attente
  // de Lina Haddad : préparer le contrat »).
  projectOwnerName: string | null;
};

/** A line of a deal's journal. */
export type DealEvent = {
  id: string;
  kind:
    | "created"
    | "assigned"
    | "stage"
    | "agreement_validated"
    | "agreement_refused"
    | "abandoned"
    | "next_action"
    | "term"
    // BIZ 7: a deal memo made or validated, a contract linked, a term of the
    // memo checked against the contract.
    | "memo"
    | "memo_validated"
    | "contract_linked"
    | "contract_check"
    // A deal memo by e-mail (20261120150101).
    | "memo_received"
    | "memo_submitted"
    | "memo_changes_requested"
    | "memo_sent"
    | "memo_loop"
    // The counterpart's answer (20261202150101).
    | "memo_reply"
    | "memo_reply_received"
    | "memo_reminded"
    | "memo_reminders_done"
    // The memo reopened to be modified (20261202170101).
    | "memo_reopened"
    // The negotiation objective (20261201130101).
    | "objective_submitted"
    | "objective_validated"
    | "objective_changes_requested"
    // Handed to a negotiator with a date (PDS MIC, 20261204100101): `reason`
    // is the note, `detail.due_on` the date.
    | "transmitted";
  fromStage: DealStage | null;
  toStage: DealStage | null;
  reason: string | null;
  detail: Record<string, unknown>;
  // « assigned »: who the deal was given to, by name (null: taken back).
  assignee: string | null;
  actor: string | null;
  createdAt: string;
};

/** A member a deal may be given to. */
export type DealNegotiator = { id: string; name: string; role: string };
