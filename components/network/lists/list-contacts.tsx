"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useTransition } from "react";

import { ContactListButton } from "@/components/network/lists/contact-list-button";
import { FollowDealCell } from "@/components/network/lists/follow-deal-cell";
import { FollowFilter } from "@/components/network/lists/follow-filter";
import { FollowPersonCell } from "@/components/network/lists/follow-person-cell";
import { ListRoleFilter } from "@/components/network/lists/list-role-filter";
import { ListSelectionBar } from "@/components/network/lists/list-selection-bar";
import { ReplyToggle } from "@/components/network/lists/reply-toggle";
import { EmptyNote } from "@/components/shell/empty-state";
import {
  DataTable,
  DataTableActionsCell,
  DataTableActionsHead,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { RowActions } from "@/components/ui/row-actions";
import {
  RowSelection,
  SelectAllHead,
  SelectRowCell,
} from "@/components/ui/row-selection";
import { SearchableList } from "@/components/ui/searchable-list";
import { toast } from "@/components/ui/toast";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { records } from "@/lib/i18n/fr/records";
import { recipientOf } from "@/lib/network/list-contact";
import type {
  FollowAuthor,
  ListContactDeal,
  ListContactManager,
} from "@/lib/network/list-follow-types";
import { removeContactFromNetworkList } from "@/lib/network/lists-actions";
import {
  NETWORK_LIST_REPLIES,
  type NetworkListCounts,
  type NetworkListOption,
  type NetworkListReply,
} from "@/lib/network/lists-types";
import { filterParamOf } from "@/lib/ui/filter-options";
import {
  rolesText,
  type NetworkContactRow,
  type NetworkRole,
} from "@/lib/network/types";

const fr = { networkLists, records };

export type ListContact = NetworkContactRow & {
  reply: NetworkListReply;
  // Who contacted her, and when (none while « to contact »).
  by: FollowAuthor | null;
  at: string | null;
  // Her artist's manager, her deal (read with the viewer's session).
  manager: ListContactManager | null;
  deal: ListContactDeal | null;
};

/**
 * The people of a list (Ibé, 18/11/2026; a follow-up since 30/11/2026),
 * searched as typed and filtered by follow-up (`?suivi=`, `follow`): picture
 * and name (its fiche), what it does and her manager, how to reach it (only
 * what the viewer may read), her follow-up switched in one click with who
 * contacted her and when, her deal (`deals`: a column only when the viewer
 * reads deals and some of them are artists; `canCreateDeal`); « Contacter »
 * on a row still « À contacter » (`compose`) and « ⋯ » « Retirer de la
 * liste » for who keeps it up, who also ticks several people to move them
 * to another list or take them out together (`lists`, ListSelectionBar).
 */
export function ListContacts({
  listId,
  contacts,
  counts,
  follow,
  metiers,
  viewer,
  canWrite,
  lists,
  deals,
  compose,
}: {
  listId: string;
  // Already filtered by `follow`.
  contacts: ListContact[];
  counts: NetworkListCounts;
  follow: NetworkListReply | null;
  // The métiers its people hold, and those chosen (`?metier=`): the filter
  // shows when the list mixes several.
  metiers: { held: NetworkRole[]; current: NetworkRole[] };
  viewer: FollowAuthor;
  canWrite: boolean;
  // The lists the ticked people can move to (who keeps the list up).
  lists: NetworkListOption[] | null;
  deals: { canCreate: boolean } | null;
  // « Contacter » on a row, for who keeps the list up: how mails are signed.
  compose: { signature: string } | null;
}) {
  const t = fr.networkLists;
  const selection = fr.records.selection;
  const selects = canWrite && lists !== null;
  const table = (
    <SearchableList
      items={contacts}
      searchText={(c) => [c.name, rolesText(c.roles), c.parentName, c.city]}
      label={t.search.label}
      placeholder={t.search.placeholder}
      noResult={t.search.noResult}
      filters={
        <>
          <FollowFilter
            listId={listId}
            counts={counts}
            current={follow}
            params={{ metier: filterParamOf(metiers.current) }}
          />
          {metiers.held.length > 1 && (
            <ListRoleFilter
              listId={listId}
              roles={metiers.held}
              current={metiers.current}
              follow={follow}
            />
          )}
        </>
      }
      empty={<EmptyNote>{t.follow.empty[follow ?? "to_contact"]}</EmptyNote>}
    >
      {(visible) => (
        <DataTable>
          <DataTableHeader>
            {selects && <SelectAllHead label={selection.all} />}
            <DataTableHead>{t.people.name}</DataTableHead>
            <DataTableHead hideBelow="md">{t.people.contact}</DataTableHead>
            <DataTableHead fill={!deals}>{t.people.reply}</DataTableHead>
            {deals && (
              <DataTableHead hideBelow="sm" fill>
                {t.people.deal}
              </DataTableHead>
            )}
            {compose && (
              <DataTableHead hideBelow="sm">
                <span className="sr-only">{t.contact.button}</span>
              </DataTableHead>
            )}
            {canWrite && (
              <DataTableActionsHead label={fr.records.menu.column} />
            )}
          </DataTableHeader>
          <DataTableBody>
            {visible.map((contact) => (
              <DataTableRow key={contact.id}>
                {selects && (
                  <SelectRowCell
                    row={{ id: contact.id, name: contact.name }}
                    label={selection.row(contact.name)}
                  />
                )}
                <DataTableCell>
                  <FollowPersonCell
                    contact={contact}
                    manager={contact.manager}
                  />
                </DataTableCell>
                <DataTableCell hideBelow="md">
                  {contact.email ??
                    contact.phone ??
                    (contact.tiktok ? `@${contact.tiktok}` : EMPTY_CELL)}
                </DataTableCell>
                <DataTableCell
                  fill={!deals}
                  sort={NETWORK_LIST_REPLIES.indexOf(contact.reply)}
                >
                  <ReplyToggle
                    listId={listId}
                    contactId={contact.id}
                    name={contact.name}
                    reply={contact.reply}
                    by={contact.by}
                    at={contact.at}
                    viewer={viewer}
                    canChange={canWrite}
                  />
                </DataTableCell>
                {deals && (
                  <DataTableCell hideBelow="sm" fill>
                    <FollowDealCell
                      deal={contact.deal}
                      createFor={
                        deals.canCreate &&
                        contact.reply === "replied" &&
                        contact.roles.includes("artist") &&
                        !contact.deal
                          ? contact.artistId
                          : null
                      }
                    />
                  </DataTableCell>
                )}
                {compose && (
                  <DataTableCell hideBelow="sm" className="text-right">
                    {contact.reply === "to_contact" && (
                      <ContactListButton
                        row
                        listId={listId}
                        recipients={[recipientOf(contact)]}
                        signature={compose.signature}
                      />
                    )}
                  </DataTableCell>
                )}
                {canWrite && (
                  <DataTableActionsCell>
                    <RemoveAction listId={listId} contact={contact} />
                  </DataTableActionsCell>
                )}
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </SearchableList>
  );
  return selects ? (
    <RowSelection>
      {table}
      <ListSelectionBar listId={listId} lists={lists} />
    </RowSelection>
  ) : (
    table
  );
}

// At once: added back as easily, and its fiche is untouched.
function RemoveAction({
  listId,
  contact,
}: {
  listId: string;
  contact: ListContact;
}) {
  const t = fr.networkLists.people;
  const [, startTransition] = useTransition();
  return (
    <RowActions
      label={t.menu(contact.name)}
      reveal
      actions={[
        {
          key: "remove",
          label: t.remove,
          icon: IconXmark,
          onSelect: () =>
            startTransition(async () => {
              const result = await removeContactFromNetworkList({
                listId,
                contactId: contact.id,
              });
              if (!result.ok) return void toast.error(result.error);
              toast.success(t.removed);
            }),
        },
      ]}
    />
  );
}
