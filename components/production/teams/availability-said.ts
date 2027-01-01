import { formatDateTime } from "@/lib/calls/format";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import type { ProductionAssignment } from "@/lib/production/sheet";

const t = productionNeeds.availability;

/** Who said whether the person is there, and when (in a tooltip). */
export function availabilitySaid(a: ProductionAssignment): string | undefined {
  if (!a.availabilitySetAt) return undefined;
  const at = formatDateTime(a.availabilitySetAt);
  return a.availabilitySetBy ? t.setBy(a.availabilitySetBy, at) : t.setAt(at);
}
