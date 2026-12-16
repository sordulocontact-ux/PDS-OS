"use client";

import { BriefTalk } from "@/components/ui/talk/brief-talk";
import type { TalkHandlers } from "@/components/ui/talk/use-talk";
import {
  confirmBriefUnderstood,
  saveBriefConstraints,
  saveBriefNeeds,
} from "@/lib/framing/actions/brief-form";
import {
  addDeadline,
  answerDate,
  answerMoney,
  answerNone,
  answerText,
  dismissQuestion,
} from "@/lib/framing/actions/questions";
import { answerMeasures } from "@/lib/framing/actions/answers";
import { assignRole } from "@/lib/framing/actions/team-roles";
import type { TalkAnswer } from "@/lib/brief-talk/panel";
import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";
import type { BriefModel } from "@/lib/framing/brief-form";
import { PASS_KEY, type FramingTalkKey } from "@/lib/framing/brief-talk";
import type { ActionResult } from "@/lib/framing/result";
import { framing } from "@/lib/i18n/fr/framing";
import type { WriteResult } from "@/lib/utils/write-result";

import { BriefTalkSend } from "./brief-talk-send";
import { FramingSheet } from "./framing-sheet";

const fr = { framing };

const written = async (task: Promise<ActionResult>): Promise<WriteResult> => {
  const result = await task;
  return result.ok
    ? { ok: true }
    : {
        ok: false,
        error:
          fr.framing.errors[result.error] ?? fr.framing.errors.invalid_input,
      };
};

/** Each answer recorded by the Cadrage's own action, at the gesture that
 * gives it (under RLS; the page comes back with it). */
function save(
  projectId: string,
  q: TalkQuestion,
  a: TalkAnswer,
): Promise<ActionResult> {
  const key = q.key as FramingTalkKey;
  if (a.kind === "none")
    return key === "calendar_constraints"
      ? saveBriefConstraints(projectId, "")
      : answerNone(projectId, PASS_KEY[key]);
  if (a.kind === "deadline")
    return addDeadline(projectId, {
      kind: a.deadlineKind as
        "master_final" | "delivery" | "release" | "promotion" | "other",
      label: a.label ?? "",
      dueDate: a.date,
      confidence: "firm",
    });
  if (a.kind === "date") return answerDate(projectId, key, a.date);
  if (a.kind === "money")
    return answerMoney(projectId, key, String(a.cents / 100));
  if (a.kind === "measures")
    return answerMeasures(
      projectId,
      key,
      a.measures.map((m) => ({ ...m, source: "" })),
    );
  if (a.kind === "picks") return saveBriefNeeds(projectId, a.values);
  if (a.kind === "person")
    return assignRole(projectId, "creative_direction", { personId: a.id });
  return key === "calendar_constraints"
    ? saveBriefConstraints(projectId, a.text)
    : answerText(projectId, key, a.text);
}

/**
 * The Brief de cadrage written in conversation with PO (proto
 * brief-questions, version 13, Sacha 14/12/2026): PO's recap of the
 * exchange, its questions one at a time in the panel, the Brief read back
 * at the end with « Envoyer à … » and « Modifier ». A change asked by the
 * direction is said first; the page then opens on the end.
 */
export function BriefTalkView({
  projectId,
  model,
  questions,
  intro,
  lead,
  initialKey,
  validatorName,
  resend,
  cover,
  kind,
  name,
  head,
}: {
  projectId: string;
  model: BriefModel;
  questions: TalkQuestion[];
  intro: TalkOrigin;
  lead: string | null;
  initialKey: string | null;
  validatorName: string;
  resend: boolean;
  cover: React.ReactNode;
  kind: string;
  name: string;
  // At the top of the conversation (« Dicter ou coller des notes »).
  head?: React.ReactNode;
}) {
  const handlers: TalkHandlers = {
    onAnswer: (q, a) => written(save(projectId, q, a)),
    onPass: (q) =>
      written(dismissQuestion(projectId, PASS_KEY[q.key as FramingTalkKey])),
    onConfirm: () => written(confirmBriefUnderstood(projectId)),
  };
  return (
    <BriefTalk
      questions={questions}
      handlers={handlers}
      intro={intro}
      lead={lead}
      head={head}
      initialKey={initialKey}
      document={(open) => (
        <FramingSheet
          model={model}
          questions={questions}
          cover={cover}
          kind={kind}
          name={name}
          onOpen={open}
          framed
        />
      )}
      end={(modify) => (
        <BriefTalkSend
          projectId={projectId}
          validatorName={validatorName}
          resend={resend}
          onModify={modify}
        />
      )}
    />
  );
}
