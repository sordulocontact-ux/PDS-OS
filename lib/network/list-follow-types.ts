// What a list's follow-up page shows beside each person (Ibé, 30/11/2026):
// shared by the server (lib/network/list-follow.ts) and the client.
// Client-safe.

import type { Deal } from "@/lib/deals/types";
import type { NetworkKind } from "@/lib/network/types";

/** Who contacted a person: the viewer (« Vous ») or a colleague by first name. */
export type FollowAuthor = { you: boolean; name: string; first: string };

/** The deal a list row shows: its stage, its page. */
export type ListContactDeal = Pick<
  Deal,
  "id" | "stage" | "agreementStatus" | "outcome"
>;

/** The manager of an artist, a contact of the Réseau, with what « Contacter »
 * writes to (his address: only when the viewer may read it). */
export type ListContactManager = {
  id: string;
  name: string;
  kind: NetworkKind;
  pictureUrl: string | null;
  email: string | null;
};
