import "server-only";

import { notFound } from "next/navigation";
import { trackedCache } from "@/lib/projects/live-deps";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { loadClearances } from "@/lib/legal/clearance/queries";
import { loadConfirmation } from "@/lib/legal/confirmation/queries";
import { loadAgreements } from "@/lib/legal/contracts/queries";
import {
  isToDecide,
  undecidedAgreements,
} from "@/lib/legal/contracts/decision-view";
import { loadTemplateRequests } from "@/lib/legal/contracts/template-requests";
import { withInvoices } from "@/lib/legal/invoices/journey";
import { loadInvoiceStates } from "@/lib/invoices/states";
import {
  demarcheSteps,
  launchedDemarches,
  proposedDemarches,
  type DemarcheContext,
} from "@/lib/legal/demarches/build";
import { loadFormalities } from "@/lib/legal/formalities/queries";
import { loadForms } from "@/lib/legal/forms/queries";
import { loadIntake } from "@/lib/legal/intake/queries";
import { loadLegalInventory } from "@/lib/legal/inventory";
import { legalJourney } from "@/lib/legal/journey";
import { planBoard } from "@/lib/legal/plan/board";
import {
  legalProjectTitles,
  withProjectTitleNames,
} from "@/lib/legal/title-contracts";
import { titleLabelOf } from "@/lib/legal/title-contracts-rules";
import { legalReadiness } from "@/lib/legal/readiness/controls";
import { loadReadinessInputs } from "@/lib/legal/readiness/queries";
import { loadLegalPlan, proposeLegalPlan } from "@/lib/legal/plan/queries";
import { legalPlanRow } from "@/lib/legal/shared-rows";
import { loadSplits } from "@/lib/legal/splits/queries";
import { loadTracking } from "@/lib/legal/tracking/queries";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { personName } from "@/lib/projects/types";
import { listValidatorRows } from "@/lib/framing/related";
import { byProjectVersion } from "@/lib/projects/version-cache";
import { allInOrder } from "@/lib/utils/parallel";

/** The direction's name when exactly one member validates (« Claire
 * Morel »), else none (« La direction »). */
async function validatorName(organizationId: string | null) {
  if (!organizationId) return null;
  const { data, error } = await listValidatorRows(organizationId);
  if (error) console.error("legal validatorName:", error.message);
  return data && data.length === 1
    ? personName(data[0].first_name, data[0].last_name)
    : null;
}

/**
 * Everything the Juridique's steps share, read once per request: access,
 * the project, what each step of the Dossier recorded, each démarche's
 * sources (fiches, agreements, splits, borrowings, bulletins) and the
 * journey for the viewer (lib/legal/journey.ts). 404 without manage_legal,
 * like every page of the section. Read only: nothing is generated here.
 */
export const legalJourneyContext = trackedCache(
  byProjectVersion("legal-context", async (projectId: string) => {
    const [access, launched] = await allInOrder([
      requireApproved(),
      requireLaunchedProject(projectId),
    ]);
    if (!can(access, "manage_legal")) notFound();
    // A collective's titles go by the project's names, not their masters'.
    const project = await withProjectTitleNames(launched);
    const viewerName =
      personName(access.firstName ?? "", access.lastName ?? "") || null;
    // The people's contracts, read once: the Confirmation's titles use
    // them too.
    const agreementsRead = loadAgreements(project, access);
    const [
      intake,
      inventory,
      confirmation,
      plan,
      tracking,
      forms,
      agreements,
      splits,
      clearances,
      formalities,
      direction,
      templateRequests,
      invoiceStates,
      readinessInputs,
    ] = await Promise.all([
      loadIntake(project),
      loadLegalInventory(project, access),
      loadConfirmation(project, access, agreementsRead),
      loadLegalPlan(project, access),
      loadTracking(project, access),
      loadForms(project, access),
      agreementsRead,
      loadSplits(project, access),
      loadClearances(project, access),
      loadFormalities(project, access),
      validatorName(access.organizationId),
      loadTemplateRequests(projectId),
      loadInvoiceStates(projectId),
      // « Prêt pour la sortie » once the plan is launched (the Suivi's
      // condition, same row): read in this round trip, not after it (page
      // loads audit, docs/ARCHITECTURE.md § 3 bis).
      legalPlanRow(projectId).then(({ data }) =>
        data?.launched_at ? loadReadinessInputs(project, access) : null,
      ),
    ]);
    const ownerPerson = project.ownerPersonId
      ? { personId: project.ownerPersonId, name: project.ownerName ?? "—" }
      : { personId: access.personId, name: viewerName };
    // A collective's live titles by master: a fiche waited for names the
    // title of its person and opens on it (audit du 29/11/2026). Read once
    // per render (withProjectTitleNames read them already).
    const liveTitles = project.collective
      ? (await legalProjectTitles(projectId)).filter(
          (title) => title.master && title.status !== "abandoned",
        )
      : [];
    const ctx: DemarcheContext = {
      projectId,
      titleOfMaster: new Map(
        liveTitles.flatMap((title) =>
          title.master
            ? [
                [
                  title.master.id,
                  { id: title.id, label: titleLabelOf(title) },
                ] as const,
              ]
            : [],
        ),
      ),
      viewer: {
        personId: access.personId,
        name: viewerName,
        canValidate: clearances.canValidate,
      },
      owner: ownerPerson,
      validatorName: direction,
      toDecide: new Set(agreements.rows.filter(isToDecide).map((r) => r.key)),
      pendingContracts: new Set(
        tracking.state === "tracking"
          ? tracking.addedKeys.flatMap((key) =>
              key.startsWith("contract:")
                ? [key.slice("contract:".length)]
                : [],
            )
          : [],
      ),
    };
    const board =
      tracking.state === "tracking"
        ? planBoard({
            projectId,
            items: tracking.items,
            forms,
            agreements: agreements.rows,
            splits,
            clearances: clearances.items,
            formalities,
            canValidate: clearances.canValidate,
            // Each title's SACEM as decided (PDS MIC 3, 05).
            sacem: Object.fromEntries(
              confirmation.titles.map((title) => [title.masterId, title.sacem]),
            ),
          })
        : null;
    const built = board
      ? launchedDemarches({ board, forms, ctx })
      : proposedDemarches({
          items:
            plan.state === "proposal"
              ? plan.items
              : await proposeLegalPlan(project, access),
          ctx,
        });
    // A signed contract's invoice: deposited by the person, paid by the
    // direction (J10).
    const demarches = withInvoices(
      built,
      invoiceStates,
      {
        name: viewerName ?? fr.legalDemarches.direction,
        canValidate: clearances.canValidate,
      },
      direction ?? fr.legalDemarches.direction,
    );
    // « Prêt pour la sortie », once the plan is launched (ticket 08).
    const readiness = board
      ? legalReadiness({
          ...(readinessInputs ?? (await loadReadinessInputs(project, access))),
          demarches,
          direction: direction ?? fr.legalDemarches.direction,
          invoices: invoiceStates,
          projectId,
          noAgreement: new Set(
            agreements.rows
              .filter((r) => r.noAgreementReason !== null)
              .map((r) => r.key),
          ),
        })
      : null;
    const steps = legalJourney({
      projectId,
      owner: {
        name: ownerPerson.name ?? "—",
        viewer: ownerPerson.personId === access.personId,
        viaLink: false,
      },
      ownerRole: fr.legalJourney.owner,
      inventory: {
        known: inventory.counts.known,
        toConfirm: inventory.counts.to_confirm,
        missing: inventory.counts.missing,
      },
      questions: {
        total: intake.questions.length,
        answered: intake.questions.filter((q) => q.answered).length,
      },
      confirmation: {
        status: confirmation.status,
        reopened: confirmation.reopened,
      },
      plan: {
        launched: plan.state === "launched",
        items: plan.state === "launched" ? plan.items.length : 0,
        contractsToConfirm: undecidedAgreements(agreements.rows).length > 0,
        // Templates asked of the direction: its decision, in this step.
        templatesToValidate: templateRequests
          .filter((r) => r.status === "draft")
          .map((r) => r.name),
      },
      // A person: their fiche, then their agreement (PDS MIC 3, 09).
      demarches: demarches.flatMap(demarcheSteps),
      ready: readiness
        ? {
            verdict: readiness.verdict,
            blocking: readiness.blocking.length,
            validated: readiness.validated,
            delivered: readiness.deliveredOn !== null,
            viewer: {
              name: viewerName ?? fr.legalDemarches.direction,
              canValidate: clearances.canValidate,
            },
          }
        : null,
      direction,
      viewer: {
        name: viewerName ?? fr.legalDemarches.direction,
        canValidate: clearances.canValidate,
      },
    });
    return {
      access,
      project,
      intake,
      inventory,
      confirmation,
      plan,
      tracking,
      forms,
      agreements,
      splits,
      clearances,
      formalities,
      board,
      demarches,
      readiness,
      steps,
      viewerName,
      direction,
      templateRequests,
    };
  }),
);
