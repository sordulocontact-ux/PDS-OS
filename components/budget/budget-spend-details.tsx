"use client";

import { useEffect, useState } from "react";

import { SupplierField } from "@/components/budget/supplier-field";
import { VatField } from "@/components/budget/vat-field";
import { FormRow, FormRowInput } from "@/components/ui/form-row";
import { SearchSelect } from "@/components/ui/search-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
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

  // Rows of the spend's form, in its sheet's order (30/11/2026): no
  // « Facturation » block of its own any more.
  return (
    <>
      <VatField
        id="spend-vat"
        value={value.vat}
        amountCents={amountCents}
        onChange={(vat) => set({ vat })}
      />
      <FormRowInput
        id="spend-due-on"
        name="spend-due-on"
        type="date"
        label={t.dueOn}
        value={value.dueOn}
        onChange={(e) => set({ dueOn: e.target.value })}
      />
      <SupplierField
        contactId={value.supplierContactId}
        name={value.supplierName}
        onChange={({ contactId, name }) =>
          set({ supplierContactId: contactId, supplierName: name })
        }
      />
      <FormRow label={t.validator} htmlFor="spend-validator">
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
      </FormRow>
      <FormRow label={t.rebillable}>
        <SegmentedControl
          aria-label={t.rebillable}
          className="self-start"
          options={[
            { value: "no", label: t.rebillableChoices.no },
            { value: "yes", label: t.rebillableChoices.yes },
          ]}
          value={value.rebillable ? "yes" : "no"}
          onChange={(choice) => set({ rebillable: choice === "yes" })}
        />
      </FormRow>
    </>
  );
}
