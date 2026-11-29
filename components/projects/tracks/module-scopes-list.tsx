import { WorkflowStateBadge } from "@/components/projects/tracks/workflow-state-badge";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
} from "@/components/ui/data-table";
import { ProgressBar } from "@/components/ui/progress-bar";
import { projectShell } from "@/lib/i18n/fr/project-shell";
import { titleTracks } from "@/lib/i18n/fr/title-tracks";
import type { WorkflowCard } from "@/lib/overview/cards";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { projectShell, titleTracks };

/** One row: a title of the collective (the Juridique's « Projet » is its
 * own card above, LegalProjectCard). */
export type ModuleScopeRow = {
  key: string;
  label: string;
  // Its guests, under its name.
  subtitle?: string | null;
  // Its step in the workflow; null: not for this viewer to open.
  href: string | null;
  card: WorkflowCard;
  // A state the common ones do not say (an abandoned title): its badge,
  // no step.
  state?: { tone: Tone; label: string } | null;
};

const caption =
  "text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-tertiary)]";

// The name takes the room left, the rest at the width of what it says, as
// « Sorties » (Sacha, 29/11/2026: the half-and-half table read badly
// beside the project's other tables).
const COLUMN = { step: "w-56", progress: "w-40", state: "w-32" } as const;

/**
 * The entry of a collective's Master or Juridique (Sacha, 28/11/2026:
 * « Master » opens the list of its titles, never a title chosen by the
 * code): one row per title, its guests under its name, the step it is at,
 * its steps done and its state (« À vous » when the next action is the
 * viewer's). The name opens the title's step in this workflow, the one that
 * waits for the viewer, else the one in progress. The Distribution's list
 * is « Sorties ».
 */
export function ModuleScopesList({
  rows,
  scopeLabel = fr.titleTracks.list.columns.title,
}: {
  rows: ModuleScopeRow[];
  scopeLabel?: string;
}) {
  const t = fr.titleTracks.list.columns;
  return (
    <DataTable>
      <DataTableHeader>
        <DataTableHead fill>{scopeLabel}</DataTableHead>
        <DataTableHead hideBelow="sm" className={COLUMN.step}>
          {t.step}
        </DataTableHead>
        <DataTableHead hideBelow="lg" className={COLUMN.progress}>
          {t.progress}
        </DataTableHead>
        <DataTableHead className={COLUMN.state}>{t.state}</DataTableHead>
      </DataTableHeader>
      <DataTableBody>
        {rows.map((row) => (
          <DataTableRow key={row.key}>
            <DataTableCell fill>
              <DataTableMedia
                title={
                  row.href ? (
                    <DataTableLink href={row.href}>{row.label}</DataTableLink>
                  ) : (
                    row.label
                  )
                }
                subtitle={row.subtitle ?? undefined}
              />
            </DataTableCell>
            <DataTableCell hideBelow="sm" className={COLUMN.step}>
              {row.state ? null : <StepCell card={row.card} />}
            </DataTableCell>
            <DataTableCell hideBelow="lg" className={COLUMN.progress}>
              <ProgressCell card={row.card} />
            </DataTableCell>
            <DataTableCell className={COLUMN.state}>
              <WorkflowStateBadge card={row.card} state={row.state} />
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  );
}

function StepCell({ card }: { card: WorkflowCard }) {
  if (card.restricted) return null;
  const step =
    card.status === "done"
      ? fr.projectShell.overview.progress.done
      : card.stepTitle;
  return (
    <span
      title={step}
      className="block truncate text-[color:var(--text-secondary)]"
    >
      {step}
    </span>
  );
}

// Its steps done, as the parts of the « Projet » card (a bar and n/N).
function ProgressCell({ card }: { card: WorkflowCard }) {
  if (card.restricted) return null;
  const done = card.status === "not_started" ? 0 : card.done;
  return (
    <span className="flex items-center gap-3">
      <ProgressBar
        size="sm"
        tone="success"
        value={done}
        max={card.total}
        label={fr.projectShell.overview.progress.steps(done, card.total)}
      />
      <span className={caption}>
        {done}/{card.total}
      </span>
    </span>
  );
}
