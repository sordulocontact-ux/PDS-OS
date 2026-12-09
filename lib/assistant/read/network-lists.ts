import "server-only";

import { tool } from "ai";
import { z } from "zod";

import { formatDay } from "@/lib/assistant/facts";
import { matchByName } from "@/lib/assistant/fuzzy-name";
import {
  capped,
  readFailed,
  type ReadResult,
} from "@/lib/assistant/read/target";
import type { Source } from "@/lib/assistant/sources";
import { assistantReadNetwork } from "@/lib/i18n/fr/assistant-read-network";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { getNetworkList, listNetworkLists } from "@/lib/network/lists";
import {
  countNetworkListReplies,
  NETWORK_LIST_REPLIES,
  networkListRoutes,
  type NetworkListDetail,
  type NetworkListItem,
} from "@/lib/network/lists-types";
import { listNetworkContacts } from "@/lib/network/queries";

const fr = { assistantReadNetwork, networkLists };
const t = fr.assistantReadNetwork;
const MAX_LISTS = 15;
const MAX_PEOPLE = 40;
// Past this many lists holding a contact, only the first are read.
const MAX_CONTACT_LISTS = 8;

const source = (list: { id: string; name: string }): Source => ({
  label: list.name,
  href: networkListRoutes.list(list.id),
});

function summary(list: NetworkListItem): string {
  const { counts } = list;
  return t.list(
    list.name,
    fr.networkLists.states[list.state],
    list.owner.name,
    list.contactIds.length,
    counts.to_contact,
    counts.contacted,
    counts.replied,
  );
}

type Named = Map<string, string>;

/** The people of one list as sentences, with the follow-up of each. Only
 * names and follow-up: never coordinates. A contact the viewer cannot read
 * (archived) is left out, as on the page. */
function memberFacts(
  detail: NetworkListDetail,
  names: Named,
  reply: (typeof NETWORK_LIST_REPLIES)[number] | undefined,
) {
  const live = detail.members.filter((m) => names.has(m.contactId));
  const counts = countNetworkListReplies(live.map((m) => m.reply));
  const kept = reply ? live.filter((m) => m.reply === reply) : live;
  const sorted = [...kept].sort((a, b) =>
    (names.get(a.contactId) ?? "").localeCompare(
      names.get(b.contactId) ?? "",
      "fr",
    ),
  );
  return {
    counts,
    total: live.length,
    kept: sorted.length,
    lines: sorted
      .slice(0, MAX_PEOPLE)
      .map((m) =>
        t.person(
          names.get(m.contactId) ?? "",
          fr.networkLists.replies[m.reply],
          m.contactedBy?.name || null,
          m.contactedAt ? formatDay(m.contactedAt) : null,
        ),
      ),
  };
}

/** PO's reading of the lists of the Réseau (Ibé, 04/12/2026), on the loaders
 * of their pages with the viewer's session (RLS): states and counts are
 * computed by code. */
export function networkListsTool() {
  return tool({
    description:
      "Lit les listes de personnes du Réseau et le suivi de chaque personne : À contacter, Contacté (par qui, quand), A répondu. Sans paramètre : les listes (nom, état Pour moi / À valider / Validée, nombre de personnes par suivi). Avec `list` : les personnes de cette liste, filtrables par `reply`. Avec `contact` : dans quelles listes est cette personne ou organisation, et son suivi (qui l'a contactée, quand). À appeler pour « quelles sont mes listes ? », « qui n'a pas encore été contacté dans PDS MIC 5 ? », « qui a contacté Fleetzy et quand ? », « qui a répondu ? ». Ne donne jamais de coordonnées.",
    inputSchema: z.object({
      list: z.string().max(120).optional().describe("Nom de la liste"),
      contact: z
        .string()
        .max(200)
        .optional()
        .describe("Nom d'un contact du Réseau"),
      reply: z
        .enum(NETWORK_LIST_REPLIES)
        .optional()
        .describe(
          "to_contact = pas encore contacté, contacted = contacté sans réponse, replied = a répondu",
        ),
    }),
    execute: async ({ list, contact, reply }): Promise<ReadResult> => {
      try {
        const { lists, error } = await listNetworkLists();
        if (error) return readFailed();
        if (lists.length === 0) return { facts: [t.noLists], sources: [] };

        const overview = (lead: string[]): ReadResult => {
          const shown = lists.slice(0, MAX_LISTS);
          return {
            facts: [
              ...lead,
              t.count(lists.length),
              ...capped(lists.length, shown.length),
              ...shown.map(summary),
            ],
            sources: shown.map(source),
          };
        };

        if (contact?.trim()) return await byContact(lists, contact);
        if (!list?.trim()) return overview([]);

        const found = matchByName(lists, list, (l) => l.name);
        if (!found) return overview([t.listNotFound(list.trim())]);
        const [detail, contacts] = await Promise.all([
          getNetworkList(found.id),
          listNetworkContacts(false),
        ]);
        if (!detail || !contacts) return readFailed();
        const names = new Map(contacts.map((c) => [c.id, c.name]));
        const people = memberFacts(detail, names, reply);
        return {
          facts: [
            summary({ ...found, counts: people.counts }),
            ...(reply
              ? [t.filtered(fr.networkLists.replies[reply], people.kept)]
              : []),
            ...capped(people.kept, people.lines.length),
            ...people.lines,
          ],
          sources: [source(found)],
        };
      } catch {
        return readFailed();
      }
    },
  });
}

/** The lists holding one contact, with her follow-up in each. */
async function byContact(
  lists: NetworkListItem[],
  contact: string,
): Promise<ReadResult> {
  const contacts = await listNetworkContacts(false);
  if (!contacts) return readFailed();
  const person = matchByName(contacts, contact, (c) => c.name);
  if (!person)
    return { facts: [t.contactNotFound(contact.trim())], sources: [] };
  const holding = lists.filter((l) => l.contactIds.includes(person.id));
  if (holding.length === 0)
    return { facts: [t.notInAnyList(person.name)], sources: [] };
  const names = new Map([[person.id, person.name]]);
  const details = await Promise.all(
    holding.slice(0, MAX_CONTACT_LISTS).map((l) => getNetworkList(l.id)),
  );
  const facts = details.flatMap((d) => {
    const member = d?.members.find((m) => m.contactId === person.id);
    if (!d || !member) return [];
    return [
      t.inList(
        d.name,
        t.person(
          names.get(person.id) ?? "",
          fr.networkLists.replies[member.reply],
          member.contactedBy?.name || null,
          member.contactedAt ? formatDay(member.contactedAt) : null,
        ),
      ),
    ];
  });
  return {
    facts,
    sources: holding.slice(0, MAX_CONTACT_LISTS).map(source),
  };
}
