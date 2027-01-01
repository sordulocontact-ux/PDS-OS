"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { ApplyAnswerButton } from "@/components/master-workflow/apply-answer-button";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";

import { BRIEF_FIELDS } from "./brief-fields";
import type { BriefFactsProps } from "./brief-facts";
import { BriefSheetNotes } from "./brief-sheet-notes";
import { BriefSheetTitles } from "./brief-sheet-titles";
import { useBriefTried } from "./brief-tried";
import type { BriefTitle } from "@/lib/master-workflow/brief-types";

const fr = { masterBrief };

const t = fr.masterBrief;

export type DirectionAsk = {
  questionId: string;
  // Who gives it (the creative direction asked).
  person: string;
  answered: { text: string; at: string } | null;
  applied: boolean;
};

/**
 * « Direction artistique » of the Brief (audit du 04/12/2026, M-G1, M-G2,
 * M-G5; selectors in sight since 21/12/2026): the text zone itself, always
 * there, then — for a collective of several titles — « Une direction par
 * titre ? », then the notes for the engineers. Asked to the creative
 * direction, the row says once « Nadia Benali la donne » and the owner may
 * write it in her place; an answer of hers not yet in the Brief shows with
 * « Ajouter au Brief ». Red after a refused save when the direction, the
 * references and the constraints are all empty.
 */
export function BriefSheetDirection({
  facts,
  ask,
  titles,
}: {
  facts: BriefFactsProps;
  ask: DirectionAsk | null;
  // A collective's titles (more than one): each may have its own direction.
  titles: BriefTitle[] | null;
}) {
  const { brief, canEdit, projectId } = facts;
  const [tried] = useBriefTried();
  const empty = !brief.direction && !brief.references && !brief.constraints;
  const waiting = empty && ask && !ask.answered ? ask : null;
  const toApply = empty && ask?.answered && !ask.applied ? ask : null;
  const byCreative =
    ask?.answered && ask.applied
      ? t.cards.writtenBy(ask.person, ask.answered.at)
      : null;
  const error =
    tried && empty && !toApply
      ? waiting
        ? t.cards.notGiven(waiting.person)
        : t.required.direction
      : null;
  const errorId = `${BRIEF_FIELDS.direction}-error`;
  const note = "text-caption text-muted-foreground";
  return (
    <>
      <SettingsRow
        label={t.sections.direction}
        htmlFor={BRIEF_FIELDS.direction}
        description={t.rows.directionHelp}
        required={canEdit}
        error={error}
        errorId={errorId}
        stack
      >
        <div className="flex flex-col gap-2">
          {waiting && (
            <p className="text-body-sm font-semibold text-[color:var(--selection)]">
              {t.cards.givesIt(waiting.person)}
            </p>
          )}
          {toApply ? (
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm whitespace-pre-line">
                {toApply.answered?.text}
              </p>
              <span className={note}>{t.cards.answerOf(toApply.person)}</span>
              {canEdit && (
                <ApplyAnswerButton
                  projectId={projectId}
                  questionId={toApply.questionId}
                />
              )}
            </div>
          ) : (
            <SavedTextArea
              id={BRIEF_FIELDS.direction}
              doneMessage={t.changed}
              label={t.sections.direction}
              value={brief.direction ?? ""}
              placeholder={t.rows.directionPlaceholder}
              invalid={Boolean(error)}
              describedBy={error ? errorId : undefined}
              readOnly={!canEdit}
              onSave={(text) =>
                saveBriefFact(projectId, { direction: text || null })
              }
            />
          )}
          {byCreative && <span className={note}>{byCreative}</span>}
        </div>
      </SettingsRow>
      {titles && <BriefSheetTitles facts={facts} titles={titles} />}
      <BriefSheetNotes facts={facts} />
    </>
  );
}
