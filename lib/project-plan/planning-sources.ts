import "server-only";

import { accordStageWords } from "@/components/projects/titles/recap-facts";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import { createClient } from "@/lib/supabase/server";
import { dealStageToneOf } from "@/lib/ui/state-tones";
import { isDealStage } from "@/lib/deals/types";

import { groupByDay, type Milestone, type PlanningPerson } from "./milestones";

const t = projectPlanning;

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Dated = PlanningPerson & { day: string | null };

/** The deals read (RLS): their follow-ups, and, without a shoot's S-3,
 * their own answer dates. */
export async function dealMilestones(
  supabase: Supabase,
  projectId: string,
  withDueDates: boolean,
): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from("deals")
    .select("id, stage, agreement_status, due_on, follow_up_on, artists(name)")
    .eq("project_id", projectId)
    .neq("stage", "abandoned");
  if (error) console.error("planning deals:", error.message);
  const rows = (data ?? []).map((d) => {
    const stage = isDealStage(d.stage) ? d.stage : null;
    const agreementStatus =
      d.agreement_status === "pending" || d.agreement_status === "validated"
        ? d.agreement_status
        : null;
    const words = accordStageWords({ stage, agreementStatus }, false);
    const done =
      stage === "contracting" ||
      stage === "signed" ||
      agreementStatus === "validated";
    return {
      id: d.id,
      stage,
      due: d.due_on,
      followUp: d.follow_up_on,
      person: {
        name: d.artists?.name ?? t.lines.deals,
        done,
        state:
          stage && words
            ? {
                label: words,
                tone: dealStageToneOf({ stage, agreementStatus }),
              }
            : null,
      },
    };
  });
  const followUps: Milestone[] = rows.flatMap((d) =>
    d.followUp && d.stage !== "signed"
      ? [
          {
            key: `followUp-${d.id}`,
            line: "deals" as const,
            kind: "followUp",
            name: t.followUpOf(d.person.name),
            timing: "deadline" as const,
            day: d.followUp,
            end: null,
            count: null,
            finished: false,
            people: [d.person],
          },
        ]
      : [],
  );
  const due = withDueDates
    ? groupByDay(
        { line: "deals", kind: "accords", name: t.kinds.accords },
        rows.map((d) => ({ ...d.person, day: d.due })),
      )
    : [];
  return [...due, ...followUps];
}

const PLAN_KINDS = {
  onboarding: { line: "contracts", kind: "fiches" },
  contract: { line: "contracts", kind: "drafting" },
  clearance: { line: "contracts", kind: "clearances" },
  splits: { line: "sacem", kind: "splits" },
  formality: { line: "sacem", kind: "formalities" },
} as const;

/** The Juridique's dated actions (legal_plan_items: manage_legal only), and
 * the contracts' own dates when no shoot sets S-1. */
export async function legalMilestones(
  supabase: Supabase,
  projectId: string,
  withContracts: boolean,
): Promise<Milestone[]> {
  const [items, contracts] = await Promise.all([
    supabase
      .from("legal_plan_items")
      .select("kind, status, due_on, label, subject")
      .eq("project_id", projectId)
      .neq("status", "obsolete"),
    withContracts
      ? supabase
          .from("contracts")
          .select("title, status, due_on")
          .eq("project_id", projectId)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (items.error) console.error("planning plan items:", items.error.message);
  if (contracts.error)
    console.error("planning contracts:", contracts.error.message);
  const s = t.states;
  const signed: Dated[] = (contracts.data ?? []).map((c) => {
    const done = c.status === "signed" || c.status === "expired";
    return {
      name: c.title,
      done,
      state: {
        label: done ? s.signed : s.unsigned,
        tone: done ? "success" : "neutral",
      },
      day: c.due_on,
    };
  });
  const ofContracts = groupByDay(
    { line: "contracts", kind: "contracts", name: t.kinds.contracts },
    signed,
  );
  const ofPlan = Object.entries(PLAN_KINDS).flatMap(([planKind, as]) => {
    // Contracts still to draft say nothing more once they have their own.
    if (planKind === "contract" && (!withContracts || ofContracts.length))
      return [];
    return groupByDay(
      { ...as, name: t.kinds[as.kind] },
      (items.data ?? [])
        .filter((i) => i.kind === planKind)
        .map((i) => ({
          name: i.subject ?? i.label,
          done: i.status === "done",
          state:
            i.status === "done"
              ? { label: s.done, tone: "success" as const }
              : i.status === "blocked"
                ? { label: s.blocked, tone: "warning" as const }
                : i.status === "waiting_external"
                  ? { label: s.waiting, tone: "info" as const }
                  : { label: s.todo, tone: "neutral" as const },
          day: i.due_on,
        })),
    );
  });
  return [...ofContracts, ...ofPlan];
}
