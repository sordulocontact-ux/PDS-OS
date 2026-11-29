import { notFound, redirect } from "next/navigation";

import { DecideLead } from "@/components/legal/demarches/decide-lead";
import { DemarcheBody } from "@/components/legal/demarches/demarche-body";
import { LotButton } from "@/components/legal/plan/lot-button";
import { ProposedDemarche } from "@/components/legal/demarches/proposed-demarche";
import { PROJECT_TITRE, withTitre } from "@/lib/legal/title-groups";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { contractProofOf } from "@/lib/contracts/proof";
import { generateReadyAgreements } from "@/lib/legal/contracts/auto-generate";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import { requestStatesOf } from "@/lib/legal/contracts/template-requests";
import type { Demarche } from "@/lib/legal/demarches/build";
import { loadContractCards } from "@/lib/legal/contracts/document-card";
import { loadProjectInvoices } from "@/lib/invoices/queries";
import { loadInvoiceStates } from "@/lib/invoices/states";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import {
  legalRefSlug,
  legalStepHref,
  legalTitlePlanHref,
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
    // A collective's title: its own « Ajouter au plan », the title kept
    // (audit du 29/11/2026).
    if (ctx.plan.state === "launched")
      redirect(
        titre && titre !== PROJECT_TITRE
          ? legalTitlePlanHref(projectId, titre)
          : legalStepHref(projectId, "plan"),
      );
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

  // Read again on the page one is on: the fiche stays the fiche, the title
  // stays the title (audit du 29/11/2026).
  if (
    kind === "person" &&
    (await generateReadyAgreements(ctx.agreements, ctx.access)) > 0
  ) {
    const here =
      part === "fiche" && demarche.ficheStep
        ? demarche.ficheStep.href
        : demarche.step.href;
    redirect(titre ? withTitre(here, titre) : here);
  }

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
  const onFiche = part === "fiche" && Boolean(demarche.ficheStep);
  const stepKey =
    onFiche && demarche.ficheStep ? demarche.ficheStep.key : demarche.step.key;
  return (
    <LegalStepFrame
      projectId={projectId}
      stepKey={stepKey}
      titre={titre}
      lead={onFiche ? undefined : agreementLead(ctx, demarche)}
    >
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

/**
 * The gesture an agreement waits for before its contract is in the plan
 * (audit du 29/11/2026: « À vous : décider l'accord de X » with no button
 * on the page), at the head of the person's démarche: « Décider l'accord de
 * X » opens their decision here; « Ajouter son contrat au plan » adds it at
 * once. Only the viewer's gesture; anyone else reads whom it waits for.
 */
function agreementLead(
  ctx: Awaited<ReturnType<typeof legalJourneyContext>>,
  demarche: Demarche,
): React.ReactNode {
  const actor = demarche.step.actor;
  if (demarche.kind !== "person" || !actor?.viewer) return undefined;
  const row = ctx.agreements.rows.find((r) => r.key === demarche.ref);
  if (row && isToDecide(row))
    return (
      <DecideLead
        projectId={ctx.project.id}
        row={row}
        label={actor.todo}
        organizationId={ctx.clearances.organizationId}
        requests={requestStatesOf(ctx.templateRequests)}
        direction={ctx.direction ?? fr.legalDemarches.direction}
      />
    );
  if (actor.todo === fr.legalDemarches.todo.addContract)
    return (
      <LotButton
        projectId={ctx.project.id}
        label={actor.todo}
        run={{ kind: "addItems" }}
        primary
      />
    );
  return undefined;
}
