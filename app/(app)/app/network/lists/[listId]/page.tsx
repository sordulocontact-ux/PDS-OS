import { IconUnorderedList } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { AddPeopleButton } from "@/components/network/lists/add-people-button";
import { ListActions } from "@/components/network/lists/list-actions";
import {
  ListContacts,
  type ListContact,
} from "@/components/network/lists/list-contacts";
import { EmptyState } from "@/components/shell/empty-state";
import { SectionFrame } from "@/components/shell/section-frame";
import { StatusBadge } from "@/components/ui/status-badge";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { memberSenderOf, memberSignature } from "@/lib/mailbox/send-as-member";
import { recipientOf } from "@/lib/network/list-contact";
import { loadArtistManagers, loadListDeals } from "@/lib/network/list-follow";
import type { FollowAuthor } from "@/lib/network/list-follow-types";
import { getNetworkList, listNetworkListOptions } from "@/lib/network/lists";
import {
  asFollowFilter,
  countNetworkListReplies,
  networkListRoutes,
} from "@/lib/network/lists-types";
import { listNetworkContacts } from "@/lib/network/queries";
import { NETWORK_ROLES, networkRolesOf, rolesText } from "@/lib/network/types";
import { personName } from "@/lib/projects/types";
import { networkListStateTone } from "@/lib/ui/state-tones";
import { filterValues } from "@/lib/ui/filter-options";
import { allInOrder } from "@/lib/utils/parallel";

// « Contacter » sends one e-mail per person (50 at most) from a server
// action of this page: it may take a while.
export const maxDuration = 120;

export async function generateMetadata({
  params,
}: PageProps<"/app/network/lists/[listId]">) {
  const { listId } = await params;
  const list = await getNetworkList(listId);
  return {
    title: `${list?.name ?? fr.network.lists.title} · ${fr.app.name}`,
  };
}

/**
 * A list of the Réseau (Ibé, 18/11/2026): its name and state, its people
 * by name with their reply. Its author, and the team once it is shared,
 * keep it up (who manages the Réseau); the direction validates a shared
 * list; who creates projects makes one from its artists of the Catalogue.
 * The people are read from the Réseau with the viewer's session: a private
 * contact's coordinates stay hidden; an archived contact is not shown.
 */
export default async function NetworkListPage({
  params,
  searchParams,
}: PageProps<"/app/network/lists/[listId]">) {
  const [{ listId }, query] = await Promise.all([params, searchParams]);
  const follow = asFollowFilter(
    Array.isArray(query.suivi) ? query.suivi[0] : query.suivi,
  );
  // The métiers asked for (`?metier=`): any of them.
  const metiers = networkRolesOf(filterValues(query.metier));
  const [access, list, network] = await allInOrder([
    requireApproved(),
    getNetworkList(listId),
    listNetworkContacts(false),
  ]);
  // The layout answered 404 already; a list deleted meanwhile reads empty.
  if (!list) return null;
  const t = fr.network.lists;
  const manages = can(access, "manage_network");
  const author = list.owner.personId === access.personId;
  const rights = {
    people: manages && (author || list.shared),
    author: manages && author,
    validate: can(access, "validate") && list.shared,
  };
  const byId = new Map((network ?? []).map((c) => [c.id, c]));
  const live = list.members.flatMap((m) => {
    const contact = byId.get(m.contactId);
    return contact ? [{ contact, member: m }] : [];
  });
  const counts = countNetworkListReplies(live.map((r) => r.member.reply));
  // What the page reads beside the list, with the viewer's session: the
  // managers of its artists (empty unless the viewer reads the artists'
  // contacts) and the deals (a column only when she reads some).
  const artists = live.filter((r) => r.contact.roles.includes("artist"));
  const [managers, dealData, lists] = await Promise.all([
    loadArtistManagers(
      artists.flatMap((r) => (r.contact.artistId ? [r.contact.artistId] : [])),
    ),
    artists.length > 0
      ? loadListDeals(
          access,
          artists.map((r) => r.contact),
        )
      : null,
    // « Déplacer » the ticked people: the lists the viewer keeps up.
    rights.people ? listNetworkListOptions() : null,
  ]);
  const showDeals =
    dealData !== null && (dealData.byContact.size > 0 || dealData.canCreate);
  const viewer: FollowAuthor = {
    you: true,
    name: personName(access.firstName, access.lastName),
    first: access.firstName ?? "",
  };
  const followAuthor = (m: {
    contactedBy: { personId: string; name: string } | null;
  }) =>
    m.contactedBy
      ? {
          you: m.contactedBy.personId === access.personId,
          name: m.contactedBy.name,
          first: m.contactedBy.name.split(" ")[0] ?? m.contactedBy.name,
        }
      : null;
  const everyone: ListContact[] = live
    .map(({ contact, member }) => {
      const managerId = contact.artistId
        ? managers.get(contact.artistId)
        : undefined;
      const manager = managerId ? byId.get(managerId) : undefined;
      return {
        ...contact,
        reply: member.reply,
        by: followAuthor(member),
        at: member.contactedAt,
        manager: manager
          ? {
              id: manager.id,
              name: manager.name,
              kind: manager.kind,
              pictureUrl: manager.pictureUrl,
              email: manager.email,
            }
          : null,
        deal: dealData?.byContact.get(contact.id) ?? null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const contacts = everyone.filter(
    (c) =>
      (!follow || c.reply === follow) &&
      (metiers.length === 0 || c.roles.some((r) => metiers.includes(r))),
  );
  // The métiers its people hold, in the order of the Réseau's.
  const held = NETWORK_ROLES.filter((role) =>
    everyone.some((c) => c.roles.includes(role)),
  );
  const people = rights.people
    ? {
        options: (network ?? []).map((c) => ({
          id: c.id,
          label: c.name,
          detail: rolesText(c.roles) || undefined,
        })),
        inList: list.members.map((m) => m.contactId),
      }
    : null;
  // « Contacter »: for who keeps the list up, signed with her name.
  const sender = rights.people ? memberSenderOf(access) : null;
  const compose = sender ? { signature: memberSignature(sender) } : null;
  const contact = compose
    ? {
        ...compose,
        recipients: everyone
          .filter((c) => c.reply === "to_contact")
          .map(recipientOf),
      }
    : null;
  const createProjectHref =
    can(access, "create_projects") &&
    everyone.some((c) => c.artistId || c.roles.includes("artist"))
      ? networkListRoutes.project(list.id)
      : null;

  return (
    <SectionFrame
      list={false}
      className="max-w-5xl"
      parent={[
        { label: fr.shell.nav.network, href: routes.network },
        { label: t.title, href: networkListRoutes.lists },
      ]}
      switcher={{ kind: "list", id: list.id }}
      title={list.name}
      badge={
        <StatusBadge tone={networkListStateTone[list.state]}>
          {t.states[list.state]}
        </StatusBadge>
      }
      action={
        <ListActions
          list={list}
          rights={rights}
          people={everyone.length > 0 ? people : null}
          createProjectHref={createProjectHref}
          contact={contact}
        />
      }
    >
      {!network ? (
        <FormMessage kind="error">{t.loadError}</FormMessage>
      ) : everyone.length === 0 ? (
        <EmptyState
          icon={IconUnorderedList}
          title={t.empty.people.title}
          body={people ? t.empty.people.body : t.empty.people.readOnly}
          action={
            people ? (
              <AddPeopleButton
                listId={list.id}
                listName={list.name}
                options={people.options}
                inList={people.inList}
              />
            ) : null
          }
        />
      ) : (
        <ListContacts
          listId={list.id}
          contacts={contacts}
          counts={counts}
          follow={follow}
          metiers={{ held, current: metiers }}
          viewer={viewer}
          canWrite={rights.people}
          lists={lists}
          deals={showDeals ? { canCreate: dealData.canCreate } : null}
          compose={contact && contact.recipients.length > 0 ? compose : null}
        />
      )}
    </SectionFrame>
  );
}
