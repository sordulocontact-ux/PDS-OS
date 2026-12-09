import { z } from "zod";

import { routes } from "@/lib/auth/redirects";
import type { SearchHit } from "@/lib/search/types";

/**
 * What PDS OS records a question to PO can link (the « + » and « @ » of its
 * box, Sacha 01/12/2026, after Accordee): the ⌘K's records. Only the kind
 * and the id travel; the server reads the names again with the member's
 * session (lib/assistant/linked-records.ts), so a label typed or forged in
 * the browser never reaches the model.
 */
export const LINK_GROUPS = [
  "project",
  "artist",
  "master",
  "contact",
  "contract",
  "deal",
  "call",
  "session",
] as const;

export type LinkGroup = (typeof LINK_GROUPS)[number];

/** A record linked to a question; `label` is for the screen only. */
export type PoLink = { group: LinkGroup; id: string; label: string };

export const MAX_LINKS = 6;

export const linkSchema = z.object({
  group: z.enum(LINK_GROUPS),
  id: z.uuid(),
  label: z.string().max(200),
});

/** A question's links, kept in its message's metadata. */
export const linksMetadataSchema = z.object({
  links: z.array(linkSchema).max(MAX_LINKS),
});

/** The links a message carries, or none. */
export function linksOf(metadata: unknown): PoLink[] {
  const parsed = linksMetadataSchema.safeParse(metadata);
  return parsed.success ? parsed.data.links : [];
}

const isLinkGroup = (group: string): group is LinkGroup =>
  (LINK_GROUPS as readonly string[]).includes(group);

/** A ⌘K hit as a link (its id is « group:uuid »), or null for a page. */
export function linkOfHit(hit: SearchHit): PoLink | null {
  if (!isLinkGroup(hit.group)) return null;
  const id = hit.id.slice(hit.group.length + 1);
  return z.uuid().safeParse(id).success
    ? { group: hit.group, id, label: hit.label }
    : null;
}

export function linkHref(link: PoLink): string {
  switch (link.group) {
    case "project":
      return routes.project(link.id);
    case "artist":
      return routes.artist(link.id);
    case "master":
      return routes.master(link.id);
    case "contact":
      return routes.networkContact(link.id);
    case "contract":
      return routes.contract(link.id);
    case "deal":
      return routes.deal(link.id);
    case "call":
      return routes.call(link.id);
    case "session":
      return routes.session(link.id);
  }
}
