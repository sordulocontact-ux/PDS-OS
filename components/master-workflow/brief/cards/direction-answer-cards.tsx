"use client";

import {
  IconBookmark,
  IconClipboardSlash,
  IconTarget,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { answerDirectionInCards } from "@/lib/master-workflow/direction-actions";
import { cn } from "@/lib/utils";

const fr = { masterBrief };

const t = fr.masterBrief;
const FIELDS = [
  ["direction", IconTarget],
  ["references", IconBookmark],
  ["constraints", IconClipboardSlash],
] as const;

type Values = Record<(typeof FIELDS)[number][0], string>;

/**
 * The creative direction's gesture on the Brief du master (audit du
 * 04/12/2026, lot 4, « Dans les cartes »): she writes Direction, Références
 * and Contraintes herself, in their cards, then « Envoyer à Lina Haddad »;
 * they go straight into the Brief. At least one, said in red after a try.
 * No model reads it (M-G5).
 */
export function DirectionAnswerCards({
  projectId,
  questionId,
  title,
  owner,
  initial,
}: {
  projectId: string;
  questionId: string;
  title: string;
  owner: string;
  initial: Values;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(() => undefined, t.answer.sent(owner));
  const empty = FIELDS.every(([key]) => !values[key].trim());
  const error = tried && empty ? t.answer.empty : null;
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (empty) {
          document.getElementById("direction-answer-direction")?.focus();
          return;
        }
        submit.run(() =>
          answerDirectionInCards({ projectId, questionId, ...values }),
        );
      }}
    >
      <h2 className="text-body-lg font-semibold text-balance">
        {t.answer.title(title)}
      </h2>
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-3">
          {FIELDS.map(([key, Icon]) => (
            <div
              key={key}
              className={cn(
                "flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-4",
                error
                  ? "border-error"
                  : "border-[color:var(--border-hairline)]",
              )}
            >
              <Label
                htmlFor={`direction-answer-${key}`}
                className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]"
              >
                <Icon aria-hidden className="size-4" />
                {t.fields[key]}
              </Label>
              <Textarea
                id={`direction-answer-${key}`}
                rows={4}
                maxLength={2000}
                value={values[key]}
                aria-invalid={Boolean(error) || undefined}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>
      </div>
      <FormMessage kind="error">{error ?? submit.error}</FormMessage>
      <Button
        type="submit"
        className="self-start"
        disabled={submit.pending}
        aria-busy={submit.pending || undefined}
      >
        {t.answer.send(owner)}
      </Button>
    </form>
  );
}
