"use client";

import { useState } from "react";

import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormRow, FormRows } from "@/components/ui/form-row";
import { Textarea } from "@/components/ui/textarea";
import { strategyReleasePlan } from "@/lib/i18n/fr/strategy-release-plan";
import type { AnyPageChoice } from "@/lib/strategy/documents/release-plan-model";

const fr = { strategyReleasePlan };

/** « Modifier » a page: its own title and a text put at its head. */
export function PageEditForm({
  page,
  name,
  onSave,
  onCancel,
}: {
  page: AnyPageChoice;
  // The page's proposed name, as a placeholder.
  name: string;
  onSave: (patch: { title?: string; text?: string }) => void;
  onCancel: () => void;
}) {
  const t = fr.strategyReleasePlan.pages;
  const a = fr.strategyReleasePlan.actions;
  const [title, setTitle] = useState(page.title ?? "");
  const [text, setText] = useState(page.text ?? "");
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          title: title.trim() || undefined,
          text: text.trim() || undefined,
        });
      }}
    >
      <FormHeadTitle
        name="page-title"
        label={t.pageTitle}
        value={title}
        maxLength={120}
        placeholder={name}
        onChange={(e) => setTitle(e.target.value)}
      />
      <FormRows>
        <FormRow label={t.pageText} htmlFor="page-text">
          <Textarea
            id="page-text"
            value={text}
            maxLength={4000}
            rows={6}
            onChange={(e) => setText(e.target.value)}
          />
        </FormRow>
      </FormRows>
      <DialogFormActions
        pending={false}
        submitLabel={a.save}
        onCancel={onCancel}
      />
    </form>
  );
}
