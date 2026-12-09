import "server-only";

import { getServerEnv } from "@/lib/env";
import type { createAdminClient } from "@/lib/supabase/admin";

type Admin = NonNullable<ReturnType<typeof createAdminClient>>;

/** A message just copied from PO's Inbox: who sent it, and when. */
export type ReceivedFrom = { address: string | null; at: Date | null };

/**
 * An answer to « Contacter » (ticket « Réseau en dossiers », decision 7):
 * each new message of PO's Inbox, copied by the cron (lib/mailbox/sync.ts,
 * service role), marks « replied » every person of a list the app wrote to
 * at its sender's address before it (mark_network_list_replies). Only the
 * sender's address and the date count, never the message's content; PO's
 * own address and the members' are skipped. A failure is only logged,
 * without any address, and never stops the copy.
 */
export async function markNetworkListReplies(
  supabase: Admin,
  organizationId: string,
  received: ReceivedFrom[],
  members: Map<string, string>,
): Promise<number> {
  try {
    return await mark(supabase, organizationId, received, members);
  } catch (err) {
    console.error(
      "markNetworkListReplies:",
      err instanceof Error ? err.name : "unknown",
    );
    return 0;
  }
}

async function mark(
  supabase: Admin,
  organizationId: string,
  received: ReceivedFrom[],
  members: Map<string, string>,
): Promise<number> {
  const po = getServerEnv().EMAIL_SMTP_USER?.trim().toLowerCase() ?? null;
  // Each address once, at its latest message.
  const latest = new Map<string, Date>();
  for (const { address, at } of received) {
    const from = address?.trim().toLowerCase();
    if (!from || from === po || members.has(from)) continue;
    const when = at && !Number.isNaN(at.getTime()) ? at : new Date();
    const known = latest.get(from);
    if (!known || known < when) latest.set(from, when);
  }
  let marked = 0;
  for (const [address, at] of latest) {
    const { data, error } = await supabase.rpc("mark_network_list_replies", {
      p_organization_id: organizationId,
      p_address: address,
      p_received_at: at.toISOString(),
    });
    // One address refused never stops the others.
    if (error) console.error("markNetworkListReplies:", error.code);
    else marked += data ?? 0;
  }
  return marked;
}
