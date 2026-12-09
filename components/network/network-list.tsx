"use client";

import { useState } from "react";

import { NetworkTable } from "@/components/network/network-table";
import { SearchableList } from "@/components/ui/searchable-list";
import type { RecordRights } from "@/lib/archive/types";
import type { NetworkListOption } from "@/lib/network/lists-types";
import { network } from "@/lib/i18n/fr/network";
import { rolesText, type NetworkContactRow } from "@/lib/network/types";

const fr = { network };

// The network with an instant search on name, roles, organization, city,
// e-mail, TikTok handle and projects.
export function NetworkList({
  contacts,
  projects,
  rights,
  lists = null,
  filters,
  empty,
  folders,
  searchLabel,
}: {
  contacts: NetworkContactRow[];
  projects: Record<string, string[]>;
  rights: RecordRights;
  // « Ajouter à une liste » on the ticked people (NetworkTable).
  lists?: NetworkListOption[] | null;
  // The page's filters, beside the search; what stands for no row at all.
  filters?: React.ReactNode;
  empty?: React.ReactNode;
  // The entry's folders, shown in place of the table while the search is
  // empty: typing searches the whole network (Ibé, 30/11/2026).
  folders?: React.ReactNode;
  // Names the search when it differs from the table's (the entry's).
  searchLabel?: string;
}) {
  const t = fr.network.search;
  const [typed, setTyped] = useState("");
  return (
    <SearchableList
      items={contacts}
      searchText={(c) => [
        c.name,
        rolesText(c.roles),
        c.parentName,
        c.city,
        c.email,
        c.tiktok,
        ...(projects[c.id] ?? []),
      ]}
      label={searchLabel ?? t.label}
      placeholder={t.placeholder}
      noResult={t.noResult}
      filters={filters}
      empty={empty}
      onQueryChange={folders ? setTyped : undefined}
    >
      {(visible) =>
        folders && !typed ? (
          folders
        ) : (
          <NetworkTable
            contacts={visible}
            projects={projects}
            rights={rights}
            lists={lists}
          />
        )
      }
    </SearchableList>
  );
}
