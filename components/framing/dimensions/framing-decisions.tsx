import { StepDecisions } from "@/components/shell/journey/step-decisions";
import { routes } from "@/lib/auth/redirects";
import type { FramingConflict } from "@/lib/framing/conflicts";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingJourney };

// The key of a legal party's decision (« Contrat à choisir : Léo »).
const PARTY = "party:";

/**
 * « À décider » at the head of « Les 6 dimensions » (PDS MIC 3, 04, a rule
 * for every module): what the Cadrage's answers and the project's records
 * say against each other, found by code, that a person resolves before the
 * Brief (PROJ-BUG-04). Each line opens its question in place, under its
 * line, PO's box keeping its own; a party's contract opens that party's
 * card (`party:<key>`). The questions left are PO's box itself.
 */
export function FramingDecisions({
  projectId,
  conflicts,
  box,
}: {
  projectId: string;
  conflicts: FramingConflict[];
  // The question in PO's box, kept while a line is opened.
  box: string | null;
}) {
  const t = fr.framingJourney.dimensions.decisions;
  return (
    <StepDecisions
      title={t.title}
      act={t.act}
      items={conflicts.map((c) => ({
        key: c.key,
        label: c.text,
        href: routes.projectFramingLine(
          projectId,
          c.question,
          box === c.question ? null : box,
          null,
          c.key.startsWith(PARTY) ? c.key.slice(PARTY.length) : null,
        ),
      }))}
    />
  );
}
