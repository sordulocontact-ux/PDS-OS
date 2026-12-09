// Where an address of the Juridique lands (proto « Projet complet »): the
// section's entry opens the step that awaits the viewer; the former Suivi
// (`?ligne=`) and branch pages (/forms, /contracts, /splits, /clearances,
// /formalities), still named by notifications, tasks and other modules,
// open the démarche they were about. Pure, client-safe.

import { routes } from "@/lib/auth/redirects";
import type { Demarche } from "@/lib/legal/demarches/build";
import type { LegalBranchPage } from "@/lib/ui/legal-steps";
import { legalStepHref, type LegalDemarcheKind } from "@/lib/ui/legal-steps";
import type { JourneyStep } from "@/lib/ui/journey";

/** /legal: the step that awaits the viewer, else the current one, else the
 * last one (all done: « Prêt pour la sortie »); `?question=` of the former
 * Cadrage juridique and `?state=` of the former État des lieux open the
 * Dossier's questions (since 04/12/2026, where what PDS OS knows is
 * pre-filled). */
export function entryHref(
  projectId: string,
  steps: JourneyStep[],
  query: Record<string, string | string[] | undefined>,
): string {
  if (typeof query.question === "string" || typeof query.state === "string")
    return legalStepHref(projectId, "framing");
  const target =
    steps.find((s) => s.actor?.viewer) ??
    steps.find((s) => s.status === "current" && s.actor) ??
    steps.find((s) => s.status === "current");
  return (
    target?.href ?? steps.at(-1)?.href ?? legalStepHref(projectId, "framing")
  );
}

const KINDS_OF: Record<LegalBranchPage | "tracking", LegalDemarcheKind[]> = {
  forms: ["person"],
  contracts: ["person"],
  splits: ["split"],
  formalities: ["sacem"],
  clearances: ["clearance"],
  tracking: ["person", "clearance", "split", "sacem"],
};

// A line of the former Suivi (« person:<key> », « title:<id> »…) → its
// démarche.
function lineKey(
  line: string,
): { kind: LegalDemarcheKind; ref: string } | null {
  const colon = line.indexOf(":");
  if (colon < 0) return null;
  const prefix = line.slice(0, colon);
  const ref = line.slice(colon + 1);
  if (["person", "fiche", "contract"].includes(prefix))
    return { kind: "person", ref };
  if (prefix === "clearance") return { kind: "clearance", ref };
  if (prefix === "title" || prefix === "splits") return { kind: "split", ref };
  if (prefix === "formality") return { kind: "sacem", ref };
  return null;
}

/** The démarche a former page or line opens: the one it names, else the
 * first of its kind that awaits the viewer, else the first open one, else
 * the first; none at all → the Plan d'action. */
export function demarcheTarget(
  projectId: string,
  demarches: Demarche[],
  page: LegalBranchPage | "tracking",
  named: string | null,
): string {
  const kinds = KINDS_OF[page];
  if (named) {
    const key =
      page === "clearances"
        ? { kind: "clearance" as const, ref: named }
        : lineKey(named);
    const hit =
      key && demarches.find((d) => d.kind === key.kind && d.ref === key.ref);
    if (hit) return hit.step.href;
  }
  const theirs = demarches.filter((d) => kinds.includes(d.kind));
  const target =
    theirs.find((d) => d.step.actor?.viewer) ??
    theirs.find(
      (d) => d.step.status === "current" || d.step.status === "waiting",
    ) ??
    theirs[0];
  return target?.step.href ?? routes.projectLegal(projectId);
}
