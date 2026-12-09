"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { focusCard } from "@/components/legal/sons/focus";
import { YesNoChoice } from "@/components/ui/yes-no-choice";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { YesNoAnswer } from "@/lib/legal/intake/sons";
import { cn } from "@/lib/utils";

const fr = { legalCollective };

/** The lines of the project's questions, one block (a hairline between). */
export function YesNoLines({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col divide-y divide-[color:var(--border-hairline)] overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {children}
    </div>
  );
}

const row =
  "flex min-h-12 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-left";

/**
 * One question of the project, a line (Sacha, 04/12/2026: the questions
 * on the project stay lines): the question on the left, the answer on the
 * right. Unanswered, « Oui | Non » on the line; answered, it reads in text
 * and a click reopens the choice. « Oui » keeps what it names open under
 * the line (`children`); read only, `summary` says it. `error`: the answer
 * missing, from the first try only (the line keeps its choice open).
 */
export function YesNoLine({
  id,
  label,
  value,
  onChange,
  error,
  editable,
  summary,
  note,
  children,
}: {
  id: string;
  label: string;
  value: YesNoAnswer;
  onChange: (value: "yes" | "no") => void;
  error?: string;
  editable: boolean;
  summary?: string | null;
  // What is already known that helps answer (the Cadrage's words), under
  // the question while it is to answer.
  note?: string | null;
  children?: React.ReactNode;
}) {
  const t = fr.legalCollective.questions;
  const [asking, setAsking] = useState(false);
  const errorId = `${id}-error`;
  const lineId = `${id}-line`;
  const answer = value === "yes" ? t.yes : value === "no" ? t.no : null;
  const choosing = editable && (value === null || asking || Boolean(error));

  let line: React.ReactNode;
  if (choosing)
    line = (
      <div id={lineId} className={row} data-missing={error ? "" : undefined}>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span id={`${id}-label`}>{label}</span>
          {note && value === null && (
            <span className="text-caption break-words text-[color:var(--text-tertiary)]">
              {t.cadrage(note)}
            </span>
          )}
        </span>
        <span className="flex flex-col items-end gap-1">
          <YesNoChoice
            inline
            name={id}
            legend={label}
            labels={{ yes: t.yes, no: t.no }}
            value={value}
            onChange={(next) => {
              if (next === "later") return;
              onChange(next);
              setAsking(false);
              // The choice gives way to the answer: the focus stays on it.
              focusCard(lineId);
            }}
            invalid={Boolean(error)}
            describedBy={error ? errorId : undefined}
          />
          <FieldError id={errorId}>{error}</FieldError>
        </span>
      </div>
    );
  else if (editable)
    line = (
      <button
        type="button"
        id={lineId}
        aria-label={t.reopen(label)}
        onClick={() => {
          setAsking(true);
          // Onto the choice that replaces the answer.
          focusCard(lineId, true);
        }}
        className={cn(
          row,
          "transition-[background-color] duration-[var(--duration-fast)] outline-none hover:bg-[var(--control-bg-hover)] focus-visible:bg-[var(--control-bg-hover)]",
        )}
      >
        <span>{label}</span>
        <span className="text-[color:var(--text-secondary)]">{answer}</span>
      </button>
    );
  else
    line = (
      <div className={row}>
        <span>{label}</span>
        <span className="flex flex-col items-end gap-0.5 text-right">
          <span className="text-[color:var(--text-secondary)]">{answer}</span>
          {value === "yes" && summary && (
            <span className="text-caption text-[color:var(--text-tertiary)]">
              {summary}
            </span>
          )}
        </span>
      </div>
    );
  return (
    <div className="flex flex-col">
      {line}
      {editable && value === "yes" && children && (
        <div className="px-4 pb-4">{children}</div>
      )}
    </div>
  );
}
