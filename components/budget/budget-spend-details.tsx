"use client";

import { useEffect, useState } from "react";

import { Field } from "@/components/auth/field";
import { SupplierField } from "@/components/budget/supplier-field";
import { VatField } from "@/components/budget/vat-field";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormSection } from "@/components/ui/form-section";
import { Label } from "@/components/ui/label";
import { SearchSelect } from "@/components/ui/search-select";
import { loadTaskMembers } from "@/lib/assistant/draft-record-actions";
import { budget } from "@/lib/i18n/fr/budget";

const fr = { budget };

export type SpendDetails = {
  // "" = not given.
  vat: string;
  supplierContactId: string;
  supplierName: string;
  dueOn: string;
  rebillable: boolean;
  validatorId: string;
};

/**
 * What the Finance needs of a spend (Ibé's ticket « Cockpit Finance »,
 * lot 3), on every spend form (project, artist, Finance): its VAT (the
 * amount stays HT, the TTC is said), its supplier, its due day, whether it
 * is rebilled (an expected income is then planned), who validated it.
 */
export function BudgetSpendDetails({
  value,
  amountCents,
  onChange,
}: {
  value: SpendDetails;
  // The HT typed above, to say the TTC.
  amountCents: number | null;
  onChange: (next: SpendDetails) => void;
}) {
  const t = fr.budget.spendDetails;
  const [members, setMembers] = useState<{ personId: string; name: string }[]>(
    [],
  );
  useEffect(() => {
    let live = true;
    loadTaskMembers()
      .then((list) => live && setMembers(list))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const set = (patch: Partial<SpendDetails>) =>
    onChange({ ...value, ...patch });

  return (
    <FormSection title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <VatField
          id="spend-vat"
          value={value.vat}
          amountCents={amountCents}
          onChange={(vat) => set({ vat })}
        />
        <Field
          name="spend-due-on"
          type="date"
          label={t.dueOn}
          value={value.dueOn}
          onChange={(e) => set({ dueOn: e.target.value })}
        />
      </div>
      <SupplierField
        contactId={value.supplierContactId}
        name={value.supplierName}
        onChange={({ contactId, name }) =>
          set({ supplierContactId: contactId, supplierName: name })
        }
      />
      <div className="grid gap-1.5">
        <Label htmlFor="spend-validator">{t.validator}</Label>
        <SearchSelect
          id="spend-validator"
          label={t.validator}
          options={{
            "": t.none,
            ...Object.fromEntries(members.map((m) => [m.personId, m.name])),
          }}
          value={value.validatorId}
          onChange={(validatorId) => set({ validatorId })}
          searchPlaceholder={t.search}
          emptyLabel={t.noMatch}
          fill
        />
      </div>
      <CheckboxField
        name="spend-rebillable"
        label={t.rebillable}
        hint={t.rebillableHint}
        checked={value.rebillable}
        onChange={(rebillable) => set({ rebillable })}
      />
    </FormSection>
  );
}
