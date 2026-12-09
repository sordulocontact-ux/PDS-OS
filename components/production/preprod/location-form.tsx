"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import { saveLocation } from "@/lib/production/preprod/actions-logistics";
import type { SheetLogistics } from "@/lib/production/sheet";

import { DialogButton } from "@/components/ui/dialog-button";

const fr = { productionPreprod };

const t = fr.productionPreprod.location;
const STATUSES = ["to_find", "to_verify", "confirmed"] as const;
type Status = (typeof STATUSES)[number];

/** « Modifier le lieu »: its state (pressenti ≠ confirmed), name, address,
 * access and notes. */
export function LocationEditButton({
  projectId,
  sheetId,
  logistics,
}: {
  projectId: string;
  sheetId: string;
  logistics: SheetLogistics;
}) {
  return (
    <DialogButton label={t.edit} title={t.editTitle}>
      {(close) => (
        <LocationForm
          projectId={projectId}
          sheetId={sheetId}
          logistics={logistics}
          onDone={close}
        />
      )}
    </DialogButton>
  );
}

function LocationForm({
  projectId,
  sheetId,
  logistics: l,
  onDone,
}: {
  projectId: string;
  sheetId: string;
  logistics: SheetLogistics;
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(onDone, t.saved);
  const [status, setStatus] = useState<Status>(l.locationStatus);
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const text = (key: string) => String(data.get(key) ?? "");
        run(() =>
          saveLocation({
            projectId,
            sheetId,
            status,
            name: text("name"),
            address: text("address"),
            access: text("access"),
            notes: text("notes"),
          }),
        );
      }}
    >
      <FormHeadTitle
        id="location-name"
        name="name"
        label={t.fields.name}
        maxLength={200}
        defaultValue={l.locationName ?? ""}
      />
      <FormRows>
        <ChipChoice
          name="status"
          legend={t.fields.status}
          required
          options={STATUSES.map((s) => ({ value: s, label: t.statuses[s] }))}
          value={status}
          onChange={(next) => setStatus(next ?? "to_find")}
        />
        <Field
          id="location-address"
          name="address"
          label={t.fields.address}
          maxLength={500}
          defaultValue={l.locationAddress ?? ""}
        />
        <TextareaField
          id="location-access"
          name="access"
          label={t.fields.access}
          rows={3}
          maxLength={2000}
          defaultValue={l.locationAccess ?? ""}
        />
        <FormMore
          items={[
            {
              key: "notes",
              label: t.fields.notes,
              filled: Boolean(l.locationNotes),
              content: (
                <TextareaField
                  id="location-notes"
                  name="notes"
                  label={t.fields.notes}
                  rows={2}
                  maxLength={2000}
                  defaultValue={l.locationNotes ?? ""}
                />
              ),
            },
          ]}
        />
      </FormRows>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={fr.productionPreprod.save}
        onCancel={onDone}
      />
    </form>
  );
}
