"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FieldFrame } from "@/components/ui/form-layout";
import { FormRows } from "@/components/ui/form-row";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Member } from "@/lib/framing/related";
import { productionPost } from "@/lib/i18n/fr/production-post";
import {
  POST_STEP_KEYS,
  POST_STEP_STATUSES,
  postStepKeyOf,
  type PostStepStatus,
  type PostStepKey,
} from "@/lib/production/post/rules";
import { savePostStep } from "@/lib/production/post/step-actions";
import type { PostScope, PostStep } from "@/lib/production/post/types";
import type { NetworkOption } from "@/lib/production/sheet";

import {
  HolderSelect,
  holderValue,
} from "@/components/production/holder-select";
import { useWriteSubmit } from "@/components/ui/use-write-submit";

const fr = { productionPost };

const t = fr.productionPost.steps;

/**
 * A step of the postproduction: which step, who does it (nobody until the
 * owner confirms), the responsibilities, dates, access and progress. `step`
 * to modify one; `initialKey` for a suggestion of PO.
 */
export function StepForm({
  scope,
  step,
  initialKey,
  members,
  contacts,
  onDone,
}: {
  scope: PostScope;
  step: PostStep | null;
  initialKey: PostStepKey;
  members: Member[];
  contacts: NetworkOption[];
  onDone: () => void;
}) {
  const [key, setKey] = useState<PostStepKey>(step?.key ?? initialKey);
  const [holder, setHolder] = useState(holderValue(step?.holder ?? null));
  // What is expected, proposed from the step (PROD-027) until edited.
  const [expected, setExpected] = useState(
    step?.responsibilities ?? t.expected[step?.key ?? initialKey],
  );
  const [status, setStatus] = useState<PostStepStatus>(
    step?.status ?? POST_STEP_STATUSES[0],
  );
  const [missing, setMissing] = useState<"label" | "dates" | null>(null);
  // A new step starts from what the sheet knows (PROD-003), said so.
  const known = step ? null : (scope.stepDefaults ?? null);
  const datesHint =
    known?.datesSource && (known.startsOn || known.endsOn)
      ? t.prefill.dates[known.datesSource]
      : undefined;
  const { pending, error, run } = useWriteSubmit(onDone, t.done);

  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "");
    const startsOn = text("startsOn");
    const endsOn = text("endsOn");
    const lack =
      key === "other" && text("label").trim() === ""
        ? "label"
        : startsOn && endsOn && endsOn < startsOn
          ? "dates"
          : null;
    setMissing(lack);
    if (lack) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    run(() =>
      savePostStep({
        projectId: scope.projectId,
        sheetId: scope.sheetId,
        stepId: step?.id,
        key,
        label: text("label"),
        holder,
        responsibilities: text("responsibilities"),
        accessNote: text("accessNote"),
        startsOn,
        endsOn,
        status,
      }),
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit(event.currentTarget);
      }}
    >
      <FormRows>
        <FieldFrame label={t.key} htmlFor="post-step-key" required>
          <Select
            items={t.keys}
            value={key}
            onValueChange={(next) => {
              const parsed = postStepKeyOf(next);
              if (!parsed) return;
              if (expected === t.expected[key]) setExpected(t.expected[parsed]);
              setKey(parsed);
            }}
          >
            <SelectTrigger
              id="post-step-key"
              className="w-full text-base data-[size=default]:h-10 md:text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POST_STEP_KEYS.map((k) => (
                <SelectItem key={k} value={k}>
                  {t.keys[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldFrame>
        {key === "other" && (
          <Field
            name="label"
            label={t.label}
            aria-required
            maxLength={120}
            defaultValue={step?.label ?? ""}
            error={missing === "label" ? t.missing.label : undefined}
          />
        )}
        <HolderSelect
          id="post-step-holder"
          label={t.holder}
          noneLabel={t.holderNone}
          value={holder}
          current={step?.holder ?? null}
          members={members}
          contacts={contacts}
          onChange={setHolder}
        />
        <Field
          name="startsOn"
          type="date"
          label={t.startsOn}
          defaultValue={step?.startsOn ?? known?.startsOn ?? ""}
          hint={datesHint}
        />
        <Field
          name="endsOn"
          type="date"
          label={t.endsOn}
          defaultValue={step?.endsOn ?? known?.endsOn ?? ""}
          error={missing === "dates" ? t.missing.dates : undefined}
        />
        <TextareaField
          name="responsibilities"
          label={t.responsibilities}
          rows={3}
          maxLength={2000}
          value={expected}
          onChange={(event) => setExpected(event.target.value)}
        />
        <Field
          name="accessNote"
          label={t.access}
          hint={known?.accessNote ? t.prefill.access : undefined}
          maxLength={1000}
          placeholder={t.accessPlaceholder}
          defaultValue={step?.accessNote ?? known?.accessNote ?? ""}
        />
        {/* A new step starts « À faire »: its status is asked once it exists. */}
        {step && (
          <ChipChoice
            name="status"
            legend={t.status}
            options={POST_STEP_STATUSES.map((s) => ({
              value: s,
              label: t.statuses[s],
            }))}
            value={status}
            onChange={(next) => setStatus(next ?? POST_STEP_STATUSES[0])}
          />
        )}
      </FormRows>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={fr.productionPost.save}
        onCancel={onDone}
      />
    </form>
  );
}
