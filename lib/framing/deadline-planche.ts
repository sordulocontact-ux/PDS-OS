// The Cadrage's imposed deadlines on the Planche (Sacha 04/12/2026: « en
// planche comme le marketing »). One lane, the release the Brief says
// (« Sortie le »): the Cadrage has one release date, a collective's other
// releases being deadlines of their own (« Sortie de Béton doux »), placed
// on it like the others. Computed by code from what the project records,
// never by a model (rule 6). Client-safe.
//
// Where a deadline goes:
// * said relative to each release (« J-21 de chaque sortie »): at its J-n;
// * a date, with the release date known: at its J-n from it — moved, its
//   date moves (a deadline keeps a date of its own);
// * a date without a release date: in « À dater », its date said on the
//   card (nothing to count from);
// * no date (« fin janvier »): in « À dater », what was said on the card.

import { deadlineName, deadlineWhenText } from "@/lib/framing/deadline-when";
import type { FramingKnowledge } from "@/lib/framing/knowledge";
import { addDays, dayOffset } from "@/lib/strategy/calendar";

export type PlancheDeadline = FramingKnowledge["deadlines"][number];

/** The kinds of a deadline (framing_deadlines.kind), each its icon. */
export const DEADLINE_KINDS = [
  "master_final",
  "delivery",
  "release",
  "promotion",
  "other",
] as const;
export type DeadlineKind = (typeof DEADLINE_KINDS)[number];
const kindOf = (kind: string): DeadlineKind =>
  (DEADLINE_KINDS as readonly string[]).includes(kind)
    ? (kind as DeadlineKind)
    : "other";

/** The one lane's key. */
export const DEADLINE_LANE = "release";

/** A deadline as a card of the board (components/ui/planche/model.ts). */
export type DeadlineCard = {
  key: string;
  name: string;
  type: string;
  lane: string;
  offset: number | null;
  movable: boolean;
  proposal: boolean;
  note?: string;
};

/** Each deadline as a card, against the release day (null: none yet). */
export function deadlineCards(
  deadlines: PlancheDeadline[],
  release: string | null,
): DeadlineCard[] {
  return deadlines.map((d) => {
    const offset =
      d.release_offset_days !== null
        ? d.release_offset_days
        : d.due_date && release
          ? dayOffset(d.due_date, release)
          : null;
    return {
      key: d.id,
      name: deadlineName(d),
      type: kindOf(d.kind),
      lane: DEADLINE_LANE,
      offset,
      // Its day changes on the axis; a vague one is dated in its panel.
      movable: offset !== null,
      proposal: d.review_status === "proposed",
      note: offset === null ? deadlineWhenText(d) : undefined,
    };
  });
}

/** What a move to the J-n `offset` writes: its delay from each release for
 * a relative one, else the date it now falls on. */
export function movedDeadline(
  d: PlancheDeadline,
  offset: number,
  release: string | null,
): { dueDate: string | null; offsetDays: number | null } | null {
  if (d.release_offset_days !== null)
    return { dueDate: null, offsetDays: offset };
  if (!release) return null;
  return { dueDate: addDays(release, offset), offsetDays: null };
}
