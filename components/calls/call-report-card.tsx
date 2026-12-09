import { MeetingLineRow } from "@/components/calls/meeting/meeting-line";
import { PageSection } from "@/components/shell/page-section";
import type { MeetingData } from "@/lib/calls/meeting/types";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/**
 * « Points à trancher » of a call: the open questions PO filed from it, each
 * with its sentence and what became of it in the step. Its decisions and
 * actions are in « Décisions et actions » (CallOutcomes), never listed twice
 * (Sacha 04/12/2026); nothing open, no card.
 */
export function CallOpenPoints({ meeting }: { meeting: MeetingData }) {
  const open = meeting.lines.filter((line) => line.kind === "arbitrate");
  if (open.length === 0) return null;
  return (
    <PageSection id="call-report" title={fr.calls.page.openPoints.title} card>
      <ul className="flex flex-col">
        {open.map((line) => (
          <MeetingLineRow key={line.id} line={line} kind={false} />
        ))}
      </ul>
    </PageSection>
  );
}
