import { notFound, redirect } from "next/navigation";

import { WorkflowLocked } from "@/components/plan/workflow-locked";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { isWorkflowLaunched, workflowGate } from "@/lib/plan/queries";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { allInOrder } from "@/lib/utils/parallel";

import { LegalScopesPage } from "@/components/legal/legal-scopes-page";
import { AttachTitleStep } from "@/components/legal/steps/attach-title-step";
import { ConfirmationStep } from "@/components/legal/steps/confirmation-step";
import { DemarcheStep } from "@/components/legal/steps/demarche-step";
import { FramingStep } from "@/components/legal/steps/framing-step";
import { PointStep } from "@/components/legal/steps/point-step";
import { ReadyStep } from "@/components/legal/steps/ready-step";
import { TitleCreditsStep } from "@/components/legal/steps/title-credits-step";
import { TitlePlanStep } from "@/components/legal/steps/title-plan-step";
import { demarcheTarget, entryHref } from "@/lib/legal/demarches/where";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { scopeEntryHref } from "@/lib/legal/points";
import { PROJECT_SCOPE, type TitleLayout } from "@/lib/legal/title-groups";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import { routes } from "@/lib/auth/redirects";
import { carriedTitle } from "@/lib/projects/title-carry";
import {
  LEGAL_ACCORDS_SEGMENT,
  legalDemarcheHref,
  legalParticipationsHref,
  legalPointHref,
  legalRouteOf,
  legalStepHref,
} from "@/lib/ui/legal-steps";

// The Juridique as a journey (docs/VISION-UX.md § 4, proto « Projet
// complet »): /legal redirects to the step that awaits the viewer (a
// collective: the list of its scopes, « Projet » and each title, or the
// scope of the title named in the address — Sacha, 28/11/2026); the
// Dossier's steps (/legal/framing, /confirmation: one model for every
// project since 04/12/2026; the former /inventory and /plan redirect), one
// step per démarche (/legal/person/<ref>, /clearance/<id>, /split/<title>,
// /sacem/<title>), a collective's title to attach to the Catalogue
// (/legal/attach/<title>), its contracts (/legal/title-contracts/<title>)
// and « Prêt pour la sortie » (/legal/ready) share
// the guided frame. The former Suivi and branch pages (/legal/tracking, /forms,
// /contracts, /splits, /clearances, /formalities) redirect to the démarche
// they were about: notifications and tasks keep working. Reserved to
// manage_legal: anyone else gets the same 404 as a missing page.
/** The Juridique waits for the Plan du Projet (docs/ARCHITECTURE.md § 6
 * ter): launched from the plan, or already begun before it existed. Without
 * manage_legal the page itself answers 404. */
async function legalLock(projectId: string) {
  // Launched (the common case): no round of its own before the pages.
  const [access, project, launched] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
    isWorkflowLaunched(projectId, "legal"),
  ]);
  if (!can(access, "manage_legal") || launched) return null;
  const gate = await workflowGate(project, "legal");
  return gate ? <WorkflowLocked projectId={projectId} gate={gate} /> : null;
}

/** A collective's entry (Sacha, 28/11/2026): the scope of the title named
 * in the address (from another workflow of the same title,
 * lib/projects/title-carry-rules.ts), else the list of its scopes when it
 * has more than « Projet »; null: the journey's own entry (a simple project,
 * a question or a state named, « Projet » alone). */
async function collectiveEntry(
  projectId: string,
  query: Record<string, string | string[] | undefined>,
) {
  if (typeof query.question === "string" || typeof query.state === "string")
    return null;
  const layout = await legalTitleLayout(projectId);
  if (!layout) return null;
  const named = await carriedTitle(projectId, query);
  const scope = named
    ? layout.scopes.find((s) => s.titleId === named.id)
    : undefined;
  // On the point that waits for the viewer; a son before the Confirmation
  // opens the Dossier (proto « juridique-par-son »).
  const entry = scope ? scopeEntryHref(layout, scope) : null;
  if (entry) redirect(entry);
  const open = layout.scopes.filter((s) => scopeEntryHref(layout, s) !== null);
  return open.length > 1 ? (
    <LegalScopesPage
      projectId={projectId}
      layout={layout}
      // After the Confirmation (confirmCollectiveDossier).
      confirmed={query.dossier === "confirme"}
    />
  ) : null;
}

const projectScope = (layout: TitleLayout) =>
  layout.scopes.find((s) => s.key === PROJECT_SCOPE) ?? layout.scopes[0];

/** No project has an État des lieux nor a Plan d'action of its own any
 * more (proto « juridique-par-son », 03/12/2026; a project of its own too
 * since 04/12/2026), nor a collective « Contrats du titre »: their former
 * addresses (notifications, tasks, bookmarks) open the Dossier's step in
 * progress — the questions, where what PDS OS knows is pre-filled, for the
 * État des lieux —, a person's decision (`?ouvrir=`) or a title's SACEM
 * (`?sacem=`) their démarche, a template asked of the direction the
 * Confirmation where it decides, else the Juridique's entry. */
async function formerRedirect(
  projectId: string,
  page: "inventory" | "plan" | "titleContracts",
  query: Record<string, string | string[] | undefined>,
): Promise<string> {
  if (page === "plan") {
    const person = typeof query.ouvrir === "string" ? query.ouvrir : null;
    if (person) return legalDemarcheHref(projectId, "person", person);
    const sacem = typeof query.sacem === "string" ? query.sacem : null;
    if (sacem) return legalDemarcheHref(projectId, "sacem", sacem);
    const { project, clearances, templateRequests } =
      await legalJourneyContext(projectId);
    const decide =
      !project.collective &&
      clearances.canValidate &&
      templateRequests.some((r) => r.status === "draft");
    return decide
      ? legalStepHref(projectId, "confirmation")
      : routes.projectLegal(projectId);
  }
  const layout = await legalTitleLayout(projectId);
  if (!layout) return legalStepHref(projectId, "framing");
  return (
    scopeEntryHref(layout, projectScope(layout)) ??
    routes.projectLegal(projectId)
  );
}

export default async function ProjectLegalPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/legal/[[...step]]">) {
  const [{ projectId, step }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  const one = (key: string) =>
    typeof query[key] === "string" ? (query[key] as string) : null;
  // A collective's participations, their contracts and deals: not behind
  // the Juridique's launch (lots 11 and 12).
  if (legalRouteOf(step)?.type !== "participations") {
    const locked = await legalLock(projectId);
    if (locked) return locked;
  }
  if (!step || step.length === 0) {
    const { steps } = await legalJourneyContext(projectId);
    const scopes = await collectiveEntry(projectId, query);
    if (scopes) return scopes;
    redirect(entryHref(projectId, steps, query));
  }
  const route = legalRouteOf(step);
  if (!route) notFound();
  // « Accord » and « Fiches » are one point, « Accords », since 05/12/2026
  // (audit du Juridique du 04/12/2026): their former addresses, and a
  // person's, open it, the query kept (`?titre=`, `?partie=`, `?ouvrir=`).
  if (route.type === "formerPoint" || route.type === "formerPerson") {
    const kept = new URLSearchParams(
      Object.entries(query).flatMap(([k, v]) =>
        typeof v === "string" ? [[k, v]] : [],
      ),
    ).toString();
    const base =
      route.type === "formerPoint"
        ? legalPointHref(projectId, "accords")
        : `${routes.projectLegal(projectId)}/${LEGAL_ACCORDS_SEGMENT}/${route.slug}`;
    redirect(kept ? `${base}?${kept}` : base);
  }

  if (route.type === "demarche")
    return (
      <DemarcheStep
        projectId={projectId}
        kind={route.kind}
        slug={route.slug}
        // « Voir sa fiche » from a contract's value (JUR-10).
        part={one("partie")}
        // A collective: the title whose journey shows it.
        titre={one("titre")}
      />
    );
  if (route.type === "ready") return <ReadyStep projectId={projectId} />;
  // A collective's « Accord » or « Fiches » at rest (proto
  // « juridique-par-son »).
  if (route.type === "point")
    return (
      <PointStep
        projectId={projectId}
        point={route.point}
        titre={one("titre")}
      />
    );
  // A panel over « Titres » since 27/11/2026: former links land there.
  if (route.type === "participations")
    redirect(legalParticipationsHref(projectId));
  // A collective's title not in the Catalogue yet (Ibé, 18/11/2026).
  if (route.type === "attach")
    return <AttachTitleStep projectId={projectId} titleId={route.titleId} />;
  // « Contrats du titre » is decided at the Confirmation since 03/12/2026.
  if (route.type === "titleContracts")
    redirect(await formerRedirect(projectId, "titleContracts", query));
  // Its authors to credit in the Catalogue (audit du 28/11/2026).
  if (route.type === "titleCredits")
    return <TitleCreditsStep projectId={projectId} titleId={route.titleId} />;
  // Its actions to add to a plan launched before it (audit du 29/11/2026).
  if (route.type === "titlePlan")
    return <TitlePlanStep projectId={projectId} titleId={route.titleId} />;
  if (route.type === "step") {
    const key = route.key;
    if (key === "inventory" || key === "plan")
      redirect(await formerRedirect(projectId, key, query));
    // `?question=` of the former Cadrage juridique: the questions, whole.
    if (key === "framing") return <FramingStep projectId={projectId} />;
    if (key === "confirmation")
      return <ConfirmationStep projectId={projectId} />;
    // The former Suivi: the démarche its line named, else the first one
    // that waits.
    const ctx = await legalJourneyContext(projectId);
    redirect(
      demarcheTarget(projectId, ctx.demarches, "tracking", one("ligne")),
    );
  }

  const ctx = await legalJourneyContext(projectId);
  redirect(demarcheTarget(projectId, ctx.demarches, route.key, one("emprunt")));
}
