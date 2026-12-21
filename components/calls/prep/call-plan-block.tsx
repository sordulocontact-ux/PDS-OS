import {
  BlockFact,
  FactBlock,
  FactBlockRow,
  factBlockTitleClass,
} from "@/components/ui/fact-block";
import { Fold } from "@/components/ui/fold";
import { LinkPill } from "@/components/ui/link-pill";
import type { PrepPerson } from "@/lib/calls/prep/types";
import { callPrep } from "@/lib/i18n/fr/call-prep";

import { AttendeeChipList } from "./attendee-chip";

const fr = { callPrep };

/** The title above the form, its summary and the planned call. */
export const callBlockHeadingClass = factBlockTitleClass;

/**
 * A call in one block, the same before and after « Confirmer et inviter »
 * (Figma PDS OS 304:20801, screens 4 and 5): when and who organizes it, the
 * video link once it exists, the participants, then the agenda (folded on
 * its label, one point per line) beside the exchange's objective.
 */
export function CallPlanBlock({
  when,
  organizer,
  link,
  people,
  agenda,
  goal,
  join,
  bare = false,
}: {
  when: string;
  organizer: string | null;
  link?: string | null;
  // « Rejoindre » (JoinCallLink), in outline beside the link it opens
  // (Sacha 16/12/2026): the first gesture of a call in visio.
  join?: React.ReactNode;
  people: PrepPerson[];
  agenda: string[];
  goal?: string | null;
  // In a card (FactBlock `bare`).
  bare?: boolean;
}) {
  const t = fr.callPrep.planned;
  return (
    <FactBlock bare={bare}>
      <FactBlockRow>
        <BlockFact label={t.when}>{when}</BlockFact>
        {organizer && <BlockFact label={t.organizer}>{organizer}</BlockFact>}
      </FactBlockRow>
      {link && (
        <BlockFact label={t.link}>
          <div className="flex flex-wrap items-center gap-2.5">
            <LinkPill
              url={link}
              copyLabel={t.copy}
              copiedLabel={t.copied}
              open
            />
            {join}
          </div>
        </BlockFact>
      )}
      <BlockFact label={t.participants}>
        <AttendeeChipList people={people} />
      </BlockFact>
      <FactBlockRow>
        {agenda.length > 0 ? (
          // Folded on its own label by default: the call's facts and its
          // recorder stay in sight (Sacha 02/12/2026).
          <Fold
            variant="row"
            summary={
              <span className="text-caption text-[color:var(--text-secondary)]">
                {t.agenda}
              </span>
            }
          >
            <ol className="flex flex-col gap-2 text-body-md font-medium">
              {agenda.map((topic, i) => (
                <li key={`${i}-${topic}`}>{`${i + 1}. ${topic}`}</li>
              ))}
            </ol>
          </Fold>
        ) : (
          <BlockFact label={t.agenda}>—</BlockFact>
        )}
        {goal && <BlockFact label={fr.callPrep.goal}>{goal}</BlockFact>}
      </FactBlockRow>
    </FactBlock>
  );
}
