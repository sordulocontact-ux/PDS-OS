// What « Envoyer pour confirmation » needs (spec PDS of 15/12/2026, § 5 and
// § 8): exactly 100 %, and an e-mail address for every right holder outside
// the house (PDS Éditions is the team). A draft may lack them: they are said
// on its cards, then line by line when the sending is tried; the button is
// never disabled for them. Client-safe.

import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { pointsOf } from "@/lib/legal/splits/draft";
import { FULL, totalUnits } from "@/lib/legal/splits/shares";

const fr = { legalSplits };

export type Reach = "ok" | "noContact" | "noEmail";

type ReachLine = {
  house: boolean;
  contactId: string | null;
  // Whether the contact has an address the viewer may read; unknown (not
  // read) counts as reachable, the server checks it again.
  reachable?: boolean;
};

/** Whether a line's link can be e-mailed to its person. */
export function reachOf(line: ReachLine): Reach {
  if (line.house) return "ok";
  if (!line.contactId) return "noContact";
  return line.reachable === false ? "noEmail" : "ok";
}

/** A draft card's warning: its person cannot be sent the link yet. */
export function reachNote(line: ReachLine): string | null {
  const reach = reachOf(line);
  return reach === "ok" ? null : fr.legalSplits.send.note[reach];
}

/** One thing that stops the sending: its sentence, and what says which
 * gesture mends it. */
export type SendMiss = {
  kind: "total" | "noContact" | "noEmail";
  message: string;
  // The right holder; "" for the total.
  name: string;
  contactId: string | null;
};

/** What stops the sending, one per person (and the total first); empty when
 * it can go. */
export function sendMisses(
  lines: Array<ReachLine & { name: string; units: number }>,
): SendMiss[] {
  const t = fr.legalSplits.send;
  const total = totalUnits(lines.map((l) => l.units));
  const misses = new Map<string, SendMiss>();
  const add = (miss: SendMiss) => misses.set(miss.message, miss);
  const overall = (message: string) =>
    add({ kind: "total", message, name: "", contactId: null });
  if (total < FULL) overall(t.under(pointsOf(FULL - total)));
  if (total > FULL) overall(t.over(pointsOf(total - FULL)));
  for (const line of lines) {
    const kind = reachOf(line);
    if (kind === "ok") continue;
    const { name, contactId } = line;
    add({ kind, message: t[kind](name), name, contactId });
  }
  return [...misses.values()];
}

/** Whether a miss said by the server has been mended since, as far as the
 * lines on screen say (a line linked, an address now read). */
export function missMended(
  miss: SendMiss,
  lines: Array<ReachLine & { name: string }>,
): boolean {
  if (miss.kind === "noContact")
    return !lines.some((l) => !l.house && !l.contactId && l.name === miss.name);
  if (miss.kind === "noEmail")
    return lines.some((l) => l.contactId === miss.contactId && l.reachable);
  return false;
}
