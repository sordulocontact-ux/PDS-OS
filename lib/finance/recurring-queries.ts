import "server-only";

import {
  isRecurringFrequency,
  type RecurringCharge,
} from "@/lib/finance/recurring";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * The recurring charges of Finance
 * (20261130100101_finance_recurring_charges.sql), stopped ones included,
 * with the last due day already handed to a spend (the forecast starts
 * after it). Read with the session (RLS: read_finance); nothing for anyone
 * else.
 */
export async function loadRecurringCharges(
  supabase: Supabase,
): Promise<{ charges: RecurringCharge[]; error: boolean }> {
  const { data, error } = await supabase
    .from("finance_recurring_charges")
    .select(
      "id, label, amount_cents, vat_bp, cost_center_id, off_budget, supplier_contact_id, supplier_name, frequency, first_on, ends_on, autopaid, starts_generating_on, last_generated_on, contact:network_contacts!finance_recurring_charges_supplier_same_org(name)",
    )
    .order("label");
  if (error) console.error("loadRecurringCharges:", error.message);
  return {
    charges: (data ?? []).flatMap((r): RecurringCharge[] =>
      isRecurringFrequency(r.frequency)
        ? [
            {
              id: r.id,
              label: r.label,
              cents: Number(r.amount_cents),
              vatBp: r.vat_bp,
              target: r.cost_center_id
                ? { kind: "cost_center", id: r.cost_center_id }
                : { kind: "off_budget" },
              supplierContactId: r.supplier_contact_id,
              supplier: r.contact?.name ?? r.supplier_name,
              frequency: r.frequency,
              firstOn: r.first_on,
              endsOn: r.ends_on,
              autopaid: r.autopaid,
              startsGeneratingOn: r.starts_generating_on,
              lastGeneratedOn: r.last_generated_on,
            },
          ]
        : [],
    ),
    error: Boolean(error),
  };
}
