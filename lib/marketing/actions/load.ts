import "server-only";

import { loadActivationsBoard } from "@/lib/activations/board";
import { requireApproved } from "@/lib/auth/dal";
import { designJourneyContext } from "@/lib/design/journey-context";
import { sheetAction } from "@/lib/design/journey";
import { todayInParis } from "@/lib/insights/dates";
import { journeyContext } from "@/lib/production/journey/context";
import { isArtworkTitle } from "@/lib/production/track";
import { trackedCache } from "@/lib/projects/live-deps";
import { getProject } from "@/lib/projects/queries";
import { isStageValidated } from "@/lib/projects/types";
import { byProjectVersion } from "@/lib/projects/version-cache";
import { createClient } from "@/lib/supabase/server";
import type { JourneyPerson } from "@/lib/ui/journey";

import { composeActions, type ProductionInput } from "./compose";
import type { FicheInput } from "./points";
import { loadMarketingReleases } from "./releases";
import type { MarketingAction } from "./types";

// Done once handed to its production (« Transférer » closes the Fiche).
const FICHE_DONE = new Set(["transferred"]);

/** Every Fiche of the project, as the Conception computes it, by its
 * Conception deliverable. */
async function loadFiches(projectId: string) {
  const ctx = await designJourneyContext(projectId);
  const out = new Map<string, FicheInput & { sheetId: string }>();
  if (!ctx) return out;
  for (const s of ctx.sheets) {
    const sheetId = s.facts.sheet.id;
    const journey = ctx.journeySheets.find((j) => j.id === sheetId);
    const v = s.validators[0] ?? null;
    const validator: JourneyPerson | null = v
      ? {
          name: v.name,
          viewer: v.personId === ctx.access.personId,
          viaLink: false,
        }
      : ctx.validator;
    const approved = s.facts.versions.find((x) => x.status === "approved");
    out.set(s.facts.sheet.design_deliverable_id, {
      sheetId,
      exists: true,
      done: FICHE_DONE.has(s.phase.phase),
      doneAt:
        approved?.decisions.at(-1)?.decidedAt ?? approved?.submittedAt ?? null,
      actor: journey
        ? sheetAction(journey, { owner: ctx.owner, validator })
        : null,
    });
  }
  return out;
}

async function readActions(projectId: string): Promise<MarketingAction[]> {
  const [access, project] = await Promise.all([
    requireApproved(),
    getProject(projectId),
  ]);
  if (!project || project.stages.length === 0) return [];
  const supabase = await createClient();
  const strategyValidated = isStageValidated(project.stages, "launch_strategy");
  const [
    releases,
    levers,
    deliverables,
    designDeliverables,
    sheets,
    deliveries,
    quotes,
    budget,
    scopes,
    board,
    fiches,
  ] = await Promise.all([
    loadMarketingReleases(projectId),
    supabase
      .from("levers")
      .select(
        "id, label, state, release_id, release_offset_days, action_type, timing_kind, release_end_offset_days, title_id",
      )
      .eq("project_id", projectId)
      .order("created_at"),
    supabase
      .from("strategy_deliverables")
      .select(
        "id, title, lever_id, due_date, release_id, release_offset_days, action_type, timing_kind, release_end_offset_days",
      )
      .eq("project_id", projectId)
      .order("created_at"),
    supabase
      .from("design_deliverables")
      .select("id, title, strategy_deliverable_id, lever_id")
      .eq("project_id", projectId)
      .order("created_at"),
    supabase
      .from("production_sheets")
      .select("id, deliverable_id, closed_at, derived_from_sheet_id")
      .eq("project_id", projectId),
    supabase
      .from("deliverable_deliveries")
      .select("deliverable_id, delivered_at")
      .eq("project_id", projectId)
      .not("delivered_at", "is", null),
    supabase
      .from("production_quotes")
      .select("sheet_id, amount_cents, number")
      .eq("project_id", projectId)
      .eq("status", "approved")
      .order("number"),
    // RLS: the owner and the direction read the budget; others get none.
    supabase
      .from("budget_lines")
      .select("id, amount_cents, lever_id, deliverable_id, activation_id")
      .eq("project_id", projectId),
    supabase
      .from("deliverable_titles")
      .select("strategy_deliverable_id, scope, title_id")
      .eq("project_id", projectId)
      .eq("scope", "titles"),
    loadActivationsBoard(projectId).catch((error: unknown) => {
      console.error("loadMarketingActions board:", error);
      return null;
    }),
    strategyValidated ? loadFiches(projectId) : Promise.resolve(new Map()),
  ]);
  const failed =
    levers.error ??
    deliverables.error ??
    designDeliverables.error ??
    sheets.error;
  if (failed) console.error("loadMarketingActions:", failed.message);

  const delivered = new Set(
    (deliveries.data ?? []).map((d) => d.deliverable_id),
  );
  const titleOf = new Map<string, string | null>();
  const perDeliverable = new Map<string, string[]>();
  for (const row of scopes.data ?? [])
    if (row.strategy_deliverable_id && row.title_id)
      perDeliverable.set(row.strategy_deliverable_id, [
        ...(perDeliverable.get(row.strategy_deliverable_id) ?? []),
        row.title_id,
      ]);
  for (const [id, titles] of perDeliverable)
    titleOf.set(id, titles.length === 1 ? titles[0] : null);

  // Each production opened: its journey, the one the Production computes.
  const titleById = new Map(
    (deliverables.data ?? []).map((d) => [d.id, d.title]),
  );
  const productions = new Map<string, ProductionInput>();
  const sheetToDeliverable = new Map<string, string>();
  await Promise.all(
    (sheets.data ?? []).map(async (s) => {
      sheetToDeliverable.set(s.id, s.deliverable_id);
      const ctx = await journeyContext(projectId, s.deliverable_id);
      const derived = Boolean(s.derived_from_sheet_id);
      const light =
        derived || isArtworkTitle(titleById.get(s.deliverable_id) ?? "");
      productions.set(s.deliverable_id, {
        sheetId: s.id,
        steps: ctx.steps,
        derived,
        delivered:
          Boolean(s.closed_at) || (light && delivered.has(s.deliverable_id)),
      });
    }),
  );
  const quoteOf = new Map<string, number>();
  for (const q of quotes.data ?? []) {
    const d = sheetToDeliverable.get(q.sheet_id);
    if (d) quoteOf.set(d, q.amount_cents ?? 0);
  }
  const owner: JourneyPerson | null = project.ownerPersonId
    ? {
        name: project.ownerName ?? "—",
        viewer: project.ownerPersonId === access.personId,
        viaLink: false,
      }
    : null;
  return composeActions({
    releases,
    titleOf,
    levers: levers.data ?? [],
    deliverables: deliverables.data ?? [],
    designDeliverables: designDeliverables.data ?? [],
    fiches,
    productions,
    quotes: quoteOf,
    activations: board?.summaries ?? [],
    budget: budget.data ?? [],
    strategyValidated,
    owner,
    today: todayInParis(),
  });
}

/**
 * The project's actions (proto marketing-action.html), each with its points
 * and who acts on each, for the person looking. Kept per project version
 * and reader (plain data), read once per request.
 */
export const loadMarketingActions = trackedCache(
  // « -2 »: the points changed (frieze in six points, 05/12/2026); a kept
  // view of the former shape is never served again.
  byProjectVersion("marketing-actions-7", readActions),
);

/** One action by any of its pieces' ids (its Brief line, a lever folded
 * into it, its activation, its Conception deliverable, its Fiche or its
 * production sheet): the old addresses lead to it. */
export function findAction(
  actions: MarketingAction[],
  id: string,
): MarketingAction | undefined {
  return actions.find(
    (a) =>
      a.id === id ||
      a.refs.strategyDeliverableId === id ||
      a.refs.designDeliverableId === id ||
      a.refs.designSheetId === id ||
      a.refs.productionSheetId === id ||
      a.refs.activationId === id ||
      a.refs.leverIds.includes(id),
  );
}
