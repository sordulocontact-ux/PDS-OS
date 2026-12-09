import { ficheLead } from "@/lib/legal/forms/state";
import { isLocked } from "@/lib/ui/journey";
import { DemarchePart } from "@/components/legal/demarches/demarche-part";
import { DemarcheOwner } from "@/components/legal/demarches/demarche-owner";
import { ClearanceExit } from "@/components/legal/clearance/clearance-exit";
import { PlanSheetProvider } from "@/components/legal/tracking/plan-sheet-context";
import { StepSection } from "@/components/shell/journey/step-section";
import { StatusBadge } from "@/components/ui/status-badge";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import type { ContractProof } from "@/lib/contracts/proof";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Clearances } from "@/lib/legal/clearance/types";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import type { ContractInvoices } from "@/components/invoices/contract-invoice";
import type { Demarche } from "@/lib/legal/demarches/build";
import type { BoardRow } from "@/lib/legal/plan/board";

const fr = { legal, legalDemarches };

/**
 * The body of a démarche's step (proto Juridique v3): its current part in
 * place — a person's fiche, then once validated their contract, one title
 * at a time — then who answers for it and by when, changeable (a
 * delegation kept in the plan's journal).
 */
export function DemarcheBody({
  projectId,
  projectTitle,
  demarche,
  focus = null,
  clearances,
  proof,
  cards,
  invoices,
  direction,
  owner,
  people,
}: {
  projectId: string;
  projectTitle: string;
  demarche: Demarche;
  // « fiche » (`?partie=fiche`, JUR-10): the person's fiche, with a way back.
  focus?: "fiche" | null;
  clearances: Clearances;
  proof: Record<string, ContractProof>;
  cards: Record<string, ContractCardData>;
  invoices: ContractInvoices;
  direction: string;
  // Who answers for it (« Revient signé en tête de l'étape de … »).
  owner: string;
  // Who may answer for it (delegation).
  people: Array<{ personId: string; name: string }>;
  // A collective (its frieze): « Responsable et échéance » as one discreet
  // line (Sacha, 03/12/2026).
  quiet?: boolean;
}) {
  const { parts, current, own } = demarche;
  const part = (row: BoardRow) => (
    <DemarchePart
      projectId={projectId}
      projectTitle={projectTitle}
      row={row}
      clearances={clearances}
      proof={proof}
      cards={cards}
      invoices={invoices}
      direction={direction}
      readOnly={isLocked(demarche.step.status)}
    />
  );
  // One title at a time (proto Juridique v3): the fiche while it is the
  // object at work, then « Contrat · <modèle> »; what was done before is in
  // « Déjà fait ». A done démarche shows its last part.
  const atWork = current ?? parts[parts.length - 1] ?? null;
  const fiche = parts.find((p) => p.panel.kind === "fiche") ?? null;
  // A person's agreement whose contract is not in the plan yet: its page is
  // its gesture (the lead), never the fiche again, which has its own step
  // (audit du 29/11/2026).
  const agreementOnly =
    focus !== "fiche" &&
    Boolean(demarche.ficheStep) &&
    parts.every((p) => p.panel.kind === "fiche");
  const shown = agreementOnly
    ? null
    : focus === "fiche" && fiche
      ? fiche
      : atWork;
  // Who answers for the step shown: on the fiche's own step, the fiche's
  // item (its responsible, due date and delay), never the agreement's
  // (audit du 29/11/2026).
  const ficheStep = focus === "fiche" ? demarche.ficheStep : undefined;
  const ownerItem = ficheStep ? (fiche?.item ?? null) : own;
  const ownerStep = ficheStep ?? demarche.step;
  // Opened on the fiche while the contract is at work: back to it — unless
  // the fiche is a step of its own, beside the agreement in the journey.
  const back =
    shown !== atWork && atWork && !demarche.ficheStep ? (
      <ViewLink
        href={demarche.step.href}
        className="self-start text-[length:var(--type-body-sm)] font-medium underline underline-offset-4"
      >
        {fr.legalDemarches.backToContract}
      </ViewLink>
    ) : null;
  // The sentence under the part's title, when its state asks for one (a
  // fiche's link to send by hand). A contract still missing values says
  // nothing more: its card and the lock say it (Sacha, 03/12/2026).
  const leadOf = (row: BoardRow) =>
    row.panel.kind === "fiche" ? ficheLead(row.panel.row) : null;
  const titleOf = (row: BoardRow) =>
    row.panel.kind === "contract" && row.panel.row.template
      ? `${fr.legal.board.steps.contract} · ${row.panel.row.template.name}`
      : fr.legal.board.steps[row.panel.kind];
  return (
    <PlanSheetProvider projectId={projectId} initialOpen={null} actionable={[]}>
      {shown &&
        // One part per step: a person's fiche and agreement are two steps
        // (PDS MIC 3, 09), the h1 already names the part.
        (parts.length === 1 || demarche.ficheStep ? (
          <div className="flex flex-col gap-4">
            {leadOf(shown) && (
              <ToneCallout tone="info">{leadOf(shown)}</ToneCallout>
            )}
            {back}
            {part(shown)}
          </div>
        ) : (
          <StepSection
            title={titleOf(shown)}
            description={leadOf(shown)}
            aside={
              <StatusBadge tone={shown.badge.tone} size="sm">
                {shown.badge.label}
              </StatusBadge>
            }
          >
            {back}
            {part(shown)}
          </StepSection>
        ))}
      {/* Who answers for it, the exchanges, then the rare way out: one group
          at the foot (Sacha, 09/11/2026: « cette partie est vraiment moche »). */}
      <div className="mt-3.5 flex flex-col gap-2">
        {ownerItem &&
          ownerStep.status !== "done" &&
          ownerStep.status !== "obsolete" && (
            <DemarcheOwner
              owner={{
                projectId,
                itemId: ownerItem.id,
                label: ownerStep.title,
                responsibleId: ownerItem.responsibleId,
                // The project's responsible by default (the Confirmation
                // sets them), never « À désigner » (audit G7).
                responsibleName: ownerItem.responsibleName ?? owner,
                dueOn: ownerItem.dueOn,
                people,
              }}
              overdue={ownerStep.alert === "overdue"}
              // One discreet line everywhere (audit G7), never a grid row.
              quiet
            />
          )}
        {/* « Échanges » off the screen (proto validé le 07/12/2026, Ibé
            23/11: no history on screen); the exchanges stay in the base. */}
      </div>
      {shown?.panel.kind === "clearance" && (
        <ClearanceExit
          projectId={projectId}
          clearance={shown.panel.clearance}
        />
      )}
    </PlanSheetProvider>
  );
}
