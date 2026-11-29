import { routes } from "@/lib/auth/redirects";
import { withRelease } from "@/lib/distribution/scope";
import type { ProjectPlan } from "@/lib/project-plan/queries";
import { upstreamChains, type UpstreamStepKey } from "@/lib/strategy/upstream";

export type TimelineKind =
  | "milestone"
  | "call"
  | "deliverable"
  | "upstream"
  | "task"
  | "release"
  | "project_due";

export type TimelineItem = {
  key: string;
  date: string;
  kind: TimelineKind;
  title: string;
  // Milestone type key (strategy calendar kinds), for its badge.
  milestoneKind?: string;
  // Milestone channel key (lib/strategy/calendar.ts), for its line.
  channel?: string;
  // An upstream deadline: its step and the milestone it prepares.
  upstream?: { step: UpstreamStepKey; milestoneTitle: string; late: boolean };
  done?: boolean;
  // A call's timestamp, for its time of day.
  occurredAt?: string;
  href: string;
};

export type TimelineMonth = { month: string; items: TimelineItem[] };

// Same day: the release and the project's due date first, then the rest.
const kindOrder: Record<TimelineKind, number> = {
  release: 0,
  project_due: 1,
  milestone: 2,
  call: 3,
  deliverable: 4,
  upstream: 5,
  task: 6,
};

/** Every dated thing of the project, merged and grouped by month (code). */
export function buildTimeline(
  projectId: string,
  plan: ProjectPlan,
  releaseTitle: string,
  projectDueTitle: string,
): TimelineMonth[] {
  // A milestone and an upstream deadline open the calendar's panel.
  const calendar = routes.projectStrategyDimension(projectId, "calendar");
  const items: TimelineItem[] = [
    ...plan.milestones.map((m) => ({
      key: `m-${m.id}`,
      date: m.occursOn,
      kind: "milestone" as const,
      title: m.title,
      milestoneKind: m.kind,
      channel: m.channel,
      href: calendar,
    })),
    // Upstream deadlines of the calendar (lib/strategy/upstream.ts),
    // computed by code from the milestones' linked deliverables.
    ...upstreamChains(plan.milestones, plan.deliverables, plan.today).flatMap(
      (chain) =>
        chain.steps.map((step) => ({
          key: `u-${chain.deliverableId}-${step.key}`,
          date: step.date,
          kind: "upstream" as const,
          title: chain.deliverableTitle,
          upstream: {
            step: step.key,
            milestoneTitle: chain.milestoneTitle,
            late: step.late,
          },
          href: calendar,
        })),
    ),
    ...plan.calls.map((c) => ({
      key: `c-${c.id}`,
      date: c.date,
      kind: "call" as const,
      title: c.title,
      occurredAt: c.occurredAt,
      href: routes.projectCall(projectId, c.id),
    })),
    ...plan.deliverables.flatMap((d) =>
      d.dueDate
        ? [
            {
              key: `d-${d.id}`,
              date: d.dueDate,
              kind: "deliverable" as const,
              title: d.title,
              // Its own production, opened on the viewer's step.
              href: routes.projectProductionSheet(projectId, d.id),
            },
          ]
        : [],
    ),
    ...plan.tasks.map((t) => ({
      key: `t-${t.id}`,
      date: t.dueDate,
      kind: "task" as const,
      title: t.title,
      done: t.done,
      // Where it is done, not the Travail at large.
      href: t.href,
    })),
  ];
  if (plan.plannedReleaseDate)
    items.push({
      key: "release",
      date: plan.plannedReleaseDate,
      kind: "release",
      title: releaseTitle,
      // A collective: that date's release (its title's, or the compilation).
      href: withRelease(routes.projectRelease(projectId), plan.releaseId),
    });
  // One date, one truth: once the Release tab has its planned date, it
  // stands for the project's due date too (as for the strategy countdown).
  if (plan.projectDueDate && !plan.plannedReleaseDate)
    items.push({
      key: "project-due",
      date: plan.projectDueDate,
      kind: "project_due",
      title: projectDueTitle,
      href: routes.project(projectId),
    });

  items.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || kindOrder[a.kind] - kindOrder[b.kind],
  );

  const months: TimelineMonth[] = [];
  for (const item of items) {
    const month = item.date.slice(0, 7);
    const last = months.at(-1);
    if (last?.month === month) last.items.push(item);
    else months.push({ month, items: [item] });
  }
  return months;
}
