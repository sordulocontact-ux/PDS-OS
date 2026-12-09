import { IconOffice, IconUser } from "nucleo-sharp-essential";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import {
  DataTableIcon,
  DataTableLink,
  DataTableMedia,
} from "@/components/ui/data-table";
import { routes } from "@/lib/auth/redirects";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { ListContactManager } from "@/lib/network/list-follow-types";
import { rolesText, type NetworkContactRow } from "@/lib/network/types";

const fr = { networkLists };

/**
 * The person of a list's row: picture and name (its fiche), under it what
 * it does and, for an artist, « manager : <Nom> » opening the manager's
 * fiche (Ibé, 30/11/2026).
 */
export function FollowPersonCell({
  contact,
  manager,
}: {
  contact: NetworkContactRow;
  manager: ListContactManager | null;
}) {
  const roles = rolesText(contact.roles);
  return (
    <DataTableMedia
      visual={
        contact.pictureUrl ? (
          <Avatar
            name={contact.name}
            pictureUrl={contact.pictureUrl}
            className="size-9"
          />
        ) : (
          <DataTableIcon
            icon={contact.kind === "person" ? IconUser : IconOffice}
            className="size-9 justify-center"
          />
        )
      }
      title={
        <DataTableLink href={routes.networkContact(contact.id)}>
          {contact.name}
        </DataTableLink>
      }
      subtitle={
        roles || manager ? (
          <>
            {roles}
            {roles && manager && " · "}
            {manager && (
              // Above the row's stretched link (DataTableLink).
              <Link
                href={routes.networkContact(manager.id)}
                className="relative z-10 hover:underline"
              >
                {fr.networkLists.people.manager(manager.name)}
              </Link>
            )}
          </>
        ) : undefined
      }
    />
  );
}
