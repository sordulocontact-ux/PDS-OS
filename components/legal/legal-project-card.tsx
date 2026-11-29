import { WorkflowStateBadge } from "@/components/projects/tracks/workflow-state-badge";
import { ContentCard } from "@/components/shell/content-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ViewLink } from "@/components/ui/view-link";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { projectShell } from "@/lib/i18n/fr/project-shell";
import { stepFinished, type LegalScope } from "@/lib/legal/title-groups";
import type { WorkflowCard } from "@/lib/overview/cards";

const fr = { legalDemarches, projectShell };

type Part = { label: string; done: number; total: number };

/** « Projet »'s steps by the journey's parts: the Dossier, the démarches
 * (« Suivi », proposed ones too) and the Sortie, each with its steps done. */
function partsOf(scope: LegalScope): Part[] {
  const g = fr.legalDemarches.groups;
  const labels = [g.dossier, g.tracking, g.release];
  const partOf = (group: string | undefined) =>
    group === g.dossier
      ? g.dossier
      : group === g.release
        ? g.release
        : g.tracking;
  return labels.flatMap((label) => {
    const steps = scope.steps.filter((s) => partOf(s.group) === label);
    if (steps.length === 0) return [];
    return [
      { label, done: steps.filter(stepFinished).length, total: steps.length },
    ];
  });
}

/**
 * « Projet » at the head of a collective's Juridique (Sacha, 29/11/2026: it
 * covers the whole project, so it no longer reads as one more title of the
 * table): a card, its name opening its step, the step it is at and its
 * state (as each title's row), and its three parts
 * (Dossier, Suivi, Sortie) with their steps done. Text at the size of the
 * table's, nothing more said.
 */
export function LegalProjectCard({
  scope,
  href,
  card,
}: {
  scope: LegalScope;
  href: string;
  card: WorkflowCard;
}) {
  const steps = fr.projectShell.overview.progress.steps;
  return (
    <ContentCard
      label={scope.label}
      className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] sm:items-center sm:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <ViewLink
          href={href}
          className="w-fit font-semibold underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {scope.label}
        </ViewLink>
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="truncate text-[color:var(--text-secondary)]">
            {card.restricted ? null : card.stepTitle}
          </span>
          <WorkflowStateBadge card={card} />
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-4">
        {partsOf(scope).map((part) => (
          <li key={part.label} className="flex min-w-0 flex-col gap-1.5">
            <span className="flex items-baseline justify-between gap-2 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]">
              <span className="truncate">{part.label}</span>
              <span className="text-[color:var(--text-tertiary)]">
                {part.done}/{part.total}
              </span>
            </span>
            <ProgressBar
              size="sm"
              tone="success"
              value={part.done}
              max={part.total}
              label={`${part.label} : ${steps(part.done, part.total)}`}
            />
          </li>
        ))}
      </ul>
    </ContentCard>
  );
}
