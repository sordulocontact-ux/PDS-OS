"use client";

import { useState } from "react";

import { BriefTalk } from "@/components/ui/talk/brief-talk";
import type { TalkOpening } from "@/components/ui/talk/brief-talk-props";
import type { TalkHandlers } from "@/components/ui/talk/use-talk";
import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { saveBriefText } from "@/lib/marketing/strategy/actions";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import {
  decidedFacts,
  PLANNING_KEY,
  planningProblem,
  planningQuestion,
} from "@/lib/marketing/strategy/brief-talk";
import {
  confirmBriefTexts,
  passBriefText,
} from "@/lib/marketing/strategy/talk-actions";
import type { WriteResult } from "@/lib/utils/write-result";

import { MarketingSheet } from "./marketing-sheet";

const fr = { talkWords };
const w = fr.talkWords;

/** The panel's place: « Envoyer » focuses it when a field is missing. */
export const BRIEF_TALK_DOCK = "brief-missing-talk";

/**
 * The Stratégie in conversation with PO (proto brief-questions, version
 * 13; Ibé 09/12, D10: « garder les questions »): « Démarrer » first, an
 * exchange prepared then held or a direct start (`opening`, Sacha
 * 17/12/2026: the frieze is gone), what the Cadrage decided (one screen,
 * « Oui, c'est ça »), what PO understood of the positioning and the
 * public, its questions for what is missing, the rétroplanning as the last
 * question (the Planche, at the column's width: Sacha 16 and 17/12/2026,
 * « sinon on l'oublie », which replaces « je ne veux pas voir le
 * rétroplanning » pendant les questions of 14/12), then
 * the Brief read back with « Modifier » and the page's one « Envoyer à … »
 * (BriefSend, `after`), which sends the Brief with its actions.
 */
export function MarketingBriefTalk({
  projectId,
  brief,
  questions,
  intro,
  lead,
  planche,
  opening,
  after,
  cover,
  name,
}: {
  projectId: string;
  brief: BriefData;
  questions: TalkQuestion[];
  intro: TalkOrigin;
  // A change asked by the direction, said first.
  lead: string | null;
  // The rétroplanning's screen (the Planche): the last question.
  planche: React.ReactNode;
  // « Démarrer », the first step.
  opening?: TalkOpening | null;
  // The send, shown once the questions are answered.
  after: React.ReactNode;
  cover: React.ReactNode;
  name: string;
}) {
  // The rétroplanning is answered once the person has continued from it:
  // the visit's state, nothing is recorded (the Planche writes by its own
  // gestures). Arriving with everything answered and every action placed,
  // it counts as answered.
  const [planningDone, setPlanningDone] = useState(
    () =>
      questions.every((q) => (q.value !== null && !q.proposed) || q.passed) &&
      planningProblem(brief) === null &&
      brief.rows.every((r) => r.offsetDays !== null || r.date),
  );
  const asked = [...questions, planningQuestion(brief, planningDone)];
  const handlers: TalkHandlers = {
    onAnswer: (q, a) =>
      q.key === PLANNING_KEY
        ? Promise.resolve<WriteResult>({ ok: true })
        : saveBriefText(
            projectId,
            q.key as "positioning" | "audiences",
            a.kind === "text" ? a.text : "",
          ),
    onPass: (q) => passBriefText(projectId, q.key),
    onConfirm: () =>
      confirmBriefTexts(
        projectId,
        questions.filter((q) => q.proposed).map((q) => q.key),
      ),
  };
  return (
    <BriefTalk
      questions={asked}
      handlers={handlers}
      intro={intro}
      lead={lead}
      preface={{ title: w.marketing.decided, items: decidedFacts(brief) }}
      opening={opening}
      screens={{
        [PLANNING_KEY]: {
          body: planche,
          check: () => planningProblem(brief),
          onContinue: () => setPlanningDone(true),
        },
      }}
      tall={false}
      frameOnOpen={Boolean(lead)}
      dockId={BRIEF_TALK_DOCK}
      after={after}
      document={(open, modify) => (
        <MarketingSheet
          brief={brief}
          cover={cover}
          name={name}
          onOpen={open}
          onEdit={modify}
          framed
        />
      )}
      // « Modifier » is on the Brief's card; the send follows (`after`).
      end={() => null}
    />
  );
}
