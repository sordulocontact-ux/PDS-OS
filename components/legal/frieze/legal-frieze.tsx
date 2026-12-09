import { StepFrieze } from "@/components/ui/step-frieze";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { LegalPoint, LegalPointKey } from "@/lib/legal/points";

const fr = { legalCollective };

/** The points of « Projet » or of a son as a frieze (proto
 * « juridique-par-son », Proposition), each a link to its view, the open
 * one ringed, the one that waits for the viewer named in blue. Nothing for
 * a single point: its view says it all. */
export function LegalFrieze({
  points,
  open,
}: {
  points: LegalPoint[];
  open: LegalPointKey | null;
}) {
  if (points.length < 2) return null;
  const t = fr.legalCollective.frieze;
  return (
    <StepFrieze
      label={t.label}
      doneLabel={t.reached}
      open={open ?? undefined}
      // Five points at most, every name kept on a phone (audit, G15).
      fit
      steps={points.map((point) => ({
        key: point.key,
        label: point.label,
        state: point.state,
        href: point.href,
        mine: point.mine,
        short: t.short[point.key],
      }))}
    />
  );
}
