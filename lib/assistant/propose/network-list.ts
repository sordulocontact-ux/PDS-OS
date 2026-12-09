import "server-only";

import { tool } from "ai";
import { z } from "zod";

import type { NetworkListDraft } from "@/lib/assistant/draft-records";
import type { DraftChange } from "@/lib/assistant/drafts";
import { change, findNamed, rankByName } from "@/lib/assistant/propose/match";
import {
  proposalResult,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import { can } from "@/lib/auth/access";
import { assistantRecords } from "@/lib/i18n/fr/assistant-records";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { networkListRoutes } from "@/lib/network/lists-types";
import { listNetworkContacts } from "@/lib/network/queries";

const fr = { assistantRecords, networkLists };
const MAX_PEOPLE = 50;

/**
 * propose_network_list (manage_network): a new list of the Réseau, in the
 * « Nouvelle liste » form. The people are found in the Réseau by their
 * names, by code; a name not found is said and never created.
 */
export function proposeNetworkListTool({ access }: ProposeContext) {
  return tool({
    description:
      "Prépare une nouvelle liste de personnes du Réseau (« crée une liste avec Yanis, Inès et Samir », une note collée du type « Managers à relancer : … ») : un nom de liste et les noms des personnes, retrouvées par l'application dans le Réseau. Ne crée jamais un contact absent du Réseau (il est signalé). N'enregistre RIEN : l'utilisateur relit le formulaire « Nouvelle liste » pré-rempli, retire des personnes si besoin, choisit de partager ou non, puis enregistre lui-même.",
    inputSchema: z.object({
      name: z
        .string()
        .max(120)
        .optional()
        .describe("Nom de la liste, repris de la demande ou de la note"),
      contacts: z
        .array(z.string().max(200))
        .max(MAX_PEOPLE)
        .describe(
          "Noms des personnes du Réseau à mettre dans la liste, tels que l'utilisateur les a écrits",
        ),
    }),
    execute: async ({ name, contacts }) => {
      const t = fr.assistantRecords;
      if (!access.organizationId || !can(access, "manage_network"))
        return { facts: [t.forbiddenNetwork], sources: [] };

      const all = (await listNetworkContacts(false)) ?? [];
      const warnings: string[] = [];
      const missing: string[] = [];
      const found = new Map<string, string>();
      for (const said of contacts) {
        if (!said.trim()) continue;
        const contact = findNamed(all, said, (c) => c.name, warnings);
        if (contact) {
          found.set(contact.id, contact.name);
        } else if (rankByName(all, said, (c) => c.name).length > 1) {
          warnings.push(t.list.ambiguous(said.trim()));
        } else {
          missing.push(said.trim());
        }
      }
      if (missing.length > 0) warnings.push(t.list.notFound(missing));
      if (found.size === 0) warnings.push(t.list.empty);

      const values: NetworkListDraft["values"] = {
        name: name?.trim() ?? "",
        contacts: [...found].map(([id, contactName]) => ({
          id,
          name: contactName,
        })),
      };
      const changes: DraftChange[] = [];
      change(changes, t.list.name, null, values.name);
      change(
        changes,
        t.list.contacts,
        null,
        values.contacts.map((c) => c.name).join(", "),
      );

      return proposalResult({
        draft: { kind: "networkList", values },
        title: t.titles.createList(values.name),
        changes,
        warnings,
        source: { label: fr.networkLists.title, href: networkListRoutes.lists },
      });
    },
  });
}
