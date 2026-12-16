import "server-only";

import { timeInParis, todayInParis } from "@/lib/insights/dates";
import { PROJECT_SCOPE } from "@/lib/legal/title-groups";
import { scopePoints } from "@/lib/legal/points";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import type { DealSchedule } from "@/lib/projects/deal-schedule";
import {
  declarationStep,
  type TitleStepLink,
  type TitleSteps,
} from "@/lib/projects/title-lines-steps-rules";
import { SESSION_STATUSES } from "@/lib/catalog/master/rules";
import { sessionStateOf } from "@/lib/sessions/state";
import { createClient } from "@/lib/supabase/server";

/**
 * What a collective's five steps read besides the recap (title-lines-steps-
 * rules.ts), with the viewer's session: each title's studio session to come
 * (master_session_titles, its master's sessions, planned or under way, the
 * earliest first; « Son » before its source) and, with `legal` (manage_legal
 * and a Juridique), each title's Déclaration from the Juridique's own points
 * (legalTitleLayout, memoised per request). `schedule`: the PDS MIC's
 * deadlines, read by the page. One query and one cached layout.
 */
export async function loadTitleSteps(input: {
  projectId: string;
  titles: ReadonlyArray<{
    id: string;
    status: string;
    master: { id: string } | null;
  }>;
  legal: boolean;
  schedule: DealSchedule | null;
}): Promise<TitleSteps> {
  const live = input.titles.filter((t) => t.status !== "abandoned");
  const masterIds = live.flatMap((t) => (t.master ? [t.master.id] : []));
  const supabase = await createClient();
  const [links, layout] = await Promise.all([
    masterIds.length
      ? supabase
          .from("master_session_titles")
          .select(
            "master_id, master_sessions!inner(status, session_date, starts_at, ends_at, reported_at)",
          )
          .in("master_id", masterIds)
      : Promise.resolve({ data: [], error: null }),
    input.legal ? legalTitleLayout(input.projectId) : Promise.resolve(null),
  ]);
  if (links.error) console.error("loadTitleSteps sessions:", links.error);

  // The earliest session to come of each master (no day: last).
  const now = { today: todayInParis(), time: timeInParis() };
  const nextOf = new Map<string, string | null>();
  for (const link of links.data ?? []) {
    const s = link.master_sessions;
    const status = SESSION_STATUSES.find((x) => x === s.status);
    if (!status) continue;
    const state = sessionStateOf(
      {
        status,
        date: s.session_date,
        startsAt: s.starts_at,
        endsAt: s.ends_at,
        reported: s.reported_at !== null,
      },
      now,
    );
    if (state !== "planned" && state !== "ongoing") continue;
    const day = s.session_date;
    const known = nextOf.get(link.master_id);
    const earlier =
      !nextOf.has(link.master_id) ||
      (day !== null && (known === null || known === undefined || day < known));
    if (earlier) nextOf.set(link.master_id, day);
  }
  const sessions: Record<string, string | null> = {};
  for (const title of live)
    if (title.master && nextOf.has(title.master.id))
      sessions[title.id] = nextOf.get(title.master.id) ?? null;

  let declaration: Record<string, TitleStepLink> | null = null;
  if (layout) {
    declaration = {};
    for (const scope of layout.scopes) {
      if (scope.key === PROJECT_SCOPE || !scope.titleId || scope.abandoned)
        continue;
      const step = declarationStep(scopePoints(layout, scope));
      if (step) declaration[scope.titleId] = step;
    }
  }
  return { schedule: input.schedule, sessions, declaration };
}
