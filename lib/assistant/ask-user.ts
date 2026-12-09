// PO asks the user a question (Sacha, 07/12/2026: « s'il a des questions il
// doit les poser comme Claude, avec la fenêtre qui remplace le chat »): the
// tool ask_user has no `execute`, the answer is the user's, added by the
// client (QuestionPanel) and sent back to PO. Client-safe.

import type { UIMessage } from "ai";

export const ASK_USER = "ask_user";
const PART = `tool-${ASK_USER}`;

export type AskUserInput = { question: string; options: string[] };
export type AskUserOutput = { answer: string };

type Part = UIMessage["parts"][number];
type AskPart = Extract<Part, { toolCallId: string }> & {
  input?: unknown;
  output?: unknown;
};

const isAskPart = (part: Part): part is AskPart =>
  part.type === PART && "toolCallId" in part;

function inputOf(part: AskPart): AskUserInput | null {
  const input = part.input as Partial<AskUserInput> | undefined;
  if (typeof input?.question !== "string") return null;
  const options = Array.isArray(input.options)
    ? input.options.filter((o): o is string => typeof o === "string")
    : [];
  return { question: input.question, options };
}

/** The question PO waits on: the last answer's ask_user without its answer. */
export function pendingQuestion(
  messages: UIMessage[],
): (AskUserInput & { toolCallId: string }) | null {
  const last = messages.at(-1);
  if (last?.role !== "assistant") return null;
  const part = last.parts.findLast(isAskPart);
  if (!part || part.state !== "input-available") return null;
  const input = inputOf(part);
  return input ? { ...input, toolCallId: part.toolCallId } : null;
}

/** Sent back to PO once answered: the last answer ends on its question,
 * now answered, nothing written after it (never a loop on other tools). */
export function answeredQuestionWaiting({
  messages,
}: {
  messages: UIMessage[];
}): boolean {
  const last = messages.at(-1);
  if (last?.role !== "assistant") return false;
  const at = last.parts.findLastIndex(isAskPart);
  const part = last.parts[at];
  if (!part || !isAskPart(part) || part.state !== "output-available")
    return false;
  return !last.parts
    .slice(at + 1)
    .some((p) => p.type === "text" || p.type.startsWith("tool-"));
}

/** An answered question of an answer, for the thread. */
export function answeredQuestions(
  parts: Part[],
): { toolCallId: string; question: string; answer: string }[] {
  return parts.filter(isAskPart).flatMap((part) => {
    const input = inputOf(part);
    const answer = (part.output as Partial<AskUserOutput> | undefined)?.answer;
    return input && part.state === "output-available" && answer
      ? [{ toolCallId: part.toolCallId, question: input.question, answer }]
      : [];
  });
}

export const isAskUserPart = (part: Part) => part.type === PART;
