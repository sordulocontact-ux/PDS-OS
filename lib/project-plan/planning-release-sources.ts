import "server-only";

import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import type { createClient } from "@/lib/supabase/server";

import { groupByDay, type Milestone, type PlanningPerson } from "./milestones";

const t = projectPlanning;

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Dated = PlanningPerson & { day: string | null };

/** The releases' own dates (online, deposited) and their dossiers'
 * pre-listening and pre-order. */
export async function distributionMilestones(
  supabase: Supabase,
  projectId: string,
): Promise<Milestone[]> {
  const [releases, dossiers] = await Promise.all([
    supabase
      .from("releases")
      .select(
        "id, title, planned_release_date, delivered_on, online_detected_at, online_confirmed_on",
      )
      .eq("project_id", projectId)
      .is("archived_at", null),
    supabase
      .from("distribution_dossiers")
      .select("release_id, preorder, preorder_on, prelisten, prelisten_on")
      .eq("project_id", projectId),
  ]);
  if (releases.error)
    console.error("planning releases:", releases.error.message);
  if (dossiers.error)
    console.error("planning dossiers:", dossiers.error.message);
  const rows = releases.data ?? [];
  const titleOf = new Map(rows.map((r) => [r.id, r.title]));
  const s = t.states;
  const live = (r: (typeof rows)[number]) =>
    Boolean(r.online_confirmed_on ?? r.online_detected_at);
  // One card per day, « · 8 sorties » when several share it.
  const byDay = (
    kind: "online" | "deposit" | "prelisten" | "preorder",
    list: readonly Dated[],
  ): Milestone[] =>
    groupByDay({ line: "distribution", kind, name: t.kinds[kind] }, list).map(
      (m) => ({
        ...m,
        timing: kind === "deposit" ? "deadline" : "launch",
        name:
          m.people.length > 1
            ? `${m.name} · ${t.releases(m.people.length)}`
            : m.name,
        count: null,
      }),
    );
  const dossierRows = (kind: "prelisten" | "preorder"): Dated[] =>
    (dossiers.data ?? []).map((d) => ({
      name: titleOf.get(d.release_id ?? "") ?? t.lines.distribution,
      done: false,
      state: null,
      day:
        kind === "prelisten"
          ? d.prelisten
            ? d.prelisten_on
            : null
          : d.preorder
            ? d.preorder_on
            : null,
    }));
  return [
    ...byDay(
      "deposit",
      rows.map((r) => ({
        name: r.title,
        done: true,
        state: { label: s.delivered, tone: "success" as const },
        day: r.delivered_on,
      })),
    ),
    ...byDay("prelisten", dossierRows("prelisten")),
    ...byDay("preorder", dossierRows("preorder")),
    ...byDay(
      "online",
      rows.map((r) => ({
        name: r.title,
        done: live(r),
        state: live(r)
          ? { label: s.online, tone: "success" as const }
          : { label: s.planned, tone: "neutral" as const },
        day: r.planned_release_date,
      })),
    ),
  ];
}

/** The mix and master dates of the Brief Mix/Master (the project's). */
export function briefMilestones(
  brief: {
    mix_v1_due: string | null;
    mix_final_due: string | null;
    mastering_due: string | null;
    master_final_due: string | null;
  } | null,
  // Only a project without titles: its « Master final » has no count.
  withFinal: boolean,
): Milestone[] {
  if (!brief) return [];
  const days = [
    ["mixV1", brief.mix_v1_due],
    ["mixFinal", brief.mix_final_due],
    ["mastering", brief.mastering_due],
    ["masterFinal", withFinal ? brief.master_final_due : null],
  ] as const;
  return days.flatMap(([kind, day]) =>
    day
      ? [
          {
            key: `${kind}-${day}`,
            line: "master" as const,
            kind,
            name: t.kinds[kind],
            timing: "deadline" as const,
            day,
            end: null,
            count: null,
            // Nothing says it done: never late.
            finished: null,
            people: [],
          },
        ]
      : [],
  );
}
