import { StepSection } from "@/components/shell/journey/step-section";
import { DocumentCard } from "@/components/ui/document-card";
import { Rows } from "@/components/ui/rows";
import { StatusBadge } from "@/components/ui/status-badge";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { BRIEF_ANCHORS } from "@/lib/master-workflow/brief-decisions";
import type { BriefStepView } from "@/lib/master-workflow/brief-step";
import type { BriefTitle } from "@/lib/master-workflow/brief-types";
import { masterBriefStateTone } from "@/lib/ui/state-tones";
import { formatShortDay } from "@/lib/utils/day";

import type { BriefFactsProps } from "./brief-facts";
import { BriefSheetDates } from "./brief-sheet-dates";
import { BriefSheetDeliverables } from "./brief-sheet-delivery";
import {
  BriefSheetDirection,
  type DirectionAsk,
} from "./brief-sheet-direction";
import { BriefSheetPeople } from "./brief-sheet-people";
import { BriefSheetRates } from "./brief-sheet-rates";
import { BriefSheetRevisions } from "./brief-sheet-revisions";

const fr = { masterBrief };

const t = fr.masterBrief;

// « À décider » and Travail lead to a section by its id.
const anchored = "scroll-mt-24";

/**
 * The Brief du master as four lists of settings (Sacha, 21/12/2026, proto
 * « Sélecteurs », after « Une feuille » was still hard to read: one had to
 * click a row to learn how to fill it): its head — name, where it stands
 * (« Enregistré le … » or « Pas encore enregistré »), its state — then
 * « Personnes », « Direction artistique », « Livraison » and « Dates », each
 * a framed list of rows (`SettingsRow`: its words on the left, its control on
 * the right, already showing how it is filled). Every control saves its
 * change at once; a missing required one turns red with its reason after
 * « Enregistrer le Brief » was refused (`BriefTriedProvider`).
 */
export function BriefSheet({
  step,
  facts,
  ask,
  titles,
}: {
  step: BriefStepView;
  facts: BriefFactsProps;
  ask: DirectionAsk | null;
  titles: BriefTitle[] | null;
}) {
  const recorded = step.recordedAt !== null;
  const state =
    recorded && !step.dirty
      ? "recorded"
      : step.missing.length > 0
        ? "incomplete"
        : "draft";
  const line = step.recordedAt
    ? step.dirty
      ? t.document.dirty
      : t.document.saved(formatShortDay(step.recordedAt), step.recordedBy)
    : t.document.notSaved;
  return (
    <div className="flex flex-col gap-3.5">
      <DocumentCard
        name={t.document.title}
        line={line}
        action={
          <StatusBadge tone={masterBriefStateTone[state]} size="sm">
            {t.document.states[state]}
          </StatusBadge>
        }
      />
      <StepSection
        id={BRIEF_ANCHORS.people}
        className={anchored}
        title={t.rows.sections.people}
      >
        <Rows>
          <BriefSheetPeople {...facts} />
        </Rows>
      </StepSection>
      <StepSection
        id={BRIEF_ANCHORS.direction}
        className={anchored}
        title={t.rows.sections.direction}
      >
        <Rows>
          <BriefSheetDirection
            facts={facts}
            ask={ask}
            titles={titles && titles.length > 1 ? titles : null}
          />
        </Rows>
      </StepSection>
      <StepSection className={anchored} title={t.rows.sections.delivery}>
        <Rows>
          <BriefSheetDeliverables facts={facts} />
          <BriefSheetRevisions facts={facts} />
          <BriefSheetRates facts={facts} />
        </Rows>
      </StepSection>
      <StepSection
        id={BRIEF_ANCHORS.dates}
        className={anchored}
        title={t.rows.sections.dates}
      >
        <Rows>
          <BriefSheetDates
            projectId={facts.projectId}
            dates={step.dates}
            canEdit={facts.canEdit}
          />
        </Rows>
      </StepSection>
    </div>
  );
}
