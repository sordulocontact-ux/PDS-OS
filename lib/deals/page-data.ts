import "server-only";

import type { DealCallFormData } from "@/components/deals/deal-call-button";
import { nextRoundHourInput } from "@/lib/calls/format";
import { loadCallContacts } from "@/lib/calls/invite";
import { loadCallGuests } from "@/lib/deals/call-guests";
import { dealCallTitle, dealCallTopics } from "@/lib/deals/call-prep";
import { dealName } from "@/lib/deals/names";
import { withSlots } from "@/lib/deals/negotiation-call";
import type { DealTerm } from "@/lib/deals/terms";
import type { Deal } from "@/lib/deals/types";
import { googleMeetConfigured } from "@/lib/integrations/google-calendar";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// What a deal's page reads besides the deal (app/(app)/app/deals/[dealId]):
// moved out of the page to keep it short.

/** The members who negotiate, for whoever may assign the deal. */
export async function negotiatorsFor(canAssign: boolean) {
  if (!canAssign) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("list_deal_negotiators");
  return Object.fromEntries(
    (data ?? []).map((n) => [
      n.person_id,
      personName(n.first_name, n.last_name),
    ]),
  );
}

/** What « Préparer un call » needs, for whoever writes the deal (BIZ 6). */
export async function callFormFor(
  deal: Deal,
  terms: DealTerm[],
  me: string | null,
): Promise<DealCallFormData | null> {
  if (!deal.canWrite) return null;
  return {
    dealId: deal.id,
    title: dealCallTitle(dealName(deal)),
    contacts: await loadCallContacts(),
    guests: await loadCallGuests({
      dealId: deal.id,
      participationId: deal.participationId,
      artistId: deal.artistId,
      counterpartId: deal.counterpartId,
    }),
    googleMeet: googleMeetConfigured(),
    defaultOccurredAt: nextRoundHourInput(new Date()),
    topics: dealCallTopics(deal, terms),
    negotiator: deal.assignee,
    // His free slots when someone else plans the call (the direction).
    slots:
      deal.assignee && deal.assignee.id !== me
        ? await withSlots([deal.assignee])
        : [],
  };
}

/** How many memos a deal has (RLS: whoever reads the deal). */
export async function countDealMemos(dealId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("deal_memos")
    .select("id", { count: "exact", head: true })
    .eq("deal_id", dealId);
  return count ?? 0;
}
