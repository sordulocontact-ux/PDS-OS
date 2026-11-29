import { LegalProjectCard } from "@/components/legal/legal-project-card";
import { ProjectHeader } from "@/components/projects/project-header";
import {
  ModuleScopesList,
  type ModuleScopeRow,
} from "@/components/projects/tracks/module-scopes-list";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { shell } from "@/lib/i18n/fr/shell";
import {
  PROJECT_SCOPE,
  scopeEntry,
  stepFinished,
  type LegalScope,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import type { WorkflowCard } from "@/lib/overview/cards";
import { isLocked } from "@/lib/ui/journey";

const fr = { legalDemarches, shell };

/**
 * The entry of a collective's Juridique (Sacha, 28/11/2026: never a scope
 * chosen by the code): « Projet » (the Dossier, the démarches of the whole
 * project, « Prêt pour la sortie ») as a card of its own at the head
 * (Sacha, 29/11/2026: not one more row of the titles' table), then the
 * table of each title that has steps of its own (« 1 par son », Maël
 * 23/11/2026), each with its guests, the step it opens on, its steps done
 * and its state (« À vous » when one of its steps waits for the viewer). A name opens its scope where
 * LegalStepFrame's switcher does (scopeEntry).
 */
export function LegalScopesPage({
  projectId,
  layout,
}: {
  projectId: string;
  layout: TitleLayout;
}) {
  const project = layout.scopes.find((scope) => scope.key === PROJECT_SCOPE);
  const projectEntry = project ? scopeEntry(project) : null;
  const rows = layout.scopes.flatMap((scope): ModuleScopeRow[] => {
    const entry = scope === project ? null : scopeEntry(scope);
    if (!entry) return [];
    return [
      {
        key: scope.key,
        // « (abandonné) » after an abandoned title; its guests under it.
        label: scope.abandoned
          ? fr.legalDemarches.groups.abandoned(scope.label)
          : scope.label,
        subtitle: scope.guests,
        href: entry.href,
        card: cardOf(scope, entry.href, entry.title),
        // Never « Terminé » in green (audit du 29/11/2026).
        state: scope.abandoned
          ? { tone: "neutral", label: fr.legalDemarches.groups.abandonedState }
          : null,
      },
    ];
  });
  return (
    <div className="flex flex-col gap-6">
      <ProjectHeader
        projectId={projectId}
        title={fr.shell.project.sidebar.legal}
      />
      {project && projectEntry && (
        <LegalProjectCard
          scope={project}
          href={projectEntry.href}
          card={cardOf(project, projectEntry.href, projectEntry.title)}
        />
      )}
      {rows.length > 0 && <ModuleScopesList rows={rows} />}
    </div>
  );
}

/** A scope as the cells of « Titres » read a workflow: its steps done of
 * all, the step it opens on, the viewer's next action (the figures are the
 * code's, never stored). */
function cardOf(
  scope: LegalScope,
  href: string,
  stepTitle: string,
): WorkflowCard {
  const done = scope.steps.filter(stepFinished).length;
  const mine = scope.steps.find((s) => s.actor?.viewer && !stepFinished(s));
  // Everything left is locked (a title waiting for the project's Plan
  // d'action): « En attente », never « En cours » (audit du 29/11/2026).
  const left = scope.steps.filter((s) => !stepFinished(s));
  return {
    workflow: "legal",
    restricted: false,
    status:
      left.length === 0
        ? "done"
        : left.every((s) => isLocked(s.status))
          ? "waiting"
          : "in_progress",
    href,
    index: scope.steps.findIndex((s) => s.href === href) + 1,
    total: scope.steps.length,
    stepTitle,
    done,
    next: mine?.actor
      ? { mine: true, who: mine.actor.name, todo: mine.actor.todo }
      : null,
  };
}
