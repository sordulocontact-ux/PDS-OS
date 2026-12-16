import { IconHandshake, IconPenWriting2 } from "nucleo-sharp-essential";

import { FeeEdit } from "@/components/legal/contracts/contract-document";
import { DemarchePart } from "@/components/legal/demarches/demarche-part";
import { DetailLine } from "@/components/legal/demarches/detail-line";
import type { ContractInvoices } from "@/components/invoices/contract-invoice";
import { PlanSheetProvider } from "@/components/legal/tracking/plan-sheet-context";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { ContractProof } from "@/lib/contracts/proof";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { agreementNatureLabel } from "@/lib/legal/agreement-nature";
import type { Clearances } from "@/lib/legal/clearance/types";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import { saveAgreementFee } from "@/lib/legal/contracts/actions";
import { formatFee } from "@/lib/legal/contracts/fields";
import { amountInput } from "@/lib/utils/money";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { Demarche } from "@/lib/legal/demarches/build";
import type { BoardRow } from "@/lib/legal/plan/board";
import { stepFinished } from "@/lib/legal/title-groups";
import type { JourneyStep } from "@/lib/ui/journey";
import { formatShortDay } from "@/lib/utils/day";

const fr = { legalDemarches };

// A contract read whole while it is written or decided: its agreement
// is in its text, no line above it (proto validé le 07/12/2026).
const DOC_OPEN = new Set(["draft", "review_required"]);

/** Why the contract is not here yet, in one line (never an empty
 * document, audit du 04/12/2026). */
function contractWait(
  row: AgreementRow,
  templatePending: boolean,
): string | null {
  const t = fr.legalDemarches.cards;
  if (row.contract || row.decision.kind !== "agreement") return null;
  if (row.awaitingAgreement) return t.contractAwaiting;
  if (row.fiche !== "complete") return t.contractLater;
  if (!row.template)
    return templatePending ? t.contractTemplatePending : t.contractTemplate;
  return null;
}

/**
 * A person's detail in « Accords », under their card (proto du Juridique
 * validé par Sacha le 07/12/2026). It repeats nothing of the card (name,
 * role, state: the card says them, and StepPanel's « En attente de … » steps
 * aside). It reads as a document: first a line per fact, written as a
 * sentence — the agreement, the fiche once validated (« Voir la fiche »),
 * why the contract is not here yet —, the card's « ⋯ » beside them; then
 * the object one acts on — the fiche to send or to check, the template to
 * validate, the contract as a document —, the decision at its foot. No
 * label, no rule, one level of frame.
 */
export function PersonCardBody({
  projectId,
  projectTitle,
  demarche,
  accordLead,
  templateLead,
  agreement = null,
  menu,
  before,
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
  // « Choisir le modèle du contrat », beside « Le contrat se prépare dès
  // qu'un modèle est choisi ».
  templateLead?: React.ReactNode;
  // The person's agreement as decided, read even before their contract is
  // in the plan.
  agreement?: AgreementRow | null;
  // The card's « ⋯ » (CardMenu), beside the lines.
  menu?: React.ReactNode;
  // Above the object: a collective guest's deal.
  before?: React.ReactNode;
  // The template asked for them, decided here by the direction
  // (TemplateRequestBlock); `templatePending`: still to validate.
  template?: React.ReactNode;
  templatePending?: boolean;
  clearances: Clearances;
  proof: Record<string, ContractProof>;
  cards: Record<string, ContractCardData>;
  invoices: ContractInvoices;
  direction: string;
  // Who may answer for it: in the card's « ⋯ » (CardMenu) since lot 3.
  people?: Array<{ personId: string; name: string }>;
  readOnly?: boolean;
}) {
  const t = fr.legalDemarches.cards;
  const fiche = demarche.parts.find((p) => p.panel.kind === "fiche") ?? null;
  const contract =
    demarche.parts.find((p) => p.panel.kind === "contract") ?? null;
  const row = contract?.panel.kind === "contract" ? contract.panel.row : null;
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
      readOnly={readOnly}
    />
  );
  const decided = row ?? agreement;
  const wait = row ? contractWait(row, templatePending) : null;
  const ficheDone = demarche.ficheStep
    ? stepFinished(demarche.ficheStep)
    : fiche?.group === "done";

  // The agreement, unless the contract is read whole (its text says it:
  // a draft, one to decide, a template whose values are still written).
  const docOpen =
    row?.decision.kind === "agreement" &&
    (row.contract ? DOC_OPEN.has(row.state) : !wait);
  const accordShown = decided && !docOpen && !accordLead;
  const accordLine =
    decided &&
    accordShown &&
    (decided.decision.kind === "agreement" ? (
      <DetailLine
        icon={<IconHandshake />}
        tail={
          row &&
          wait &&
          !readOnly && (
            // Its fee stays changeable before generation, fiche or not
            // (no feature lost, 05/12/2026).
            <FeeEdit
              value={
                row.proposal.feeCents ? amountInput(row.proposal.feeCents) : ""
              }
              onSave={saveAgreementFee.bind(null, projectId, row.key)}
            />
          )
        }
      >
        {t.accordLine(
          agreementNatureLabel(decided.decision.nature),
          decided.proposal.feeCents
            ? formatFee(decided.proposal.feeCents)
            : null,
        )}
        <FactSourceHint
          label={t.accordSource(decided.template?.name ?? null)}
        />
      </DetailLine>
    ) : decided.decision.kind === "not_needed" ? (
      <DetailLine icon={<IconHandshake />}>
        {[fr.legalDemarches.summary.noDeal, decided.noAgreementReason]
          .filter(Boolean)
          .join(" · ")}
      </DetailLine>
    ) : null);

  // The fiche once validated: one line, its answers behind « Voir la fiche ».
  const ficheRow = fiche?.panel.kind === "fiche" ? fiche.panel.row : null;
  const ficheFolded = fiche && ficheDone && (decided || accordLead);
  const ficheLine = ficheFolded && (
    <details className="group/fiche flex min-w-0 flex-col gap-3">
      <summary className="cursor-pointer list-none rounded-md outline-none focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
        <DetailLine done>
          {ficheRow?.since
            ? t.ficheDone(formatShortDay(ficheRow.since, { bare: true }))
            : fiche.badge.label}
          <span className="ml-2 text-body-sm text-[color:var(--text-secondary)] underline decoration-[color:var(--border-default)] underline-offset-[3px] hover:text-foreground">
            <span className="group-open/fiche:hidden">{t.ficheShow}</span>
            <span className="hidden group-open/fiche:inline">
              {t.ficheHide}
            </span>
          </span>
        </DetailLine>
      </summary>
      <div className="pt-1">{part(fiche)}</div>
    </details>
  );

  const contractLine = wait && (
    <DetailLine
      icon={<IconPenWriting2 />}
      wait
      tail={wait === t.contractTemplate && !readOnly ? templateLead : null}
    >
      {wait}
    </DetailLine>
  );
  const anyLine = Boolean(accordLine || ficheLine || contractLine);

  return (
    <PlanSheetProvider projectId={projectId} initialOpen={null} actionable={[]}>
      <div className="flex min-w-0 flex-col gap-5">
        {/* The card says whom it waits for: StepPanel's line steps aside. */}
        <span hidden data-step-waiting="page" />
        {(anyLine || menu) && (
          <div className="flex min-w-0 items-start gap-3 pe-[var(--tab-close-room,0px)]">
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              {accordLine}
              {ficheLine}
              {contractLine}
            </div>
            {menu}
          </div>
        )}
        {before}
        {accordLead && <div className="flex flex-wrap gap-2">{accordLead}</div>}
        {template}
        {fiche && !ficheFolded && part(fiche)}
        {contract &&
          !wait &&
          row?.decision.kind !== "not_needed" &&
          // An agreement to decide: its gesture is above (accordLead).
          !(accordLead && row?.state === "unmapped") &&
          part(contract)}
      </div>
    </PlanSheetProvider>
  );
}
