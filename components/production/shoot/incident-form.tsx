"use client";

import { useState } from "react";

import { TextareaField } from "@/components/auth/textarea-field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ChipMultiChoice } from "@/components/ui/chip-choice";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import type { Member } from "@/lib/framing/related";
import { productionShoot } from "@/lib/i18n/fr/production-shoot";
import { OptionSelect } from "@/components/framing/option-select";
import { CheckboxField } from "@/components/ui/checkbox-field";
import {
  INCIDENT_CATEGORIES,
  INCIDENT_IMPACTS,
  type IncidentCategory,
  type IncidentImpact,
} from "@/lib/production/shoot/rules";
import { saveShootIncident } from "@/lib/production/shoot/incident-actions";
import type { ShootIncident } from "@/lib/production/shoot/rules";
import type { NetworkOption } from "@/lib/production/sheet";

import {
  HolderSelect,
  holderValue,
} from "@/components/production/holder-select";
import { ShootFormActions } from "./shoot-form-actions";

const fr = { productionShoot };

const t = fr.productionShoot.incidents;

/** What the form starts from: a saved incident, or a pre-filled title and
 * impact (a return incident reported as a shoot incident). */
export type IncidentDraft =
  | { incident: ShootIncident }
  | {
      incident: null;
      title: string;
      impact: string;
      // Known from where the incident is reported (an equipment line).
      category?: IncidentCategory;
      holder?: ShootIncident["holder"];
    };

/** Adds or edits an incident: its impact, who follows it, the follow-up,
 * and what it blocks — only what the person ticks. */
export function IncidentForm({
  projectId,
  sheetId,
  draft,
  members,
  contacts,
  onDone,
}: {
  projectId: string;
  sheetId: string;
  draft: IncidentDraft;
  members: Member[];
  contacts: NetworkOption[];
  onDone: () => void;
}) {
  const incident = draft.incident;
  const [holder, setHolder] = useState(
    holderValue(
      incident?.holder ?? (draft.incident ? null : draft.holder) ?? null,
    ),
  );
  const [category, setCategory] = useState<IncidentCategory>(
    incident?.category ?? (draft.incident ? null : draft.category) ?? "other",
  );
  const [impacts, setImpacts] = useState<IncidentImpact[]>(
    incident?.impacts ?? [],
  );
  const [missingTitle, setMissingTitle] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    onDone,
    incident ? t.saved : t.added,
  );
  const prefix = `incident-${incident?.id ?? "new"}`;

  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const title = text("title");
    setMissingTitle(title === "");
    if (title === "") {
      form.querySelector<HTMLElement>(`#${prefix}-title`)?.focus();
      return;
    }
    run(() =>
      saveShootIncident({
        projectId,
        sheetId,
        incidentId: incident?.id ?? null,
        title,
        impact: text("impact"),
        holder,
        followUp: text("followUp"),
        blocksClosing: data.has("blocksClosing"),
        blocksPost: data.has("blocksPost"),
        category,
        impacts,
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
      <FormHeadTitle
        id={`${prefix}-title`}
        name="title"
        label={t.fields.title}
        aria-required
        maxLength={200}
        placeholder={t.fields.titlePlaceholder}
        defaultValue={incident ? incident.title : draft.title}
        error={missingTitle ? t.missingTitle : null}
      />
      <FormRows>
        <OptionSelect
          id={`${prefix}-category`}
          label={t.fields.category}
          options={Object.fromEntries(
            INCIDENT_CATEGORIES.map((c) => [c, t.categories[c]]),
          )}
          value={category}
          onChange={(v) => setCategory(v as IncidentCategory)}
        />
        <ChipMultiChoice
          name="impacts"
          legend={t.fields.impacts}
          hint={t.fields.impactsHint}
          options={INCIDENT_IMPACTS.map((i) => ({
            value: i,
            label: t.impacts[i],
          }))}
          value={impacts}
          onChange={setImpacts}
        />
        <TextareaField
          id={`${prefix}-impact`}
          name="impact"
          label={t.fields.impact}
          rows={3}
          maxLength={2000}
          placeholder={t.fields.impactPlaceholder}
          defaultValue={incident ? (incident.impact ?? "") : draft.impact}
        />
        <HolderSelect
          id={`${prefix}-holder`}
          label={t.fields.holder}
          noneLabel={t.fields.noHolder}
          current={incident?.holder ?? null}
          value={holder}
          onChange={setHolder}
          members={members}
          contacts={contacts}
        />
        <CheckboxField
          name="blocksClosing"
          label={t.blocksClosing}
          defaultChecked={incident?.blocksClosing ?? false}
        />
        <CheckboxField
          name="blocksPost"
          label={t.blocksPost}
          defaultChecked={incident?.blocksPost ?? false}
        />
        <FormMore
          items={[
            {
              key: "followUp",
              label: t.fields.followUp,
              filled: Boolean(incident?.followUp),
              content: (
                <TextareaField
                  id={`${prefix}-follow-up`}
                  name="followUp"
                  label={t.fields.followUp}
                  rows={2}
                  maxLength={2000}
                  placeholder={t.fields.followUpPlaceholder}
                  defaultValue={incident?.followUp ?? ""}
                />
              ),
            },
          ]}
        />
      </FormRows>
      <ShootFormActions
        pending={pending}
        error={error}
        submitLabel={incident ? fr.productionShoot.save : t.add}
        onCancel={onDone}
      />
    </form>
  );
}
