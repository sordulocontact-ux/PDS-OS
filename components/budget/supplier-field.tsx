"use client";

import { FormRow } from "@/components/ui/form-row";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { budget } from "@/lib/i18n/fr/budget";
import { listNetworkForRole } from "@/lib/network/role-people-actions";

const fr = { budget };

// Who usually invoices the label: listed first, the rest of the Réseau after.
const SUPPLIER_ROLES = ["company", "studio", "agency", "other"];

/** The supplier of a spend, picked in the Réseau (never typed free): a
 * contact id, or a name kept alone as a last resort. */
export function SupplierField({
  contactId,
  name,
  onChange,
}: {
  contactId: string;
  name: string;
  onChange: (next: { contactId: string; name: string }) => void;
}) {
  const loadSuppliers = usePickerLoad(() => listNetworkForRole(SUPPLIER_ROLES));
  return (
    <FormRow label={fr.budget.spendDetails.supplier}>
      <PersonPickerField
        hideLegend
        refName="supplierContactId"
        nameName="supplierName"
        legend={fr.budget.spendDetails.supplier}
        load={loadSuppliers}
        defaultRef={contactId || null}
        defaultName={contactId ? null : name || null}
        createRoles={["company"]}
        createKind="organization"
        refOfContact={(id) => id}
        onPick={(option, picked) =>
          onChange({ contactId: option?.id ?? "", name: picked })
        }
      />
    </FormRow>
  );
}
