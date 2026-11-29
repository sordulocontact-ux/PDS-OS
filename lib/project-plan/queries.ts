import "server-only";

import { routes } from "@/lib/auth/redirects";
import { isOverdue, todayInParis } from "@/lib/insights/dates";
import { taskHref } from "@/lib/project-work/task-href";
import { personName } from "@/lib/projects/types";
import { referenceDate } from "@/lib/strategy/calendar";
import { createClient } from "@/lib/supabase/server";

export type LeverFamily =
  | "creation_content"
  | "promotion_distribution"
  | "experiences_activations"
  | "other";
export const LEVER_FAMILIES: readonly LeverFamily[] = [
  "creation_content",
  "promotion_distribution",
  "experiences_activations",
  "other",
];

export type LeverState = "selected" | "to_decide" | "rejected";

// Computed by code from the assignee and the due date, never stored.
export type DeliverableState = "overdue" | "to_staff" | "planned";

export type PlanDeliverable = {
  id: string;
  title: string;
  leverId: string | null;
  leverLabel: string;
  family: LeverFamily | null;
  assigneeName: string | null;
  dueDate: string | null;
  state: DeliverableState;
};

export type PlanLever = {
  id: string;
  label: string;
  family: LeverFamily;
  state: LeverState;
  needLabel: string | null;
  deliverables: PlanDeliverable[];
};

export type PlanTask = {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
  // Where it is done (lib/project-work/task-href.ts): the Juridique, the
  // Conception's deliverable, the activation…, else the project's Travail.
  href: string;
};

export type PlanMilestone = {
  id: string;
  title: string;
  occursOn: string;
  kind: string;
  channel: string;
  // The deliverable that comes out that day: its upstream deadlines follow.
  deliverableId: string | null;
};

export type PlanCall = {
  id: string;
  title: string;
  // Paris day of the call, for the planning; the time is formatted on screen.
  date: string;
  occurredAt: string;
};

export type ProjectPlan = {
  today: string;
  referenceDate: string | null;
  plannedReleaseDate: string | null;
  // A collective: the release of that date (its title's, or the
  // compilation), so the planning opens its Distribution.
  releaseId: string | null;
  projectDueDate: string | null;
  levers: PlanLever[];
  deliverables: PlanDeliverable[];
  milestones: PlanMilestone[];
  tasks: PlanTask[];
  calls: PlanCall[];
};

const isFamily = (value: string): value is LeverFamily =>
  (LEVER_FAMILIES as readonly string[]).includes(value);
const leverStateOf = (value: string): LeverState =>
  value === "selected" || value === "rejected" ? value : "to_decide";

export function deliverableStateOf(
  assigneeId: string | null,
  dueDate: string | null,
  today: string,
): DeliverableState {
  if (dueDate && isOverdue(dueDate, today)) return "overdue";
  return assigneeId && dueDate ? "planned" : "to_staff";
}

/**
 * The strategy's committed plan of a project (levers, deliverables, dated
 * items), read with the user's session (RLS). Shared by Livrables,
 * Activations and Planning; every state and date is computed here.
 */
export async function loadProjectPlan(projectId: string): Promise<ProjectPlan> {
  const supabase = await createClient();
  const today = todayInParis();

  const [
    projectRes,
    leversRes,
    needsRes,
    deliverablesRes,
    milestonesRes,
    tasksRes,
    releaseRes,
    peopleRes,
    callsRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("due_date, collective")
      .eq("id", projectId)
      .single(),
    supabase
      .from("levers")
      .select("id, label, family, state, need_id")
      .eq("project_id", projectId)
      .neq("review_status", "rejected")
      .order("created_at"),
    supabase.from("needs").select("id, label").eq("project_id", projectId),
    supabase
      .from("strategy_deliverables")
      .select("id, title, lever_id, assignee_person_id, due_date")
      .eq("project_id", projectId)
      .order("created_at"),
    supabase
      .from("milestones")
      .select("id, title, occurs_on, kind, channel, deliverable_id")
      .eq("project_id", projectId)
      .order("occurs_on"),
    supabase
      .from("tasks")
      .select(
        "id, project_id, title, due_date, status, master_question_id, deliverable_id, activation_id, design_version_id, legal_plan_item_id",
      )
      .eq("project_id", projectId)
      .order("due_date"),
    // « The » release date (lot 13): a simple project's release, a
    // collective's earliest live release.
    supabase
      .rpc("next_release_date", { p_project_id: projectId })
      .then(({ data, error }) => ({
        data: { planned_release_date: data ?? null },
        error,
      })),
    supabase.from("people").select("id, first_name, last_name"),
    supabase
      .from("calls")
      .select("id, title, occurred_at")
      .eq("project_id", projectId)
      .order("occurred_at"),
  ]);
  const plannedReleaseDate = releaseRes.data?.planned_release_date ?? null;
  // A collective's release of « the » date (next_release_date): the
  // earliest live one.
  const releaseId =
    projectRes.data?.collective && plannedReleaseDate
      ? ((
          await supabase
            .from("releases")
            .select("id")
            .eq("project_id", projectId)
            .eq("planned_release_date", plannedReleaseDate)
            .is("archived_at", null)
            .limit(1)
            .maybeSingle()
        ).data?.id ?? null)
      : null;

  const names = new Map(
    (peopleRes.data ?? []).map((p) => [
      p.id,
      personName(p.first_name, p.last_name),
    ]),
  );
  const needs = new Map((needsRes.data ?? []).map((n) => [n.id, n.label]));
  const leverRows = leversRes.data ?? [];
  const leverById = new Map(leverRows.map((l) => [l.id, l]));

  const deliverables: PlanDeliverable[] = (deliverablesRes.data ?? []).map(
    (d) => {
      const lever = d.lever_id ? leverById.get(d.lever_id) : undefined;
      return {
        id: d.id,
        title: d.title,
        leverId: d.lever_id,
        leverLabel: lever?.label ?? "—",
        family: lever && isFamily(lever.family) ? lever.family : null,
        assigneeName: d.assignee_person_id
          ? (names.get(d.assignee_person_id) ?? null)
          : null,
        dueDate: d.due_date,
        state: deliverableStateOf(d.assignee_person_id, d.due_date, today),
      };
    },
  );

  const stateOrder: Record<LeverState, number> = {
    selected: 0,
    to_decide: 1,
    rejected: 2,
  };
  const levers: PlanLever[] = leverRows
    .filter((l) => isFamily(l.family))
    .map((l) => ({
      id: l.id,
      label: l.label,
      family: l.family as LeverFamily,
      state: leverStateOf(l.state),
      needLabel: l.need_id ? (needs.get(l.need_id) ?? null) : null,
      deliverables: deliverables.filter((d) => d.leverId === l.id),
    }))
    // Selected first; the sort is stable, so creation order stays inside.
    .sort((a, b) => stateOrder[a.state] - stateOrder[b.state]);

  const projectDueDate = projectRes.data?.due_date ?? null;

  return {
    today,
    referenceDate: referenceDate(plannedReleaseDate, projectDueDate),
    plannedReleaseDate,
    releaseId,
    projectDueDate,
    levers,
    deliverables,
    milestones: (milestonesRes.data ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      occursOn: m.occurs_on,
      kind: m.kind,
      channel: m.channel,
      deliverableId: m.deliverable_id,
    })),
    // On the timeline: a task without a date (the Juridique's) has no place.
    tasks: (tasksRes.data ?? []).flatMap((t) =>
      t.due_date
        ? [
            {
              id: t.id,
              title: t.title,
              dueDate: t.due_date,
              done: t.status === "done",
              href: t.legal_plan_item_id
                ? routes.projectLegal(projectId)
                : (taskHref(t, undefined) ?? routes.projectWork(projectId)),
            },
          ]
        : [],
    ),
    calls: (callsRes.data ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      date: todayInParis(new Date(c.occurred_at)),
      occurredAt: c.occurred_at,
    })),
  };
}
