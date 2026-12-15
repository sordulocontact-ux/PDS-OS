import { networkListIconOf } from "@/components/network/lists/list-icons";
import { AvatarStack, FolderTile } from "@/components/ui/folder-tile";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import { networkListRoutes } from "@/lib/network/lists-types";
import type { NetworkListItem } from "@/lib/network/lists-types";
import type { NetworkContactRow } from "@/lib/network/types";

const fr = { networkFolders };

/** A list of the Réseau as a folder: its people, and where the follow-up
 * stands in three segments (replied, contacted, still to contact). */
export function ListTile({
  list,
  contacts,
}: {
  list: NetworkListItem;
  contacts: Map<string, NetworkContactRow>;
}) {
  const t = fr.networkFolders.lists;
  const { to_contact, contacted, replied } = list.counts;
  const total = to_contact + contacted + replied;
  const faces = list.contactIds
    .map((id) => contacts.get(id))
    .filter((c): c is NetworkContactRow => c !== undefined);
  const state =
    total === 0
      ? t.nobody
      : to_contact > 0
        ? `${t.people(total)} · ${t.toContact(to_contact)}`
        : `${t.people(total)} · ${t.replied(replied, total)}`;
  return (
    <FolderTile
      href={networkListRoutes.list(list.id)}
      icon={networkListIconOf(list.look.icon)}
      image={list.look.imageUrl}
      name={list.name}
      meta={state}
      faces={<AvatarStack people={faces} />}
      footer={
        total > 0 && (
          <span
            aria-hidden
            className="flex h-1 gap-0.5 overflow-hidden rounded-pill bg-[var(--surface-sunken)]"
          >
            <i
              className="bg-[var(--tone-success-dot)]"
              style={{ flexGrow: replied }}
            />
            <i
              className="bg-[var(--tone-info-fg)]"
              style={{ flexGrow: contacted }}
            />
            <i
              className="bg-[var(--border-hover)]"
              style={{ flexGrow: to_contact }}
            />
          </span>
        )
      }
    />
  );
}
