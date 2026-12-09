// The Distribution's frieze in four points (audit du 04/12/2026, decided by
// Sacha on 05/12/2026): Dossier · Dépôt · En ligne · Clôture, the four
// groups its seven steps already have (`group`). The seven steps stay in
// the code, their pages and addresses too; a point reads its steps: done
// when all are, open when one is, its link the open one's (else the
// first), the viewer's when an open one waits for them. Client-safe.

import { OPEN_STATUSES, type JourneyStep } from "@/lib/ui/journey";

export type FriezePoints = { points: JourneyStep[]; open: string };

export function distributionPoints(
  steps: readonly JourneyStep[],
  shownKey: string | null,
): FriezePoints {
  const groups: string[] = [];
  for (const s of steps) {
    const g = s.group ?? s.title;
    if (!groups.includes(g)) groups.push(g);
  }
  const points = groups.map((g): JourneyStep => {
    const own = steps.filter((s) => (s.group ?? s.title) === g);
    const open = own.find((s) => OPEN_STATUSES.includes(s.status));
    const mine = own.find(
      (s) => OPEN_STATUSES.includes(s.status) && s.actor?.viewer,
    );
    const lead = mine ?? open ?? own[0];
    const status = own.every((s) => s.status === "done")
      ? "done"
      : open
        ? open.status
        : lead.status;
    return { ...lead, key: g, title: g, status };
  });
  const shown = steps.find((s) => s.key === shownKey);
  return { points, open: shown?.group ?? shown?.title ?? groups[0] ?? "" };
}
