"use client";

import { SegmentedLinks } from "@/components/ui/segmented-control";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import {
  NETWORK_LIST_REPLIES,
  networkListRoutes,
  type NetworkListCounts,
  type NetworkListReply,
} from "@/lib/network/lists-types";
import { viewHref } from "@/lib/ui/view-href";

const fr = { networkLists };

/**
 * « Tous · À contacter · Contactés · Ont répondu » above a list's people
 * (Ibé, 30/11/2026), each with its count, kept in the URL (?suivi=): one
 * choice among a few, so the views' segments, not combinable chips.
 */
export function FollowFilter({
  listId,
  counts,
  current,
  params,
}: {
  listId: string;
  counts: NetworkListCounts;
  current: NetworkListReply | null;
  // The page's other filter (`?metier=`), kept by each segment.
  params?: Record<string, string | null>;
}) {
  const t = fr.networkLists.follow;
  const total = counts.to_contact + counts.contacted + counts.replied;
  const label = (text: string, count: number) => (
    <>
      {text} <span className="tabular-nums opacity-70">{count}</span>
    </>
  );
  return (
    <SegmentedLinks
      label={t.label}
      options={[
        {
          key: "all",
          label: label(t.all, total),
          href: viewHref(networkListRoutes.list(listId), { ...params }),
          current: current === null,
        },
        ...NETWORK_LIST_REPLIES.map((reply) => ({
          key: reply,
          label: label(t[reply], counts[reply]),
          href: viewHref(networkListRoutes.list(listId), {
            ...params,
            suivi: reply,
          }),
          current: current === reply,
        })),
      ]}
    />
  );
}
