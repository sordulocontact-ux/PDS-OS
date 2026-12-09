import { Field } from "@/components/auth/field";
import { OptionSelect } from "@/components/projects/option-select";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import type { Equipment } from "@/lib/production/preprod/types";
import type { NetworkOption } from "@/lib/production/sheet";

const fr = { productionPreprod };

const t = fr.productionPreprod.equipment;

/** The rental rows of an equipment line, as its table lists them: supplier
 * (a Réseau contact, else a name), then the rental period. The price, the
 * deposit and the return terms are elsewhere in the form. */
export function EquipmentRentalFields({
  id,
  item,
  contacts,
}: {
  id: string;
  item: Equipment | null;
  contacts: NetworkOption[];
}) {
  return (
    <>
      <OptionSelect
        id={`${id}-supplier`}
        name="supplierContactId"
        label={t.fields.supplier}
        items={{
          none: t.supplierNone,
          ...Object.fromEntries(contacts.map((c) => [c.id, c.name])),
        }}
        defaultValue={item?.supplierContactId ?? "none"}
      />
      <Field
        id={`${id}-supplier-name`}
        name="supplierName"
        label={t.fields.supplierName}
        maxLength={200}
        defaultValue={item?.supplierContactId ? "" : (item?.supplierName ?? "")}
      />
      <Field
        id={`${id}-start`}
        name="periodStart"
        type="date"
        label={t.fields.periodStart}
        defaultValue={item?.periodStart ?? ""}
      />
      <Field
        id={`${id}-end`}
        name="periodEnd"
        type="date"
        label={t.fields.periodEnd}
        defaultValue={item?.periodEnd ?? ""}
      />
    </>
  );
}
