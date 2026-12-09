"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addFeedback } from "@/lib/activations/influence/content-actions";
import { activationInfluence } from "@/lib/i18n/fr/activation-influence";
import { activations } from "@/lib/i18n/fr/activations";

const fr = { activations, activationInfluence };

const t = fr.activationInfluence.contents;
const CATEGORIES = [
  "image",
  "sound",
  "text",
  "brand",
  "legal",
  "other",
] as const;
const TIMECODE = /^\d{1,2}(:\d{2}){1,2}$/;

/** A feedback on one version : optional timecode, category, comment. */
export function FeedbackForm({
  projectId,
  contentId,
  onDone,
}: {
  projectId: string;
  contentId: string;
  onDone: () => void;
}) {
  const [errors, setErrors] = useState<{ timecode?: string; comment?: string }>(
    {},
  );
  const { pending, error, run } = useWriteSubmit(onDone, t.feedbackAdded);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const timecode = String(data.get("timecode") ?? "").trim();
        const comment = String(data.get("comment") ?? "").trim();
        const next = {
          timecode:
            timecode && !TIMECODE.test(timecode) ? t.timecodeHint : undefined,
          comment: comment ? undefined : fr.activations.errors.reasonRequired,
        };
        setErrors(next);
        if (next.timecode || next.comment) return;
        run(() =>
          addFeedback({
            projectId,
            contentId,
            timecode,
            category: String(
              data.get("category"),
            ) as (typeof CATEGORIES)[number],
            comment,
          }),
        );
      }}
    >
      <FormRows>
        <OptionSelect
          name="category"
          label={t.category}
          required
          items={Object.fromEntries(
            CATEGORIES.map((c) => [c, t.categories[c]]),
          )}
          defaultValue="other"
        />
        <TextareaField
          name="comment"
          label={t.feedbackComment}
          required
          rows={3}
          maxLength={2000}
          error={errors.comment}
        />
        <FormMore
          items={[
            {
              key: "timecode",
              label: t.timecode,
              content: (
                <Field
                  name="timecode"
                  label={t.timecode}
                  hint={t.timecodeHint}
                  placeholder="0:42"
                  error={errors.timecode}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.addFeedback}
        pendingLabel={fr.activations.saving}
        onCancel={onDone}
      />
    </form>
  );
}
