"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { OptionSelect } from "@/components/projects/option-select";
import { VisualTile } from "@/components/strategy/release-plan/visual-tile";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FieldFrame } from "@/components/ui/form-layout";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanAction } from "@/lib/projects/title-plan/build";
import {
  draftId,
  TITLE_PLAN_CHANNELS,
  type ActionDate,
  type TimelineEntry,
} from "@/lib/projects/title-plan/model";
import type { PlanVisual } from "@/lib/projects/title-plan/queries";

const fr = { titleReleasePlans };
const t = fr.titleReleasePlans;
const f = t.forms;

const HTTPS = /^https:\/\/[^\s"'<>]+$/i;
export const NONE = "none";

type FormBase = { onDone: () => void };

const value = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? "").trim();

/** The plan's draft, and its submit: each form saves from the latest one. */
function usePlanSave(onDone: () => void) {
  return { ...usePlanDraft(), ...useWriteSubmit(onDone, f.saved) };
}

/** The image of a date, picked among the plan's. */
function VisualPicker({
  visuals,
  selected,
  max,
  onChange,
}: {
  visuals: PlanVisual[];
  selected: string[];
  max: number;
  onChange: (keys: string[]) => void;
}) {
  if (visuals.length === 0)
    return (
      <p className="text-[length:var(--type-caption)] text-[color:var(--text-tertiary)]">
        {f.action.noVisual}
      </p>
    );
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {visuals.map((v) => {
        const on = selected.includes(v.key);
        return (
          <VisualTile
            key={v.key}
            name={v.name}
            url={v.previewUrl}
            selected={on}
            disabled={!on && selected.length >= max}
            onToggle={() =>
              onChange(
                on
                  ? selected.filter((k) => k !== v.key)
                  : max === 1
                    ? [v.key]
                    : [...selected, v.key],
              )
            }
          />
        );
      })}
    </div>
  );
}

/** « Canal » of a date, in its form and in the timeline. */
export const channelItems = () => ({
  [NONE]: f.entry.noChannel,
  ...Object.fromEntries(TITLE_PLAN_CHANNELS.map((c) => [c, t.channels[c]])),
});
export const channelOf = (raw: string) =>
  (TITLE_PLAN_CHANNELS as readonly string[]).includes(raw)
    ? (raw as (typeof TITLE_PLAN_CHANNELS)[number])
    : null;

/** A date of the timeline added in the plan (added or changed). */
export function EntryForm({
  entry,
  onDone,
}: FormBase & {
  entry: TimelineEntry | null;
}) {
  const e = f.entry;
  const [errors, setErrors] = useState<{ date?: string; format?: string }>({});
  const [visual, setVisual] = useState<string[]>(
    entry?.visual ? [entry.visual] : [],
  );
  const [validated, setValidated] = useState(entry?.validated ?? false);
  const { plan, write, pending, error, run } = usePlanSave(onDone);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const date = value(form, "date");
        const format = value(form, "format");
        const next = {
          date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? undefined : e.dateRequired,
          format: format ? undefined : e.formatRequired,
        };
        setErrors(next);
        if (next.date || next.format) return;
        const owner = value(form, "owner");
        const saved: TimelineEntry = {
          id: entry?.id ?? draftId(),
          date,
          format,
          channel: channelOf(value(form, "channel")),
          account: value(form, "account"),
          owner: plan.members.some((m) => m.personId === owner) ? owner : null,
          validated,
          visual: visual[0] ?? null,
        };
        run(() =>
          write((now) => ({
            timeline: entry
              ? (now.timeline ?? []).map((x) => (x.id === entry.id ? saved : x))
              : [...(now.timeline ?? []), saved],
          })),
        );
      }}
    >
      <FormRows>
        <Field
          id="plan-entry-date"
          name="date"
          type="date"
          label={e.date}
          required
          defaultValue={entry?.date ?? ""}
          error={errors.date}
        />
        <Field
          id="plan-entry-format"
          name="format"
          label={e.format}
          required
          maxLength={120}
          placeholder={e.formatPlaceholder}
          defaultValue={entry?.format ?? ""}
          error={errors.format}
        />
        <OptionSelect
          id="plan-entry-channel"
          name="channel"
          label={e.channel}
          items={channelItems()}
          defaultValue={entry?.channel ?? NONE}
        />
        <Field
          id="plan-entry-account"
          name="account"
          label={e.account}
          maxLength={60}
          placeholder={e.accountPlaceholder}
          defaultValue={entry?.account ?? ""}
        />
        <OptionSelect
          id="plan-entry-owner"
          name="owner"
          label={e.owner}
          items={{
            [NONE]: e.noOwner,
            ...Object.fromEntries(
              plan.members.map((m) => [m.personId, m.name]),
            ),
          }}
          defaultValue={entry?.owner ?? NONE}
        />
        <CheckboxField
          name="validated"
          label={e.validated}
          checked={validated}
          onChange={setValidated}
        />
        <FieldFrame label={e.visual}>
          <VisualPicker
            visuals={plan.visuals}
            selected={visual}
            max={1}
            onChange={setVisual}
          />
        </FieldFrame>
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={e.submit}
        onCancel={onDone}
      />
    </form>
  );
}

/** The date of an action: its channel, account, image, validation. */
export function ActionDateForm({
  action,
  onDone,
}: FormBase & { action: PlanAction }) {
  const e = f.entry;
  const { plan, config, write, pending, error, run } = usePlanSave(onDone);
  const current = config.actionDates?.[action.key];
  const [visual, setVisual] = useState<string[]>(
    current?.visual ? [current.visual] : [],
  );
  const [validated, setValidated] = useState(current?.validated ?? false);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const saved: ActionDate = {
          channel: channelOf(value(form, "channel")),
          account: value(form, "account"),
          validated,
          visual: visual[0] ?? null,
        };
        run(() =>
          write((now) => ({
            actionDates: { ...(now.actionDates ?? {}), [action.key]: saved },
          })),
        );
      }}
    >
      <FormRows>
        <OptionSelect
          id="plan-action-channel"
          name="channel"
          label={e.channel}
          items={channelItems()}
          defaultValue={current?.channel ?? NONE}
        />
        <Field
          id="plan-action-account"
          name="account"
          label={e.account}
          maxLength={60}
          placeholder={e.accountPlaceholder}
          defaultValue={current?.account ?? ""}
        />
        <CheckboxField
          name="validated"
          label={e.validated}
          checked={validated}
          onChange={setValidated}
        />
        <FieldFrame label={e.visual}>
          <VisualPicker
            visuals={plan.visuals}
            selected={visual}
            max={1}
            onChange={setVisual}
          />
        </FieldFrame>
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={e.submit}
        onCancel={onDone}
      />
    </form>
  );
}

/** « Ajouter un lien » (internal: Drive, assets). */
export function LinkForm({ onDone }: FormBase) {
  const l = f.link;
  const [errors, setErrors] = useState<{ label?: string; url?: string }>({});
  const { write, pending, error, run } = usePlanSave(onDone);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const label = value(form, "label");
        const url = value(form, "url");
        const next = {
          label: label ? undefined : l.labelRequired,
          url: HTTPS.test(url) ? undefined : l.badUrl,
        };
        setErrors(next);
        if (next.label || next.url) return;
        run(() =>
          write((now) => ({
            links: [...(now.links ?? []), { id: draftId(), label, url }],
          })),
        );
      }}
    >
      <FormRows>
        <Field
          id="plan-link-label"
          name="label"
          label={l.label}
          required
          maxLength={80}
          placeholder={l.labelPlaceholder}
          error={errors.label}
        />
        <Field
          id="plan-link-url"
          name="url"
          type="url"
          inputMode="url"
          label={l.url}
          required
          error={errors.url}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={l.submit}
        onCancel={onDone}
      />
    </form>
  );
}
