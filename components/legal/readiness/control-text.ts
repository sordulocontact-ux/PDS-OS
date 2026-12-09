import { legalReadiness } from "@/lib/i18n/fr/legal-readiness";
import type { ReadinessControl } from "@/lib/legal/readiness/controls";
import { lowerFirst } from "@/lib/ui/journey";

const fr = { legalReadiness };
const t = fr.legalReadiness;

/** A control of « Prêt pour la sortie » in the words of its card (proto
 * validé le 07/12/2026): the viewer's gesture, whom it waits for, else
 * where it stands. Pure. */
export function controlLine(
  c: ReadinessControl,
  viewer: string | null,
): { text: string; mine: boolean } {
  if (c.status === "waived" && c.waiver)
    return {
      text: t.waiver.by(c.waiver.by, c.waiver.at, c.waiver.reason),
      mine: false,
    };
  if (c.status === "open" && c.next) {
    if (c.responsible && c.responsible === viewer)
      return { text: t.mine(c.next), mine: true };
    if (c.responsible)
      return {
        text: t.waitFor(c.responsible, lowerFirst(c.next)),
        mine: false,
      };
  }
  return { text: c.reason, mine: false };
}
