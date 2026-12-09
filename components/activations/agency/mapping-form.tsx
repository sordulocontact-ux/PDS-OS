"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { ChipMultiChoice } from "@/components/ui/chip-choice";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  AGENCY_FIELDS,
  type AgencyField,
} from "@/lib/activations/agency/fields";
import { saveAgencyMapping } from "@/lib/activations/agency/source-actions";
import { activationAgency } from "@/lib/i18n/fr/activation-agency";
import { activationWork } from "@/lib/i18n/fr/activation-work";
import { activations } from "@/lib/i18n/fr/activations";

const fr = { activations, activationWork, activationAgency };

const t = fr.activationAgency;
const NONE = "none";

/** The columns' correspondence : one header per field (or none), and the
 * fields that identify a row. Proposed by code, confirmed here. */
export function MappingForm({
  projectId,
  sourceId,
  press,
  headers,
  mapping,
  keyFields,
  onSaved,
  onCancel,
}: {
  projectId: string;
  sourceId: string;
  press: boolean;
  headers: string[];
  mapping: Record<string, string>;
  keyFields: string[];
  onSaved: () => void;
  onCancel: () => void;
}) {
  const fields: readonly AgencyField[] =
    AGENCY_FIELDS[press ? "press" : "influence"];
  const [keys, setKeys] = useState<string[]>(keyFields);
  const { pending, error, run } = useWriteSubmit(
    onSaved,
    t.sources.mappingSaved,
  );
  const items = {
    [NONE]: t.sources.none,
    ...Object.fromEntries(headers.map((h) => [h, h])),
  };
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const next = Object.fromEntries(
          fields
            .map((f) => [f, String(data.get(f) ?? NONE)])
            .filter(([, h]) => h !== NONE),
        );
        run(() =>
          saveAgencyMapping({
            projectId,
            sourceId,
            mapping: next,
            keyFields: keys as AgencyField[],
          }),
        );
      }}
    >
      <FormRows>
        {fields.map((f) => (
          <OptionSelect
            key={f}
            name={f}
            label={t.fieldLabels[f]}
            items={items}
            defaultValue={
              mapping[f] && headers.includes(mapping[f]) ? mapping[f] : NONE
            }
          />
        ))}
        <ChipMultiChoice<AgencyField>
          name="keyFields"
          legend={t.sources.keyFields}
          options={fields.map((f) => ({ value: f, label: t.fieldLabels[f] }))}
          value={keys as AgencyField[]}
          onChange={(next) => setKeys(next.slice(0, 4))}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={fr.activationWork.sheet.save}
        pendingLabel={fr.activations.saving}
        onCancel={onCancel}
      />
    </form>
  );
}
