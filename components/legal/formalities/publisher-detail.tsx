"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FieldError } from "@/components/auth/form-message";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ToneCallout } from "@/components/ui/tone-callout";
import { contracts as contractTexts } from "@/lib/i18n/fr/contracts";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { Publisher } from "@/lib/legal/formalities/definition";
import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import type {
  PublisherOption,
  PublishingContractOption,
} from "@/lib/legal/formalities/party-actions";

const fr = { contracts: contractTexts, legalBulletin, legalFormalities };

// « À obtenir »: no contract chosen yet (JUR-25).
const TO_OBTAIN = "to_obtain";

/** A music publisher's detail: a structure picked in the Réseau, which fills
 * its name and IPI — one there as a label or producer only is pointed out
 * (retour d'Ibé du 02/11/2026); the creators it publishes (JUR-22) and the
 * contract that founds the link, or « à obtenir » (JUR-25). */
export function PublisherDetail({
  rowId,
  name,
  publisher,
  load,
  disabled,
  errors,
  creators,
  contracts,
  onChange,
  onRemove,
}: {
  rowId: string;
  name: string;
  publisher: Publisher;
  load: (fresh?: boolean) => Promise<PublisherOption[]>;
  disabled: boolean;
  errors?: DossierErrors["publishers"][number];
  // The bulletin's creators by position (from 1), named.
  creators: Array<{ position: number; name: string }>;
  contracts: PublishingContractOption[];
  onChange: (change: Partial<Publisher>) => void;
  onRemove: () => void;
}) {
  const t = fr.legalFormalities.publisher;
  // Picked here as a label or producer: said at once, before the check.
  const [picked, setPicked] = useState<boolean | null>(null);
  const represents = publisher.represents ?? [];
  const states = fr.contracts.states as Record<string, string>;
  return (
    <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2">
      <fieldset disabled={disabled} className="contents">
        <div className="flex flex-col gap-2 @xl:col-span-2">
          <PersonPickerField<PublisherOption>
            refName={`p-ref-${rowId}`}
            nameName={`p-picked-${rowId}`}
            legend={t.person}
            load={load}
            defaultRef={publisher.contact_id ?? null}
            defaultName={null}
            createRoles={["other"]}
            createKind="organization"
            refOfContact={(id) => id}
            onPick={(option, typed) => {
              setPicked(option?.notPublisher ?? false);
              onChange(
                option
                  ? { ...option.fill, contact_id: option.id }
                  : { name: typed, ipi: "", contact_id: undefined },
              );
            }}
          />
          {(picked || (picked === null && errors?.label)) && (
            <ToneCallout tone="warning">
              {errors?.label ?? t.labelWarning}
            </ToneCallout>
          )}
        </div>
      </fieldset>
      <Field
        name={`p-name-${rowId}`}
        label={t.name}
        aria-required
        value={publisher.name}
        disabled={disabled}
        error={errors?.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />
      <Field
        name={`p-ipi-${rowId}`}
        label={t.ipi}
        value={publisher.ipi}
        disabled={disabled}
        onChange={(e) => onChange({ ipi: e.target.value })}
      />
      <fieldset
        disabled={disabled}
        className="flex flex-col gap-2 @xl:col-span-2"
        aria-describedby={errors?.link ? `${rowId}-link-error` : undefined}
      >
        <legend className="mb-1.5 text-sm font-medium">{t.represents}</legend>
        {creators.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">{t.noCreator}</p>
        ) : (
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {creators.map((c) => (
              <label
                key={c.position}
                className="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  checked={represents.includes(c.position)}
                  aria-invalid={errors?.link ? true : undefined}
                  onChange={(e) =>
                    onChange({
                      represents: e.target.checked
                        ? [...represents, c.position].sort((a, b) => a - b)
                        : represents.filter((p) => p !== c.position),
                    })
                  }
                />
                {c.name || t.creatorAt(c.position)}
              </label>
            ))}
          </div>
        )}
        <FieldError id={`${rowId}-link-error`}>{errors?.link}</FieldError>
      </fieldset>
      <fieldset disabled={disabled} className="contents">
        <div className="@xl:col-span-2">
          <OptionSelect
            name={`p-contract-${rowId}`}
            label={fr.legalFormalities.fields.publishing_contract}
            items={{
              [TO_OBTAIN]: t.toObtain,
              ...Object.fromEntries(
                contracts.map((c) => [
                  c.id,
                  `${c.title} · ${states[c.status] ?? c.status}`,
                ]),
              ),
            }}
            defaultValue={publisher.contract_id ?? TO_OBTAIN}
            onValueChange={(v) =>
              onChange({ contract_id: v === TO_OBTAIN ? undefined : v })
            }
          />
        </div>
      </fieldset>
      {!disabled && (
        <div className="flex justify-end @xl:col-span-2">
          <Button
            size="sm"
            variant="outline"
            aria-label={fr.legalBulletin.people.remove(name)}
            onClick={onRemove}
          >
            <IconXmark aria-hidden />
            {fr.legalFormalities.creator.remove}
          </Button>
        </div>
      )}
    </div>
  );
}
