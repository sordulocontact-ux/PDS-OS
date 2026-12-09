import "server-only";

import { can, type Access } from "@/lib/auth/access";
import {
  isObjectiveStatus,
  type DealObjective,
  type ObjectiveStep,
} from "@/lib/deals/objective";
import {
  isClosedStage,
  NEGOTIATION_CALL_STAGES,
  type Deal,
  type DealStage,
} from "@/lib/deals/types";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { network } from "@/lib/i18n/fr/network";
import type { NetworkRole } from "@/lib/network/types";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// Read with the user's session: the database gives the negotiator the
// validated versions only (deal_objectives_select), the others to the
// objective's writers (the direction, the project's owner).

const SELECT =
  "id, number, status, pds_min, pds_max, advance_max_cents, credits, why, changes_reason, written_by, writer:people!deal_objectives_written_by_fkey(first_name, last_name), decider:people!deal_objectives_decided_by_fkey(first_name, last_name), parties:deal_objective_parties(contact_id, position, share_min, share_max, contact:network_contacts!deal_objective_parties_contact_same_org(name, roles))";

type Name = { first_name: string; last_name: string | null } | null;
type Row = {
  id: string;
  number: number;
  status: string;
  pds_min: number;
  pds_max: number;
  advance_max_cents: number | null;
  credits: string | null;
  why: string | null;
  changes_reason: string | null;
  written_by: string | null;
  writer: Name;
  decider: Name;
  parties: {
    contact_id: string;
    position: number;
    share_min: number;
    share_max: number;
    contact: { name: string; roles: string[] } | null;
  }[];
};

const nameOf = (n: Name) => (n ? personName(n.first_name, n.last_name) : null);

function objectiveOf(r: Row): DealObjective | null {
  if (!isObjectiveStatus(r.status)) return null;
  const writer = nameOf(r.writer);
  return {
    id: r.id,
    number: r.number,
    status: r.status,
    pds: { min: r.pds_min, max: r.pds_max },
    parties: [...r.parties]
      .sort((a, b) => a.position - b.position)
      .map((p) => ({
        contactId: p.contact_id,
        name: p.contact?.name ?? "",
        role:
          (p.contact?.roles ?? [])
            .map((role) => network.roles[role as NetworkRole] ?? role)
            .join(", ") || null,
        min: p.share_min,
        max: p.share_max,
      })),
    advanceMaxCents: r.advance_max_cents,
    credits: r.credits,
    why: r.why,
    writtenBy:
      writer && r.written_by ? { id: r.written_by, name: writer } : null,
    decidedBy: nameOf(r.decider),
    changesReason: r.changes_reason,
  };
}

/** The deal's versions the reader may see, the latest first. */
export async function loadDealObjectives(
  dealId: string,
): Promise<DealObjective[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deal_objectives")
    .select(SELECT)
    .eq("deal_id", dealId)
    .order("number", { ascending: false })
    .limit(20);
  if (error) console.error("loadDealObjectives:", error.message);
  return ((data ?? []) as Row[]).flatMap((r) => objectiveOf(r) ?? []);
}

// « Maintenant » asks for the objective before the negotiation's call
// (Ibé 30/11/2026), in the stages of the negotiation's call (« Caler le
// call », its negotiator's): a participation's deal may start « En négociation »
// before any call. Its writers change it until the accord.
const OBJECTIVE_STAGES: readonly DealStage[] = NEGOTIATION_CALL_STAGES;

/**
 * The objective's step for the reader, computed by code (never stored).
 * Its writer: the project's owner, else the direction when the project has
 * none (a deal without project); the direction may always write it. Null
 * for a deal that is not a music deal (the master's share).
 */
export async function loadObjectiveStep(
  access: Access,
  deal: Deal,
): Promise<ObjectiveStep | null> {
  if (deal.kind !== "music") return null;
  const versions = await loadDealObjectives(deal.id);
  const director = can(access, "validate");
  const writer = director || deal.ownsProject;
  const open = !isClosedStage(deal.stage);
  const latest = versions[0] ?? null;
  const inForce = versions.find((v) => v.status === "validated") ?? null;
  // The one expected to write it now: the project's owner, or the
  // direction for a deal no owner runs.
  const expected = deal.ownsProject || (director && !deal.projectHasOwner);
  const asks =
    open &&
    expected &&
    OBJECTIVE_STAGES.includes(deal.stage) &&
    (latest === null || latest.status === "changes_requested");
  const decides = open && director && latest?.status === "pending";
  const waits =
    open && !director && deal.ownsProject && latest?.status === "pending";
  return {
    current: writer ? latest : inForce,
    asks,
    decides,
    waits,
    canEdit: open && writer && OBJECTIVE_STAGES.includes(deal.stage),
    director,
    defaultCredits:
      deal.participationId && deal.artistName
        ? dealObjective.defaultCredits(deal.artistName)
        : "",
    artist: deal.artistName ?? dealObjective.artistFallback,
  };
}
