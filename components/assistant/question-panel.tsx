"use client";

import type { UIMessage } from "ai";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
 * its answers to choose from, or one's own.
 */
export function QuestionPanel({
  question,
  onAnswer,
}: {
  question: AskUserInput;
  onAnswer: (answer: string) => void;
}) {
  const t = fr.assistant.ask;
  const [own, setOwn] = useState("");

  return (
    <section
      aria-label={t.label}
      className="grid gap-3 rounded-xl border border-[color:var(--border-default)] bg-background p-3"
    >
      <p className="px-1 text-sm font-medium">{question.question}</p>
      <div className="grid gap-1.5">
        {question.options.map((option, i) => (
          <Button
            key={option}
            variant="outline"
            autoFocus={i === 0}
            className="h-auto justify-start py-2 text-left font-normal whitespace-normal"
            onClick={() => onAnswer(option)}
          >
            <span className="text-caption text-muted-foreground">{i + 1}</span>
            {option}
          </Button>
        ))}
      </div>
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (own.trim()) onAnswer(own.trim());
        }}
      >
        <label htmlFor="po-own-answer" className="sr-only">
          {t.own}
        </label>
        <Input
          id="po-own-answer"
          value={own}
          maxLength={500}
          placeholder={t.own}
          onChange={(e) => setOwn(e.target.value)}
        />
        <Button type="submit" variant="outline" disabled={!own.trim()}>
          {t.send}
        </Button>
      </form>
    </section>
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
    <QuestionPanel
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
