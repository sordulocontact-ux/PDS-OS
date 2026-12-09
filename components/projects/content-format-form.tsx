"use client";

import { useActionState, useEffect, useRef } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormLayoutProvider } from "@/components/ui/form-layout";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { shell } from "@/lib/i18n/fr/shell";
import {
  createContentFormat,
  type CreateContentFormatState,
} from "@/lib/projects/content-format-actions";
import type { ContentFormatOption } from "@/lib/projects/types";

const fr = { shell };

const idle: CreateContentFormatState = { status: "idle" };

// "Nouveau format PDS", in a modal over the project form: the format is
// handed back and selected, the project form keeps its input.
export function ContentFormatForm({
  initialName,
  onCreated,
  onCancel,
}: {
  initialName: string;
  onCreated: (format: ContentFormatOption) => void;
  onCancel: () => void;
}) {
  const t = fr.shell.newProject.contentFormatForm;
  const [state, action, pending] = useActionState(createContentFormat, idle);
  const values = state.status === "error" ? (state.values ?? {}) : {};
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state.status !== "created" || handled.current === state) return;
    handled.current = state;
    onCreated(state.format);
    // onCreated changes identity on every render of the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <FormLayoutProvider layout="rows">
      <form
        action={action}
        noValidate
        // The modal is portalled, but React bubbles the submit to the project
        // form behind, which would pause its draft.
        onSubmit={(event) => event.stopPropagation()}
        className="flex flex-col gap-5"
      >
        <FormHeadTitle
          id="format-name"
          name="name"
          label={t.name}
          aria-required
          autoFocus
          maxLength={120}
          defaultValue={values.name ?? initialName}
          error={errors.name}
        />
        <FormRows>
          <FormMore
            items={[
              {
                key: "description",
                label: t.details,
                filled: Boolean(values.description || errors.description),
                content: (
                  <TextareaField
                    id="format-description"
                    name="description"
                    label={t.details}
                    maxLength={2000}
                    defaultValue={values.description ?? ""}
                    error={errors.description}
                  />
                ),
              },
            ]}
          />
        </FormRows>
        {state.status === "error" && state.formError && (
          <FormMessage kind="error">{state.formError}</FormMessage>
        )}
        <DialogFormActions
          pending={pending}
          submitLabel={t.submit}
          pendingLabel={t.submitting}
          onCancel={onCancel}
        />
      </form>
    </FormLayoutProvider>
  );
}
