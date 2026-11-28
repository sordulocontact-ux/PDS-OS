import { notFound, redirect } from "next/navigation";

import { DemarcheBody } from "@/components/legal/demarches/demarche-body";
import { ProposedDemarche } from "@/components/legal/demarches/proposed-demarche";
import { withTitre } from "@/lib/legal/title-groups";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { contractProofOf } from "@/lib/contracts/proof";
import { generateReadyAgreements } from "@/lib/legal/contracts/auto-generate";
import { loadContractCards } from "@/lib/legal/contracts/document-card";
import { loadProjectInvoices } from "@/lib/invoices/queries";
import { loadInvoiceStates } from "@/lib/invoices/states";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import {
  legalRefSlug,
  legalStepHref,
  type LegalDemarcheKind,
} from "@/lib/ui/legal-steps";

const fr = { legalDemarches };

/**
 * One démarche of the plan as a step of the Juridique (proto « Projet
 * complet »): its current step done in place, who answers for it, then
 * « Déjà fait ». A person's agreement that became ready is generated on the
 * way (as the Suivi did), then the page is read again.
 */
export async function DemarcheStep({
  projectId,
  kind,
  slug,
  part = null,
  titre = null,
}: {
  projectId: string;
  kind: LegalDemarcheKind;
  slug: string;
  // « fiche »: the person's fiche shown instead of the part at work.
  part?: string | null;
  // A collective: the title whose journey shows it (a guest of two titles).
  titre?: string | null;
}) {
  const ctx = await legalJourneyContext(projectId);
  const demarche = ctx.demarches.find(
    (d) => d.kind === kind && legalRefSlug(d.ref) === slug,
  );
  if (!demarche) {
    // A démarche the launched plan does not hold yet (a title or a person
    // added since the launch, its split started from elsewhere, recette L6
    // du 28/11/2026): the Plan d'action, where « Ajouter au plan » is, not
    // « Page introuvable ».
    if (ctx.plan.state === "launched")
      redirect(legalStepHref(projectId, "plan"));
    notFound();
  }
  if (demarche.proposed)
    return (
      <LegalStepFrame
        projectId={projectId}
        stepKey={demarche.step.key}
        titre={titre}
      >
        <ProposedDemarche demarche={demarche} />
      </LegalStepFrame>
    );

  if (
    kind === "person" &&
    (await generateReadyAgreements(ctx.agreements, ctx.access)) > 0
  )
    redirect(titre ? withTitre(demarche.step.href, titre) : demarche.step.href);

  const contractIds = demarche.parts.flatMap((p) =>
    p.panel.kind === "contract" && p.panel.row.contract
      ? [p.panel.row.contract.id]
      : [],
  );
  const [proof, cards, invoiceView, invoiceStates] = await Promise.all([
    contractProofOf(contractIds),
    loadContractCards(contractIds),
    loadProjectInvoices(projectId, ctx.project.ownerPersonId),
    loadInvoiceStates(projectId),
  ]);
  // A contract's invoice: read by the owner and the direction, where it
  // stands for the Juridique (one invoice system, 20/10/2026).
  const byContract = Object.fromEntries(
    contractIds.map((id) => [
      id,
      {
        invoice: invoiceView.invoices.find((i) => i.contractId === id) ?? null,
        state: invoiceStates.find((s) => s.contractId === id) ?? null,
      },
    ]),
  );
  // A person's fiche is its own step (PDS MIC 3, 09), at `?partie=fiche`.
  const stepKey =
    part === "fiche" && demarche.ficheStep
      ? demarche.ficheStep.key
      : demarche.step.key;
  return (
    <LegalStepFrame projectId={projectId} stepKey={stepKey} titre={titre}>
      <DemarcheBody
        projectId={projectId}
        projectTitle={ctx.project.title}
        demarche={demarche}
        focus={part === "fiche" ? "fiche" : null}
        clearances={ctx.clearances}
        proof={Object.fromEntries(proof)}
        cards={cards}
        invoices={{ byContract, view: invoiceView }}
        direction={ctx.direction ?? fr.legalDemarches.direction}
        owner={
          demarche.own?.responsibleName ??
          ctx.project.ownerName ??
          fr.legalDemarches.direction
        }
        people={ctx.tracking.state === "tracking" ? ctx.tracking.people : []}
      />
    </LegalStepFrame>
  );
}
