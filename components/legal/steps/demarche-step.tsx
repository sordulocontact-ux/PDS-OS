import { notFound, redirect } from "next/navigation";

import { DecideLead } from "@/components/legal/demarches/decide-lead";
import { CardMenu } from "@/components/legal/demarches/card-menu";
import { DemarcheBody } from "@/components/legal/demarches/demarche-body";
import { PersonCardBody } from "@/components/legal/demarches/person-card-body";
import { GuestAccord } from "@/components/legal/demarches/guest-accord";
import { LotButton } from "@/components/legal/plan/lot-button";
import { ProposedDemarche } from "@/components/legal/demarches/proposed-demarche";
import { PROJECT_TITRE, withTitre } from "@/lib/legal/title-groups";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { can } from "@/lib/auth/access";
import { contractProofOf } from "@/lib/contracts/proof";
import { generateReadyAgreements } from "@/lib/legal/contracts/auto-generate";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import {
  latestRequestOf,
  requestStatesOf,
} from "@/lib/legal/contracts/template-requests";
import { TemplateRequestBlock } from "@/components/legal/contracts/template-request-block";
import type { Demarche } from "@/lib/legal/demarches/build";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { loadContractCards } from "@/lib/legal/contracts/document-card";
import { loadProjectInvoices } from "@/lib/invoices/queries";
import { loadInvoiceStates } from "@/lib/invoices/states";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { pressingStep } from "@/lib/legal/person-cards";
import { saveAgreementFee } from "@/lib/legal/contracts/actions";
import { amountInput } from "@/lib/utils/money";
import { isLocked } from "@/lib/ui/journey";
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
  // A person is one card in « Accords » (audit du 04/12/2026): it opens on
  // the step that presses — their fiche first, then their contract.
  if (kind === "person") {
    const row = ctx.agreements.rows.find((r) => r.key === demarche.ref) ?? null;
    const pressing =
      onFiche && demarche.ficheStep
        ? demarche.ficheStep
        : pressingStep(demarche);
    // The template asked for them: decided on their card (audit, BL4).
    const request = latestRequestOf(ctx.templateRequests).get(demarche.ref);
    const shownRequest =
      request &&
      !row?.contract &&
      (request.status === "draft" || (request.refusal && !row?.template))
        ? request
        : null;
    return (
      <LegalStepFrame
        projectId={projectId}
        stepKey={pressing.key}
        titre={titre}
      >
        <PersonCardBody
          projectId={projectId}
          projectTitle={ctx.project.title}
          demarche={demarche}
          pressing={pressing}
          accordLead={agreementLead(
            ctx,
            demarche,
            // A featured artist to add to the Réseau first: « Décider
            // l'accord » after, in outline (one principal on the page).
            Boolean(ctx.forms.find((f) => f.key === demarche.ref)?.artistId),
          )}
          templateLead={templateLead(ctx, row)}
          agreement={row}
          template={
            shownRequest && (
              <TemplateRequestBlock
                projectId={projectId}
                request={shownRequest}
                canValidate={can(ctx.access, "validate_contracts")}
                direction={ctx.direction ?? fr.legalDemarches.direction}
                organizationId={ctx.clearances.organizationId}
              />
            )
          }
          templatePending={shownRequest?.status === "draft"}
          menu={
            <CardMenu
              projectId={projectId}
              name={demarche.subject}
              // « Changer l'accord » while its contract is not generated
              // (audit, § 4 n° 8), in the card's « ⋯ ».
              agreement={
                row &&
                !row.contract &&
                (row.decision.kind === "agreement" ||
                  row.decision.kind === "not_needed")
                  ? row
                  : null
              }
              organizationId={ctx.clearances.organizationId}
              requests={requestStatesOf(ctx.templateRequests)}
              direction={ctx.direction ?? fr.legalDemarches.direction}
              // « Modifier la rémunération » before generation (Sacha,
              // 17/12/2026: in the Contrat card's « ⋯ »).
              fee={
                row &&
                !row.contract &&
                row.decision.kind === "agreement" &&
                !isLocked(pressing.status)
                  ? {
                      value: row.proposal.feeCents
                        ? amountInput(row.proposal.feeCents)
                        : "",
                      onSave: saveAgreementFee.bind(null, projectId, row.key),
                    }
                  : null
              }
              delegation={
                demarche.own && ctx.tracking.state === "tracking"
                  ? {
                      itemId: demarche.own.id,
                      label: pressing.title,
                      responsibleId: demarche.own.responsibleId,
                      dueOn: demarche.own.dueOn,
                      people: ctx.tracking.people,
                    }
                  : null
              }
            />
          }
          deal={
            <GuestAccord
              projectId={projectId}
              demarche={demarche}
              titre={titre}
            />
          }
          clearances={ctx.clearances}
          proof={Object.fromEntries(proof)}
          cards={cards}
          invoices={{ byContract, view: invoiceView }}
          direction={ctx.direction ?? fr.legalDemarches.direction}
          people={ctx.tracking.state === "tracking" ? ctx.tracking.people : []}
          readOnly={isLocked(pressing.status)}
        />
      </LegalStepFrame>
    );
  }
  const stepKey =
    onFiche && demarche.ficheStep ? demarche.ficheStep.key : demarche.step.key;
  return (
    <LegalStepFrame
      projectId={projectId}
      stepKey={stepKey}
      titre={titre}
      lead={onFiche ? undefined : agreementLead(ctx, demarche)}
    >
      {/* A collective's guest: the deal their contract waits for (proto
          « juridique-par-son »). */}
      {!onFiche && (
        <GuestAccord projectId={projectId} demarche={demarche} titre={titre} />
      )}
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
        quiet={ctx.project.collective}
      />
    </LegalStepFrame>
  );
}

/** « Choisir le modèle du contrat »: an agreement decided without a
 * template, its contract waiting for one (the decision opened on its
 * template), for the project's owner — the gesture of the moment, in the
 * Contrat card that then comes first (Sacha, 17/12/2026). */
function templateLead(
  ctx: Awaited<ReturnType<typeof legalJourneyContext>>,
  row: AgreementRow | null,
): React.ReactNode {
  const owner =
    can(ctx.access, "manage_legal") &&
    (ctx.project.ownerPersonId === null ||
      ctx.project.ownerPersonId === ctx.access.personId);
  if (
    !owner ||
    !row ||
    row.decision.kind !== "agreement" ||
    row.template ||
    row.contract ||
    row.requestedTemplate ||
    row.refusedTemplate
  )
    return undefined;
  return (
    <DecideLead
      projectId={ctx.project.id}
      row={row}
      label={fr.legalDemarches.todo.chooseTemplate}
      organizationId={ctx.clearances.organizationId}
      requests={requestStatesOf(ctx.templateRequests)}
      direction={ctx.direction ?? fr.legalDemarches.direction}
    />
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
  secondary = false,
): React.ReactNode {
  const actor = demarche.step.actor;
  if (demarche.kind !== "person") return undefined;
  const row = ctx.agreements.rows.find((r) => r.key === demarche.ref);
  // An agreement to decide is decided by the project's owner whatever
  // step presses (while their fiche is awaited too: never « À décider »
  // without its gesture, seen 06/12).
  const owner =
    can(ctx.access, "manage_legal") &&
    (ctx.project.ownerPersonId === null ||
      ctx.project.ownerPersonId === ctx.access.personId);
  if (row && isToDecide(row) && (actor?.viewer || owner))
    return (
      <DecideLead
        projectId={ctx.project.id}
        row={row}
        // The decision's own words, never the step's (whose gesture may be
        // the fiche's, seen 06/12: « Envoyer … le lien de sa fiche »).
        label={fr.legalDemarches.todo.mapping(row.name)}
        organizationId={ctx.clearances.organizationId}
        requests={requestStatesOf(ctx.templateRequests)}
        direction={ctx.direction ?? fr.legalDemarches.direction}
        variant={secondary ? "outline" : "default"}
      />
    );
  if (!actor?.viewer) return undefined;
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
