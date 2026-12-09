import "server-only";

import { tool } from "ai";
import { z } from "zod";

import type { NetworkListPeopleDraft } from "@/lib/assistant/draft-records";
import type { DraftChange } from "@/lib/assistant/drafts";
import { change, findNamed, rankByName } from "@/lib/assistant/propose/match";
import {
  proposalResult,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import { can } from "@/lib/auth/access";
import { assistantRecords } from "@/lib/i18n/fr/assistant-records";
import { getNetworkList, listNetworkListOptions } from "@/lib/network/lists";
import { networkListRoutes } from "@/lib/network/lists-types";
import { listNetworkContacts } from "@/lib/network/queries";

const fr = { assistantRecords };
const MAX_PEOPLE = 50;

/**
 * propose_network_list_people (manage_network; Sacha, 09/12/2026): people
 * added to a list of the Réseau, taken out of it, or moved to another one.
 * The list and the people are found by code, by their names: in the Réseau
 * to add, among the list's people otherwise. A name not found is said and
 * left aside; nobody is ever created. Nothing is written: the form of the
 * lists opens pre-filled.
 */
export function proposeNetworkListPeopleTool({ access }: ProposeContext) {
  return tool({
    description:
      "Prépare un changement des personnes d'une liste du Réseau qui existe déjà : en ajouter (« mets Yanis et Inès dans la liste Managers »), en retirer (« retire Samir de la liste Médias »), ou en déplacer vers une autre liste (« déplace Lou de Managers vers Managers chauds »). L'application retrouve la liste et les personnes par leurs noms. Pour une liste qui n'existe pas encore, utilise propose_network_list. N'enregistre RIEN : l'utilisateur relit les personnes et la liste dans le formulaire pré-rempli, puis valide lui-même.",
    inputSchema: z.object({
      action: z
        .enum(["add", "remove", "move"])
        .describe(
          "add : ajouter à la liste ; remove : retirer de la liste ; move : déplacer de la liste vers une autre",
        ),
      list: z
        .string()
        .max(120)
        .describe(
          "Nom de la liste concernée : celle où l'on ajoute, ou celle d'où les personnes sortent (remove, move)",
        ),
      toList: z
        .string()
        .max(120)
        .optional()
        .describe(
          "Pour move seulement : nom de la liste de destination, si elle est nommée",
        ),
      contacts: z
        .array(z.string().max(200))
        .min(1)
        .max(MAX_PEOPLE)
        .describe("Noms des personnes, tels que l'utilisateur les a écrits"),
    }),
    execute: async ({ action, list: listName, toList: toName, contacts }) => {
      const t = fr.assistantRecords;
      if (!access.organizationId || !can(access, "manage_network"))
        return { facts: [t.forbiddenNetwork], sources: [] };

      const [lists, network] = await Promise.all([
        listNetworkListOptions(),
        listNetworkContacts(false),
      ]);
      const warnings: string[] = [];
      const list = findNamed(lists, listName, (l) => l.name, warnings);
      if (!list)
        return {
          facts: [
            t.list.listNotFound(
              listName.trim(),
              lists.map((l) => `« ${l.name} »`).join(", "),
            ),
          ],
          sources: [],
        };

      // To add: anyone of the Réseau; otherwise the people of the list.
      const all = network ?? [];
      let pool = all;
      if (action !== "add") {
        const detail = await getNetworkList(list.id);
        const inList = new Set(detail?.members.map((m) => m.contactId));
        pool = all.filter((c) => inList.has(c.id));
      }
      const found = new Map<string, string>();
      const missing: string[] = [];
      for (const said of contacts) {
        if (!said.trim()) continue;
        const contact = findNamed(pool, said, (c) => c.name, warnings);
        if (contact) found.set(contact.id, contact.name);
        else if (
          action === "add" &&
          rankByName(pool, said, (c) => c.name).length > 1
        )
          warnings.push(t.list.ambiguous(said.trim()));
        else missing.push(said.trim());
      }
      if (missing.length > 0)
        warnings.push(
          action === "add"
            ? t.list.notFound(missing)
            : t.list.notInList(missing, list.name),
        );
      if (found.size === 0)
        return { facts: [...warnings, t.list.nobody], sources: [] };

      const others = lists.filter((l) => l.id !== list.id);
      const toList =
        action === "move" && toName?.trim()
          ? findNamed(others, toName, (l) => l.name, warnings)
          : null;
      if (action === "move" && toName?.trim() && !toList)
        warnings.push(t.list.toListNotFound(toName.trim()));

      const values: NetworkListPeopleDraft["values"] = {
        action,
        list: { id: list.id, name: list.name },
        toList: toList ? { id: toList.id, name: toList.name } : null,
        contacts: [...found].map(([id, name]) => ({ id, name })),
        lists,
      };
      const changes: DraftChange[] = [];
      change(changes, t.list.list, null, list.name);
      change(changes, t.list.toList, null, toList?.name);
      change(
        changes,
        t.list.contacts,
        null,
        values.contacts.map((c) => c.name).join(", "),
      );

      return proposalResult({
        draft: { kind: "networkListPeople", values },
        title: t.titles.listPeople[action](values.contacts.length, list.name),
        changes,
        warnings,
        source: { label: list.name, href: networkListRoutes.list(list.id) },
      });
    },
  });
}
