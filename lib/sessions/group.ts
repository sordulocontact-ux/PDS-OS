// « Grouper » on the sessions list (Sacha, 08/12/2026): none (the flat
// table), by state or by month. Pure and client-safe; the state is the one
// the code computes (lib/sessions/state.ts), never stored.

import type { SessionState } from "@/lib/sessions/state";
import type { StudioSessionRow } from "@/lib/sessions/types";

export const SESSION_GROUPS = ["none", "state", "month"] as const;
export type SessionGroup = (typeof SESSION_GROUPS)[number];

// What the address says (?grouper=etat | mois); nothing = flat.
const URL_VALUE = { none: null, state: "etat", month: "mois" } as const;

export const sessionGroupParam = (group: SessionGroup): string | null =>
  URL_VALUE[group];

export function sessionGroupOf(value: unknown): SessionGroup {
  return SESSION_GROUPS.find((group) => URL_VALUE[group] === value) ?? "none";
}

// The « État » headings go from what asks for something to what is over.
const STATE_ORDER: readonly SessionState[] = [
  "toReport",
  "ongoing",
  "planned",
  "done",
  "cancelled",
];

export type SessionGroupBlock = {
  key: string;
  label: string;
  rows: StudioSessionRow[];
};

const monthName = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** « Décembre 2026 » from "2026-12". */
function monthLabel(key: string): string {
  const text = monthName.format(new Date(`${key}-01T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The rows under their headings, empty groups left out. By state: the fixed
 * order above. By month: the order the rows come in, or, once the table is
 * sorted on its date, that direction (« Date à fixer » last then, as the
 * sort leaves empty cells last).
 */
export function groupSessions(
  rows: StudioSessionRow[],
  by: Exclude<SessionGroup, "none">,
  labels: { states: Record<SessionState, string>; noDate: string },
  dateSort: "ascending" | "descending" | null = null,
): SessionGroupBlock[] {
  if (by === "state")
    return STATE_ORDER.map((state) => ({
      key: state,
      label: labels.states[state],
      rows: rows.filter((row) => row.state === state),
    })).filter((group) => group.rows.length > 0);

  const groups: SessionGroupBlock[] = [];
  for (const row of rows) {
    const key = row.date ? row.date.slice(0, 7) : "none";
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = {
        key,
        label: row.date ? monthLabel(key) : labels.noDate,
        rows: [],
      };
      groups.push(group);
    }
    group.rows.push(row);
  }
  if (!dateSort) return groups;
  const sign = dateSort === "ascending" ? 1 : -1;
  return groups.toSorted((a, b) => {
    if (a.key === "none" || b.key === "none")
      return a.key === b.key ? 0 : a.key === "none" ? 1 : -1;
    return sign * a.key.localeCompare(b.key);
  });
}
