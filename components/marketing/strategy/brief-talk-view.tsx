"use client";

import { Button } from "@/components/ui/button";
import { BriefTalk } from "@/components/ui/talk/brief-talk";
import { TalkEnd } from "@/components/ui/talk/talk-end";
import type { TalkHandlers } from "@/components/ui/talk/use-talk";
import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { saveBriefText } from "@/lib/marketing/strategy/actions";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { decidedFacts } from "@/lib/marketing/strategy/brief-talk";
import {
  confirmBriefTexts,
  passBriefText,
} from "@/lib/marketing/strategy/talk-actions";

import { MarketingSheet } from "./marketing-sheet";

const fr = { talkWords };
const w = fr.talkWords;

/** The panel's place: « Envoyer » focuses it when a field is missing. */
export const BRIEF_TALK_DOCK = "brief-missing-talk";

/**
 * The top of the Brief de sortie, in conversation with PO (proto
 * brief-questions, version 13; Ibé 09/12, D10: « garder les questions »):
 * what the Cadrage decided, what PO understood of the positioning and the
 * public, its questions for what is missing, then the Brief read back.
 * Nothing else on the page while PO asks (Sacha, 14/12/2026: « je ne veux
 * pas voir le rétroplanning » pendant les questions): once they are
 * answered, the Brief read back with « Modifier », then the planning — the
 * next step, its instruction as title — and the page's one « Envoyer à … »
 * (BriefSend, `after`), which sends the Brief with its actions.
 */
export function MarketingBriefTalk({
  projectId,
  brief,
  questions,
  intro,
  lead,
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
  // The planning and its send, shown once the questions are answered.
  after: React.ReactNode;
  cover: React.ReactNode;
  name: string;
}) {
  const handlers: TalkHandlers = {
    onAnswer: (q, a) =>
      saveBriefText(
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
      questions={questions}
      handlers={handlers}
      intro={intro}
      lead={lead}
      preface={{ title: w.marketing.decided, items: decidedFacts(brief) }}
      tall={false}
      frameOnOpen={Boolean(lead)}
      dockId={BRIEF_TALK_DOCK}
      after={after}
      document={(open) => (
        <MarketingSheet
          brief={brief}
          cover={cover}
          name={name}
          onOpen={open}
          framed
        />
      )}
      end={(modify) => (
        <TalkEnd>
          <Button variant="outline" onClick={modify}>
            {w.end.modify}
          </Button>
        </TalkEnd>
      )}
    />
  );
}
