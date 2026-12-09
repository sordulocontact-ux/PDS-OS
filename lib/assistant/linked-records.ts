import "server-only";

import type { UIMessage } from "ai";

import { linksOf, type LinkGroup, type PoLink } from "@/lib/assistant/links";
import { assistant } from "@/lib/i18n/fr/assistant";
import { deals as dealsFr } from "@/lib/i18n/fr/deals";
import { createClient } from "@/lib/supabase/server";
import { formatShortDay } from "@/lib/utils/day";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Named = { id: string; name: string };

// Each kind's name, read by id with the member's session: RLS decides what
// they may link, an invisible or unknown id gives nothing.
async function namesOf(
  db: Supabase,
  group: LinkGroup,
  ids: string[],
): Promise<Named[]> {
  switch (group) {
    case "project": {
      const { data } = await db
        .from("projects")
        .select("id, title")
        .in("id", ids);
      return (data ?? []).map((r) => ({ id: r.id, name: r.title }));
    }
    case "artist": {
      const { data } = await db
        .from("artists")
        .select("id, name")
        .in("id", ids);
      return data ?? [];
    }
    case "master": {
      const { data } = await db
        .from("masters")
        .select("id, title")
        .in("id", ids);
      return (data ?? []).map((r) => ({ id: r.id, name: r.title }));
    }
    case "contact": {
      const { data } = await db
        .from("network_contacts")
        .select("id, name")
        .in("id", ids);
      return data ?? [];
    }
    case "contract": {
      const { data } = await db
        .from("contracts")
        .select("id, title")
        .in("id", ids);
      return (data ?? []).map((r) => ({ id: r.id, name: r.title }));
    }
    case "deal": {
      const { data } = await db
        .from("deals")
        .select("id, kind, artist:artists!deals_artist_same_org!inner(name)")
        .in("id", ids);
      return (data ?? []).map((r) => ({
        id: r.id,
        name: [
          r.artist?.name,
          dealsFr.kinds[r.kind as keyof typeof dealsFr.kinds],
        ]
          .filter(Boolean)
          .join(" · "),
      }));
    }
    case "call": {
      const { data } = await db.from("calls").select("id, title").in("id", ids);
      return (data ?? []).map((r) => ({ id: r.id, name: r.title }));
    }
    case "session": {
      const { data } = await db
        .from("master_sessions")
        .select("id, studio, engineer, session_date")
        .in("id", ids);
      return (data ?? []).map((r) => ({
        id: r.id,
        name: [
          r.studio || r.engineer,
          r.session_date ? formatShortDay(r.session_date) : null,
        ]
          .filter(Boolean)
          .join(" · "),
      }));
    }
  }
}

/** One line per linked record the member may see, written by code. */
async function describe(db: Supabase, links: PoLink[]): Promise<string[]> {
  const t = assistant.links;
  const groups = [...new Set(links.map((l) => l.group))];
  const found = await Promise.all(
    groups.map(async (group) => ({
      group,
      named: await namesOf(
        db,
        group,
        links.filter((l) => l.group === group).map((l) => l.id),
      ),
    })),
  );
  return links.flatMap((link) => {
    const named = found
      .find((f) => f.group === link.group)
      ?.named.find((n) => n.id === link.id);
    return named ? [t.record(t.kinds[link.group], named.name, link.id)] : [];
  });
}

/**
 * The turns for the model, each question followed by what it links (the
 * « + » and « @ » of PO's box): names read again here, never the browser's
 * labels. Given as a part of the member's own turn, as data
 * (CLAUDE.md rule 4), so PO knows which records « ce projet », « lui »,
 * « ce contrat » mean and can read them with its tools.
 */
export async function withLinkedRecords(
  db: Supabase,
  messages: UIMessage[],
): Promise<UIMessage[]> {
  return Promise.all(
    messages.map(async (message) => {
      const links = message.role === "user" ? linksOf(message.metadata) : [];
      if (links.length === 0) return message;
      const lines = await describe(db, links);
      if (lines.length === 0) return message;
      return {
        ...message,
        parts: [
          ...message.parts,
          { type: "text" as const, text: assistant.links.context(lines) },
        ],
      };
    }),
  );
}
