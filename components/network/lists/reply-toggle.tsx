"use client";

import { IconCheck } from "nucleo-sharp-essential";
import { useMemo, useOptimistic, useTransition } from "react";

import { FollowBy } from "@/components/network/lists/follow-by";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { FollowAuthor } from "@/lib/network/list-follow-types";
import { setNetworkListReply } from "@/lib/network/lists-actions";
import {
  nextNetworkListReply,
  type NetworkListReply,
} from "@/lib/network/lists-types";
import { networkListReplyTone } from "@/lib/ui/state-tones";

const fr = { networkLists };

type Follow = {
  reply: NetworkListReply;
  by: FollowAuthor | null;
  at: string | null;
};

// What the database writes (set_network_list_reply), shown at once: back to
// « to contact » forgets the contact; contacted from « to contact » is by
// the viewer, now; replied keeps who contacted.
function follow(
  current: Follow,
  change: { reply: NetworkListReply; at: string; viewer: FollowAuthor },
): Follow {
  if (change.reply === "to_contact")
    return { reply: change.reply, by: null, at: null };
  if (current.reply === "to_contact")
    return {
      reply: change.reply,
      by: change.viewer,
      at: change.at,
    };
  return { ...current, reply: change.reply };
}

/**
 * A person's follow-up in a list (Ibé's hourglass and green tick): its
 * badge, which switches in one click for who keeps the list up (shown at
 * once, put back if the database refuses), and under it who contacted her
 * and when. A change offers « Annuler » when it loses nothing. Read only
 * otherwise.
 */
export function ReplyToggle({
  listId,
  contactId,
  name,
  reply,
  by,
  at,
  viewer,
  canChange,
}: {
  listId: string;
  contactId: string;
  name: string;
  reply: NetworkListReply;
  by: FollowAuthor | null;
  at: string | null;
  // The viewer, shown as the author of a contact made now.
  viewer: FollowAuthor;
  canChange: boolean;
}) {
  const t = fr.networkLists;
  const stored = useMemo<Follow>(() => ({ reply, by, at }), [reply, by, at]);
  const [shown, setShown] = useOptimistic(stored, follow);
  const [, startTransition] = useTransition();
  const badge = (
    <StatusBadge
      tone={networkListReplyTone[shown.reply]}
      dot={shown.reply === "to_contact"}
    >
      {shown.reply === "replied" && (
        <IconCheck aria-hidden className="size-3.5" />
      )}
      {t.replies[shown.reply]}
    </StatusBadge>
  );
  const next = nextNetworkListReply(shown.reply);

  const change = (
    to: NetworkListReply,
    from: NetworkListReply,
    undoable = true,
  ) =>
    startTransition(async () => {
      setShown({ reply: to, at: new Date().toISOString(), viewer });
      const result = await setNetworkListReply({
        listId,
        contactId,
        reply: to,
      });
      if (!result.ok) return void toast.error(result.error);
      // Back from « replied » to « to contact » forgets who contacted: not
      // offered, putting « replied » back would not restore it.
      if (undoable && from !== "replied")
        toast.success(result.done, {
          action: {
            label: t.follow.undo,
            onClick: () => change(from, to, false),
          },
        });
    });

  return (
    <div className="flex flex-col items-start gap-1">
      {canChange ? (
        <button
          type="button"
          // Above the row's stretched link (DataTableLink).
          className="relative z-10 cursor-pointer rounded-pill outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={t.replyToggle(name, t.replies[next])}
          title={t.replyToggle(name, t.replies[next])}
          onClick={() => change(next, shown.reply)}
        >
          {badge}
        </button>
      ) : (
        badge
      )}
      <FollowBy by={shown.by} at={shown.at} />
    </div>
  );
}
