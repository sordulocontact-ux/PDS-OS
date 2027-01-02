// What the sheet's rows read: the Brief's facts as the step loads them.
// Client-safe.

import type {
  BriefPerson,
  MasterBrief,
  UsualRates,
} from "@/lib/master-workflow/brief-types";
import type {
  NetworkEngineer,
  NetworkOther,
} from "@/lib/master-workflow/types";
import type { UsualRevisions } from "@/lib/master-workflow/usual-revisions";

export type BriefFactsProps = {
  projectId: string;
  canEdit: boolean;
  // Who changes the people: the owner, or the DG (corrections).
  peopleEditor: "owner" | "direction" | null;
  validatedRounds: { mix: boolean; mastering: boolean };
  engineersNeeded: { mix: boolean; mastering: boolean };
  canSeeBudget: boolean;
  brief: MasterBrief;
  engineers: NetworkEngineer[];
  others: NetworkOther[];
  members: BriefPerson[];
  canAddContact: boolean;
  validators: BriefPerson[];
  usualRevisions: UsualRevisions | null;
  // Each engineer's usual rates (Réseau), for those who see the budget.
  usualRates: Record<string, UsualRates>;
  // What the Distribution asks of the audio.
  distributionFormats: string | null;
};

/** A contact of the Réseau, or a member of PDS (in-house engineer). */
export function engineerOf(
  props: Pick<BriefFactsProps, "engineers" | "others" | "members">,
  id: string | null,
  personId: string | null = null,
) {
  return (
    props.engineers.find((e) => e.id === id) ??
    props.others.find((o) => o.id === id) ??
    (personId
      ? { name: props.members.find((m) => m.personId === personId)?.name ?? "" }
      : null)
  );
}
