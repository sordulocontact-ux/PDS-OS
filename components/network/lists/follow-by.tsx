import { Avatar } from "@/components/ui/avatar";
import { Timestamp } from "@/components/ui/timestamp";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { FollowAuthor } from "@/lib/network/list-follow-types";

const fr = { networkLists };

/**
 * Under a person's state in a list: who contacted her and when (Ibé,
 * 30/11/2026): the author's small avatar, « Vous » or the first name, the
 * day. Nothing while she is « À contacter ».
 */
export function FollowBy({
  by,
  at,
}: {
  by: FollowAuthor | null;
  at: string | null;
}) {
  if (!by && !at) return null;
  const t = fr.networkLists;
  return (
    <span
      className="flex items-center gap-1.5 text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-secondary)]"
      title={by ? t.follow.byTitle(by.you ? t.you : by.first) : undefined}
    >
      {by && (
        <Avatar
          name={by.name}
          pictureUrl={null}
          className="size-5 text-[length:var(--type-micro)]"
        />
      )}
      {by && <span>{by.you ? t.you : by.first}</span>}
      {by && at && <span aria-hidden>·</span>}
      {at && <Timestamp iso={at} show="day" className="tabular-nums" />}
    </span>
  );
}
