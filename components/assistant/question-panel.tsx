"use client";

import type { UIMessage } from "ai";
import { useState, type ReactNode } from "react";

import { QuestionPanel } from "@/components/ui/question-panel/question-panel";
import {
  ASK_USER,
  pendingQuestion,
  type AskUserInput,
  type AskUserOutput,
} from "@/lib/assistant/ask-user";
import { assistant } from "@/lib/i18n/fr/assistant";

const fr = { assistant };

/**
 * A question of PO (ask_user), in the composer's place until it is answered
 * (Sacha, 07/12/2026: « comme Claude, la fenêtre qui remplace le chat »):
 * the shared QuestionPanel — its answers as numbered rows (1 to 9 at the
 * keyboard), one's own in the pencil line. No counter and no « Passer »: PO
 * asks only when it cannot go on without the answer (docs/ASSISTANT.md).
 */
export function AskUserPanel({
  question,
  onAnswer,
}: {
  question: AskUserInput;
  onAnswer: (answer: string) => void;
}) {
  const t = fr.assistant.ask;
  const [error, setError] = useState<string | null>(null);
  return (
    <QuestionPanel
      label={t.label}
      title={question.question}
      rows={question.options.map((option, i) => ({
        key: `${i}-${option}`,
        label: option,
        onSelect: () => onAnswer(option),
      }))}
      field={{
        kind: "text",
        placeholder: t.own,
        submitLabel: t.send,
        invalid: Boolean(error),
        maxLength: 500,
        onSubmit: (value) =>
          value.trim() ? onAnswer(value.trim()) : setError(t.empty),
      }}
      error={error}
    />
  );
}

/**
 * The foot of a conversation: PO's question waiting for its answer, else the
 * composer. The answer goes back to PO at once (`answeredQuestionWaiting`).
 */
export function QuestionOrComposer({
  messages,
  busy,
  addToolOutput,
  children,
}: {
  messages: UIMessage[];
  busy: boolean;
  addToolOutput: (answer: {
    tool: typeof ASK_USER;
    toolCallId: string;
    output: AskUserOutput;
  }) => unknown;
  children: ReactNode;
}) {
  const waiting = busy ? null : pendingQuestion(messages);
  if (!waiting) return children;
  return (
    <AskUserPanel
      // A new panel per question: its own answer starts empty.
      key={waiting.toolCallId}
      question={waiting}
      onAnswer={(answer) =>
        void addToolOutput({
          tool: ASK_USER,
          toolCallId: waiting.toolCallId,
          output: { answer },
        })
      }
    />
  );
}
