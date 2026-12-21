import Link from "next/link";

import { ClearanceBody } from "@/components/legal/clearance/clearance-drawer";
import {
  ContractInvoice,
  type ContractInvoices,
} from "@/components/invoices/contract-invoice";
import { PersonLink } from "@/components/portal/person-link";
import { contractSignerDraft } from "@/lib/contracts/signer-email";
import { FormalityCard } from "@/components/legal/formalities/formality-card";
import { ContractPanel } from "@/components/legal/tracking/contract-panel";
import { FicheMarkSent } from "@/components/legal/tracking/fiche-mark-sent";
import { FichePanel } from "@/components/legal/tracking/fiche-panel";
import { SacemDeclaredButton } from "@/components/legal/demarches/sacem-declared-button";
import {
  SacemTitleChange,
  SacemTitleForm,
} from "@/components/legal/demarches/sacem-title-form";
import { SplitPanel } from "@/components/legal/tracking/split-panel";
import { Button } from "@/components/ui/button";
import type { ContractProof } from "@/lib/contracts/proof";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Clearances } from "@/lib/legal/clearance/types";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import type { BoardRow } from "@/lib/legal/plan/board";

const fr = { legal, legalDemarches };

/**
 * One step of a démarche, done in place (a person's fiche, their contract,
 * a borrowing, a title's split, its SACEM bulletin): the panel the Suivi
 * used to open beside its line, now the body of the démarche's step.
 */
export async function DemarchePart({
  projectId,
  projectTitle,
  row,
  clearances,
  proof,
  cards,
  invoices,
  direction,
  menu,
  readOnly = false,
}: {
  projectId: string;
  projectTitle: string;
  row: BoardRow;
  // The step is locked: what it shows is read, never acted on (B5).
  readOnly?: boolean;
  // The borrowings' context (who validates, the organization).
  clearances: Clearances;
  proof: Record<string, ContractProof>;
  cards: Record<string, ContractCardData>;
  invoices: ContractInvoices;
  direction: string;
  // The Contrat card's « ⋯ » (CardMenu, « Accords »).
  menu?: React.ReactNode;
}) {
  const panel = row.panel;
  switch (panel.kind) {
    case "fiche":
      return (
        <FichePanel
          projectId={projectId}
          projectTitle={projectTitle}
          row={panel.row}
          badge={row.badge}
          personLink={
            <PersonLink
              projectId={projectId}
              projectTitle={projectTitle}
              contactId={panel.row.contactId}
              // Its row in the Fiche card, in the e-mail's place.
              bare
              // « Marquer la fiche comme envoyée »: on the link's row, with
              // its copy and send gestures, not alone below it (Ibé, B2).
              tools={
                panel.row.state === "link_generated" &&
                panel.row.pageLink &&
                panel.row.formId ? (
                  <FicheMarkSent
                    projectId={projectId}
                    formId={panel.row.formId}
                  />
                ) : undefined
              }
            />
          }
        />
      );
    case "contract": {
      const contractId = panel.row.contract?.id;
      // The e-mail « Envoyer à … » will send, shown before it leaves.
      const draft =
        contractId && panel.row.state === "ready_for_signature"
          ? await contractSignerDraft(contractId)
          : null;
      const invoice = contractId ? invoices.byContract[contractId] : undefined;
      return (
        <ContractPanel
          projectId={projectId}
          row={panel.row}
          card={contractId ? (cards[contractId] ?? null) : null}
          invoice={
            invoice && (
              <ContractInvoice
                projectId={projectId}
                personName={panel.row.name}
                data={invoice}
                view={{ ...invoices.view, direction }}
              />
            )
          }
          canValidate={clearances.canValidate}
          organizationId={clearances.organizationId}
          direction={direction}
          draft={draft}
          menu={menu}
          personLink={
            panel.row.contract &&
            ["ready_for_signature", "signature_pending"].includes(
              panel.row.state,
            ) && (
              <PersonLink
                projectId={projectId}
                projectTitle={projectTitle}
                contactId={panel.row.contactId}
                bare
              />
            )
          }
          proof={
            panel.row.contract ? (proof[panel.row.contract.id] ?? null) : null
          }
        />
      );
    }
    case "split":
      return (
        <SplitPanel
          projectId={projectId}
          split={panel.split}
          readOnly={readOnly}
        />
      );
    case "clearance":
      return (
        <ClearanceBody
          projectId={projectId}
          clearance={panel.clearance}
          context={clearances}
          directionName={direction}
          footerBelow
        />
      );
    case "sacem":
      // Nobody said whether the title is declared, or a third party
      // declares it (PDS MIC 3, 05): its decision, in the Plan d'action's
      // titles, not a bulletin to prepare. A bulletin already begun is
      // shown as it is (audit du 29/11/2026).
      if (
        !panel.title.formality &&
        (row.id.startsWith("sacem:") ||
          row.item?.current === "waiting_external")
      ) {
        // The decision, made here (audit du 04/12/2026, B3: its button led
        // to the former Plan d'action, which decides no title any more).
        if (row.id.startsWith("sacem:"))
          return (
            <SacemTitleForm
              projectId={projectId}
              masterId={panel.title.masterId}
              title={panel.title.title}
              sacem={panel.sacem ?? null}
            />
          );
        // The third party's declaration: PDS says it is done (audit du
        // 29/11/2026: nothing ended the step); the title's choice changes
        // here, never through the former Plan d'action (B3).
        return (
          <div className="flex flex-col gap-3">
            <ToneCallout tone="info">
              {panel.thirdParty
                ? fr.legalDemarches.reasons.sacemThirdPartyOf(panel.thirdParty)
                : fr.legalDemarches.reasons.sacemThirdParty}
            </ToneCallout>
            <div className="flex flex-wrap gap-2">
              <SacemDeclaredButton
                projectId={projectId}
                masterId={panel.title.masterId}
                thirdParty={panel.thirdParty ?? null}
              />
            </div>
            <SacemTitleChange
              projectId={projectId}
              masterId={panel.title.masterId}
              title={panel.title.title}
              sacem={panel.sacem ?? null}
            />
          </div>
        );
      }
      // Locked: what it waits for is said once, by the step's « Se débloque
      // après … » with its button (Sacha, 17/12/2026: twice, plus a greyed
      // « Ouvrir la formalité »).
      return (
        <FormalityCard
          projectId={projectId}
          projectTitle={projectTitle}
          title={panel.title}
          direction={direction}
          locked={row.item?.current === "blocked"}
        />
      );
    case "link":
      return panel.href ? (
        <Button
          variant="outline"
          className="self-start"
          nativeButton={false}
          render={<Link href={panel.href} />}
        >
          {fr.legal.board.open}
        </Button>
      ) : null;
    default:
      return null;
  }
}
