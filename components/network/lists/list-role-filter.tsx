"use client";

import { UrlFilters } from "@/components/ui/url-filters";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import {
  networkListRoutes,
  type NetworkListReply,
} from "@/lib/network/lists-types";
import type { NetworkRole } from "@/lib/network/types";

const fr = { networkFolders };

/**
 * « Métier » over a list's people (Ibé, 09/12/2026), for a list that mixes
 * several: the métiers its people hold, kept in the URL (`?metier=`) with
 * the follow-up filter (`?suivi=`).
 */
export function ListRoleFilter({
  listId,
  roles,
  current,
  follow,
}: {
  listId: string;
  // The métiers someone of the list holds.
  roles: NetworkRole[];
  current: NetworkRole[];
  follow: NetworkListReply | null;
}) {
  const t = fr.networkFolders;
  return (
    <UrlFilters
      path={networkListRoutes.list(listId)}
      params={{ suivi: follow }}
      groups={[
        {
          key: "metier",
          label: t.filter.metierLabel,
          allLabel: t.filter.allMetiers,
          options: roles.map((role) => ({ value: role, label: t.roles[role] })),
          current,
        },
      ]}
    />
  );
}
