import { ContractWaitCard } from "@/components/legal/demarches/contract-wait-card";
import { DemarchePart } from "@/components/legal/demarches/demarche-part";
import type { ContractInvoices } from "@/components/invoices/contract-invoice";
import { PlanSheetProvider } from "@/components/legal/tracking/plan-sheet-context";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { ContractProof } from "@/lib/contracts/proof";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { agreementNatureLabel } from "@/lib/legal/agreement-nature";
import type { Clearances } from "@/lib/legal/clearance/types";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import { formatFee } from "@/lib/legal/contracts/fields";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { Demarche } from "@/lib/legal/demarches/build";
import type { BoardRow } from "@/lib/legal/plan/board";
import { stepFinished } from "@/lib/legal/title-groups";
import type { JourneyStep } from "@/lib/ui/journey";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { legalDemarches };

type Wait = keyof typeof fr.legalDemarches.cards.contractBadge;

/** Why the contract is not here to read yet (never an empty document,
 * audit du 04/12/2026), said by the Contrat card's pill. */
function contractWait(
  row: AgreementRow | null,
  templatePending: boolean,
  toDecide: boolean,
): Wait | null {
  if (row?.contract) return null;
  if (toDecide || !row) return "toDecide";
  if (row.decision.kind === "not_needed") return "noDeal";
  if (row.decision.kind !== "agreement") return "toDecide";
  if (row.awaitingAgreement) return "awaiting";
  if (row.fiche !== "complete") return "later";
  if (!row.template) return templatePending ? "templatePending" : "template";
  return null;
}

const WAIT_TONE: Record<Wait, Tone> = {
  later: "neutral",
  template: "action",
  templatePending: "warning",
  awaiting: "neutral",
  toDecide: "action",
  noDeal: "neutral",
};

/**
 * A person's detail in « Accords », under their card (proto « Proposé v2 —
 * cartes » validé par Sacha le 17/12/2026): three cards laid flat, one per
 * object — Fiche de renseignements, Contrat, Deal (a collective's guest) —,
 * each with its state as a pill, its own gesture and its « ⋯ ». Nothing said
 * twice: the person's card says who and where they stand, each card what
 * its object needs. The card that carries the viewer's gesture comes first
 * and holds the only principal button; the agreement still to decide (or
 * the contract to add to the plan) leads, above the cards — after them for
 * a featured artist still to add to the Réseau, whose Fiche card asks it
 * first.
 */
export function PersonCardBody({
  projectId,
  projectTitle,
  demarche,
  accordLead,
  templateLead,
  agreement = null,
  menu,
  deal,
  template,
  templatePending = false,
  clearances,
  proof,
  cards,
  invoices,
  direction,
  readOnly = false,
}: {
  projectId: string;
  projectTitle: string;
  demarche: Demarche;
  // The step the card shows first (lib/legal/person-cards.ts).
  pressing: JourneyStep;
  // « Décider l'accord de X », « Ajouter son contrat au plan ».
  accordLead?: React.ReactNode;
  // « Choisir le modèle du contrat », in the Contrat card.
  templateLead?: React.ReactNode;
  // The person's agreement as decided, read even before their contract is
  // in the plan.
  agreement?: AgreementRow | null;
  // The Contrat card's « ⋯ » (CardMenu).
  menu?: React.ReactNode;
  // A collective guest's Deal card (GuestAccord).
  deal?: React.ReactNode;
  // The template asked for them, decided here by the direction
  // (TemplateRequestBlock); `templatePending`: still to validate.
  template?: React.ReactNode;
  templatePending?: boolean;
  clearances: Clearances;
  proof: Record<string, ContractProof>;
  cards: Record<string, ContractCardData>;
  invoices: ContractInvoices;
  direction: string;
  // Who may answer for it: in the Contrat card's « ⋯ » (CardMenu).
  people?: Array<{ personId: string; name: string }>;
  readOnly?: boolean;
}) {
  const t = fr.legalDemarches.cards;
  const fiche = demarche.parts.find((p) => p.panel.kind === "fiche") ?? null;
  const contract =
    demarche.parts.find((p) => p.panel.kind === "contract") ?? null;
  const row = contract?.panel.kind === "contract" ? contract.panel.row : null;
  const ficheRow = fiche?.panel.kind === "fiche" ? fiche.panel.row : null;
  const part = (r: BoardRow) => (
    <DemarchePart
      projectId={projectId}
      projectTitle={projectTitle}
      row={r}
      clearances={clearances}
      proof={proof}
      cards={cards}
      invoices={invoices}
      direction={direction}
      menu={r.panel.kind === "contract" ? menu : undefined}
      readOnly={readOnly}
    />
  );
  const decided = row ?? agreement;
  const toDecide = Boolean(accordLead) && (!row || row.state === "unmapped");
  const wait = contractWait(decided, templatePending, toDecide);
  const ficheDone = demarche.ficheStep
    ? stepFinished(demarche.ficheStep)
    : fiche?.group === "done";

  // The agreement as decided, under the Contrat card's name while there is
  // no text to read it in.
  const line =
    decided?.decision.kind === "agreement" ? (
      <>
        {t.accordLine(
          agreementNatureLabel(decided.decision.nature),
          decided.proposal.feeCents
            ? formatFee(decided.proposal.feeCents)
            : null,
        )}
        <FactSourceHint
          label={t.accordSource(decided.template?.name ?? null)}
        />
      </>
    ) : decided?.decision.kind === "not_needed" ? (
      (decided.noAgreementReason ?? undefined)
    ) : undefined;
  const contractCard =
    contract && !wait ? (
      part(contract)
    ) : wait ? (
      <ContractWaitCard
        badge={{ tone: WAIT_TONE[wait], label: t.contractBadge[wait] }}
        line={line}
        menu={menu}
      >
        {template}
        {wait === "template" && !readOnly && templateLead}
      </ContractWaitCard>
    ) : null;
  const ficheCard = fiche && part(fiche);

  // The card of the gesture of the moment first: the fiche while it is not
  // validated, the deal while the contract waits for its accord, else the
  // contract.
  const order =
    fiche && !ficheDone
      ? [ficheCard, contractCard, deal]
      : row?.awaitingAgreement
        ? [deal, contractCard, ficheCard]
        : [contractCard, ficheCard, deal];
  // A featured artist not in the Réseau yet: « Ajouter au Réseau » (their
  // Fiche card) first, then « Décider l'accord ».
  const leadAfter = Boolean(ficheRow?.artistId);
  const lead = accordLead && (
    <div className="flex flex-wrap gap-2">{accordLead}</div>
  );

  return (
    <PlanSheetProvider projectId={projectId} initialOpen={null} actionable={[]}>
      <div className="flex min-w-0 flex-col gap-4 pe-[var(--tab-close-room,0px)]">
        {/* The card says whom it waits for: StepPanel's line steps aside. */}
        <span hidden data-step-waiting="page" />
        {!leadAfter && lead}
        <div className="flex min-w-0 flex-col gap-3">
          {order.map(
            (card, i) =>
              card && (
                <div key={i} className="min-w-0">
                  {card}
                </div>
              ),
          )}
        </div>
        {leadAfter && lead}
      </div>
    </PlanSheetProvider>
  );
}
