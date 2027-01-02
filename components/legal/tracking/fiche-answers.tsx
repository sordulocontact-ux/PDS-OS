import { IconChevronDown } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { StepSection } from "@/components/shell/journey/step-section";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { legal } from "@/lib/i18n/fr/legal";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import type { FormRow } from "@/lib/legal/forms/queries";

const fr = { legal, legalForms };

const factsOf = (values: Record<string, string>) =>
  Object.entries(values)
    // « Pas d'éditeur » says it alone: no empty publisher, no unticked box.
    .filter(
      ([id, value]) =>
        value.trim() !== "" && !(id === "no_publisher" && value !== "yes"),
    )
    .map(([id, value]) => ({
      id,
      label: fr.legalForms.fields[id] ?? id,
      value: fr.legalForms.options[id]?.[value] ?? value,
    }));

/** What a person filled in their fiche, as fact rows with their source
 * (proto juridique-v3 `review`): who they are, then their contribution. */
export function FicheAnswers({
  row,
  aside,
  omit = [],
  check = false,
}: {
  row: FormRow;
  // Beside the title: where the fiche stands (« Reçue, à vérifier »).
  aside?: ReactNode;
  // Fields said elsewhere (a correction to check).
  omit?: string[];
  // Received, to check (audit du Juridique du 04/12/2026, lot 3): only
  // what is new or changed in cards, each correction with what it replaces;
  // what PDS OS already knew folded (« Déjà connu · n »), still readable.
  check?: boolean;
}) {
  const p = fr.legal.panels.fiche;
  const submission = row.submission;
  if (!submission) return null;
  const facts = [
    ...factsOf(submission.person),
    ...factsOf(submission.contribution),
  ].filter((fact) => !omit.includes(fact.id));
  const known = check ? (submission.known ?? {}) : {};
  const corrected = check ? submission.corrections : {};
  // A publisher removed by the box: its « before » goes under « Pas d'éditeur ».
  const beforeOf = (id: string) =>
    (id === "no_publisher" ? corrected.publisher : corrected[id])?.before;
  const same = facts.filter(
    (f) =>
      !beforeOf(f.id) &&
      known[f.id] !== undefined &&
      known[f.id].trim() ===
        (submission.person[f.id] ?? submission.contribution[f.id] ?? "").trim(),
  );
  const fresh = facts.filter((f) => !same.includes(f));
  if (facts.length === 0) return null;
  return (
    <StepSection
      title={check ? p.check(row.name) : p.answers(row.name)}
      aside={aside}
    >
      {/* In cards, never a grid « libellé | valeur » (audit du Juridique du
          04/12/2026, G1; Ibé 22/11: tables read as « algorithmiques »). Who
          filled it is the section's title: no source under each value. */}
      {fresh.length > 0 && (
        <FactCards>
          {fresh.map((fact) => (
            <FactCard
              key={fact.id}
              label={fact.label}
              value={fact.value}
              note={
                beforeOf(fact.id) && beforeOf(fact.id) !== "no" ? (
                  <span className="text-caption text-[color:var(--text-secondary)]">
                    {p.before(beforeOf(fact.id)!)}
                  </span>
                ) : undefined
              }
            />
          ))}
        </FactCards>
      )}
      {same.length > 0 && (
        <details className="group/known flex flex-col gap-3">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 self-start rounded-md py-1 text-body-sm text-[color:var(--text-secondary)] outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
            {p.known(same.length)}
            <IconChevronDown
              aria-hidden
              className="size-3 transition-transform group-open/known:rotate-180"
            />
          </summary>
          <div className="pt-3">
            <FactCards>
              {same.map((fact) => (
                <FactCard key={fact.id} label={fact.label} value={fact.value} />
              ))}
            </FactCards>
          </div>
        </details>
      )}
    </StepSection>
  );
}
