import type { ReactNode } from "react";

import { Empty } from "@/components/projects/titles/board-cells";
import {
  masterHrefOf,
  type BoardLinks,
  type BoardRow,
} from "@/components/projects/titles/board-rows";
import {
  AccordStage,
  ContactStatePill,
  ContractFacts,
  LinkedPill,
  caption,
} from "@/components/projects/titles/recap-facts";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { isActiveParticipation } from "@/lib/projects/participation-rules";
import {
  contractDue,
  negotiationDue,
  soundStep,
  type StepDue,
  type TitleSteps,
} from "@/lib/projects/title-lines-steps-rules";
import { cn } from "@/lib/utils";
import { formatShortDay } from "@/lib/utils/day";

// The five steps of a title in « Titres » (title-lines-steps-rules.ts):
// Négociation, Contrat, Son, Déclaration (Distribution is DistributionCell).
// Each a dot and its word, to its page; a step past its date limit says
// that date under it, small, in the overdue ink (the deadlines themselves
// are said once, above the table, DealScheduleLine). No hook: rendered on
// the server too (the overview's compact recap).

const fr = { projectTitles };

const abandoned = (row: BoardRow) => row.title.status === "abandoned";

/** A step's state; late, its date limit under it (« 29/11 », red). */
function WithDue({
  due,
  children,
}: {
  due: StepDue | null;
  children: ReactNode;
}) {
  if (!due?.late) return children;
  const t = fr.projectTitles.board.steps;
  return (
    <span className="flex min-w-0 flex-col items-start gap-0.5">
      {children}
      <span
        className={cn(
          caption,
          "text-[color:var(--tone-danger-fg)] tabular-nums",
        )}
      >
        <span className="sr-only">{t.due} </span>
        {formatShortDay(due.day, { bare: true })}
        <span className="sr-only">, {t.late}</span>
      </span>
    </span>
  );
}

/** Négociation: the artist's deal, its stage, to the deal; late, the date
 * limit passed before the accord (the deal's, else the project's S-3). */
export function NegotiationCell({
  row,
  steps,
  today,
}: {
  row: BoardRow;
  steps: TitleSteps;
  today: string;
}) {
  const p = row.participation;
  const accord = p?.recap.accord;
  if (!p || abandoned(row)) return <Empty />;
  // One state (PDS MIC, 02/01/2027): the deal's; without a deal, or the
  // artist out of play, where the artist stands.
  if (!accord?.stage || !isActiveParticipation(p.status))
    return <ContactStatePill status={p.status} />;
  return (
    <WithDue due={negotiationDue(accord, steps.schedule, today)}>
      <AccordStage accord={accord} artist={p.artist.name} />
    </WithDue>
  );
}

/** Contrat: the person's contract, to their démarche; late, the date limit
 * (S-1) passed while it is still to come. */
export function ContractStepCell({
  row,
  steps,
  today,
}: {
  row: BoardRow;
  steps: TitleSteps;
  today: string;
}) {
  const contract = row.participation?.recap.contract;
  if (!contract || abandoned(row)) return <Empty />;
  return (
    <WithDue due={contractDue(contract.state, steps.schedule, today)}>
      <ContractFacts contract={contract} />
    </WithDue>
  );
}

/** Son: the session to come, « Son attendu », « Sans fichier », then the
 * Master's words, to the title's Master. */
export function SoundPill({
  row,
  links,
  steps,
}: {
  row: BoardRow;
  links: BoardLinks;
  steps: TitleSteps;
}) {
  if (abandoned(row)) return <Empty />;
  const step = soundStep(row.title.masterState, steps.sessions[row.title.id]);
  return (
    <LinkedPill
      href={masterHrefOf(row.title, links)}
      tone={step.tone}
      label={step.label}
    />
  );
}

/** Déclaration: the Juridique's Répartition then SACEM of the title, to
 * its point. */
export function DeclarationCell({
  row,
  steps,
}: {
  row: BoardRow;
  steps: TitleSteps;
}) {
  const step = steps.declaration?.[row.title.id];
  if (!step || abandoned(row)) return <Empty />;
  return <LinkedPill href={step.href} tone={step.tone} label={step.label} />;
}
