"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { Field } from "@/components/auth/field";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { Button } from "@/components/ui/button";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { Creator } from "@/lib/legal/formalities/definition";
import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import type { CreatorOption } from "@/lib/legal/formalities/party-actions";

import { RoleSelect } from "./role-select";

const fr = { legalBulletin, legalFormalities };

const EMPTY_IDENTITY = {
  last_name: "",
  first_name: "",
  pseudonym: "",
  ipi: "",
};

/** A participant's detail: picked in the Réseau (the title's credited
 * people first), which fills their identity, IPI and roles from what PDS OS
 * knows, each one correctable (retour d'Ibé du 02/11/2026). */
export function CreatorDetail({
  rowId,
  name,
  creator,
  load,
  disabled,
  errors,
  onChange,
  onRemove,
}: {
  rowId: string;
  name: string;
  creator: Creator;
  load: (fresh?: boolean) => Promise<CreatorOption[]>;
  disabled: boolean;
  errors?: DossierErrors["creators"][number];
  onChange: (change: Partial<Creator>) => void;
  onRemove: () => void;
}) {
  const t = fr.legalFormalities.creator;
  return (
    <div className="grid grid-cols-1 gap-4 @xl:grid-cols-6">
      <fieldset disabled={disabled} className="contents">
        <div className="@xl:col-span-6">
          <PersonPickerField<CreatorOption>
            // Remounted when PDS OS fills the main artist's fiche.
            key={creator.contact_id ?? "none"}
            refName={`c-ref-${rowId}`}
            nameName={`c-name-${rowId}`}
            legend={t.person}
            load={load}
            defaultRef={creator.contact_id ?? null}
            defaultName={null}
            createRoles={["songwriter"]}
            refOfContact={(id) => id}
            onPick={(option, picked) =>
              onChange(
                option
                  ? {
                      ...option.fill,
                      roles: creator.roles.length
                        ? creator.roles
                        : option.fill.roles,
                      contact_id: option.id,
                    }
                  : // A name only, or the choice undone: nothing of the
                    // previous person is kept.
                    {
                      ...EMPTY_IDENTITY,
                      last_name: picked,
                      contact_id: undefined,
                    },
              )
            }
          />
        </div>
      </fieldset>
      <div className="@xl:col-span-2">
        <Field
          name={`c-last-${rowId}`}
          label={t.lastName}
          aria-required
          value={creator.last_name}
          disabled={disabled}
          error={errors?.last_name}
          onChange={(e) => onChange({ last_name: e.target.value })}
        />
      </div>
      <div className="@xl:col-span-2">
        <Field
          name={`c-first-${rowId}`}
          label={t.firstName}
          value={creator.first_name}
          disabled={disabled}
          error={errors?.first_name}
          onChange={(e) => onChange({ first_name: e.target.value })}
        />
      </div>
      <div className="@xl:col-span-2">
        <Field
          name={`c-pseudo-${rowId}`}
          label={t.pseudonym}
          value={creator.pseudonym}
          disabled={disabled}
          onChange={(e) => onChange({ pseudonym: e.target.value })}
        />
      </div>
      {!creator.performer_only && (
        <div className="@xl:col-span-3">
          <Field
            name={`c-ipi-${rowId}`}
            label={t.ipi}
            value={creator.ipi}
            disabled={disabled}
            onChange={(e) => onChange({ ipi: e.target.value })}
          />
        </div>
      )}
      <div className="@xl:col-span-3">
        <RoleSelect
          id={`c-roles-${rowId}`}
          label={fr.legalFormalities.roles.legend}
          creator={creator}
          disabled={disabled}
          error={errors?.roles}
          onChange={onChange}
        />
      </div>
      {!disabled && (
        <div className="flex justify-end @xl:col-span-6">
          <Button
            size="sm"
            variant="outline"
            aria-label={fr.legalBulletin.people.remove(name)}
            onClick={onRemove}
          >
            <IconXmark aria-hidden />
            {t.remove}
          </Button>
        </div>
      )}
    </div>
  );
}
