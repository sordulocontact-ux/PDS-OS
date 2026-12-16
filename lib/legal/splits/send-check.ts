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

/** What stops the sending, one sentence per line (and the total first);
 * empty when it can go. */
export function sendMisses(
  lines: Array<ReachLine & { name: string; units: number }>,
): string[] {
  const t = fr.legalSplits.send;
  const total = totalUnits(lines.map((l) => l.units));
  const misses: string[] = [];
  if (total < FULL) misses.push(t.under(pointsOf(FULL - total)));
  if (total > FULL) misses.push(t.over(pointsOf(total - FULL)));
  for (const line of lines) {
    const reach = reachOf(line);
    if (reach !== "ok") misses.push(t[reach](line.name));
  }
  return misses;
}
