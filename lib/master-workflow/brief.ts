import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { isBudgetStatus } from "@/lib/budget/types";
import { asCallStatus } from "@/lib/calls/constants";
import { loadDistributionFormats } from "@/lib/distribution/requirements";
import { briefFromRow, emptyBrief } from "@/lib/master-workflow/brief-row";
import type {
  BriefPerson,
  BriefView,
  MasterBrief,
  UsualRates,
} from "@/lib/master-workflow/brief-types";
import type { FlowCredit } from "@/lib/master-workflow/engineer-facts";
import { masterExchangeAgenda } from "@/lib/master-workflow/exchange-agenda";
import { loadFramingDefaults } from "@/lib/master-workflow/framing-defaults";
import { hasMasterFinal } from "@/lib/master-workflow/audio-source";
import { readMasterRows } from "@/lib/master-workflow/inventory-rows";
import { roundLock } from "@/lib/master-workflow/round-lock";
import {
  networkEngineers,
  networkOthers,
} from "@/lib/master-workflow/network-engineers";
import { materialFacts, sourceFacts } from "@/lib/master-workflow/source-facts";
import type { EngineerRole } from "@/lib/master-workflow/types";
import { listProjectCreatives } from "@/lib/projects/creatives";
import {
  canEditProject,
  canSeeProjectBudget,
} from "@/lib/projects/edit-access";
import { personName } from "@/lib/projects/types";
import { masterBriefRow } from "@/lib/master-workflow/shared-rows";
import { createClient } from "@/lib/supabase/server";

// From these states on, the call has a transcript to propose from.
const TRANSCRIBED = ["transcribed", "extracting", "ready"];

/**
 * The contact credited for a role on the project's titles, when it is one
 * and the same everywhere: what the brief starts from before its first save
 * (the Réseau is read before asking again, ticket § 4).
 */
function creditedContact(
  creditsOf: Map<string, FlowCredit[]>,
  role: EngineerRole,
): string | null {
  const contacts = new Set(
    [...creditsOf.values()]
      .flat()
      .filter((credit) => credit.role === role && credit.contactId)
      .map((credit) => credit.contactId),
  );
  const [only] = contacts;
  return contacts.size === 1 ? (only ?? null) : null;
}

/**
 * The Brief Mix/Master of a project, ready to display: the saved brief, or
 * a first version from what the project already knows (credited engineers,
 * the validator chosen at creation if still in the team, else the owner, the
 * two masters as deliverables); the sources of the titles; the engineers of
 * the Réseau; who may validate.
 */
export async function loadMasterBrief(
  project: {
    id: string;
    ownerPersonId: string | null;
    ownerName: string | null;
    masterValidatorPersonId?: string | null;
    masters: Array<{ id: string; title: string; artists: string }>;
  },
  access: Access,
): Promise<BriefView> {
  const supabase = await createClient();
  const [
    rows,
    saved,
    creatives,
    exchanges,
    budget,
    framing,
    members,
    validated,
    distributionFormats,
    rates,
  ] = await Promise.all([
    readMasterRows(project.id, project.masters),
    // Shared with the Master's other loaders in the same render.
    masterBriefRow(project.id),
    listProjectCreatives(project.id),
    supabase
      .from("master_brief_calls")
      .select(
        "call:calls!master_brief_calls_call_same_org(id, title, occurred_at, status)",
      )
      .eq("project_id", project.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("budget_lines")
      .select("master_role, amount_cents, status")
      .eq("project_id", project.id)
      .not("master_role", "is", null),
    loadFramingDefaults(project.id),
    access.organizationId
      ? supabase.rpc("list_member_people", {
          p_organization_id: access.organizationId,
        })
      : Promise.resolve({ data: [] }),
    // A validated round keeps its engineer (the DG's corrections).
    supabase
      .from("master_mix_versions")
      .select("stage, master_id, decided_at, created_at")
      .eq("project_id", project.id)
      .eq("decision", "approved"),
    access.organizationId
      ? loadDistributionFormats(access.organizationId)
      : Promise.resolve(null),
    // RLS: only those who see a project's budget read rates.
    supabase
      .from("network_engineer_rates")
      .select("contact_id, mix_rate_cents, mastering_rate_cents"),
  ]);
  if (rates.error) console.error("loadMasterBrief rates:", rates.error.message);
  const usualRates: Record<string, UsualRates> = Object.fromEntries(
    (rates.data ?? []).map((r) => [
      r.contact_id,
      { mix: r.mix_rate_cents, mastering: r.mastering_rate_cents },
    ]),
  );
  if (exchanges.error)
    console.error("loadMasterBrief exchanges:", exchanges.error.message);
  if (saved.error) console.error("loadMasterBrief:", saved.error.message);
  const canEdit = canEditProject(access, project);
  // The DG corrects the people of the Master (Ibé, 04/11/2026), the owner
  // writes the whole Brief.
  const peopleEditor = canEdit
    ? ("owner" as const)
    : can(access, "validate")
      ? ("direction" as const)
      : null;
  const canSeeBudget = canSeeProjectBudget(access, project);
  const canEditCatalog = can(access, "manage_catalog");

  const row = saved.data;
  // Credits on the titles first, then what the Cadrage confirmed.
  const mixCredited =
    creditedContact(rows.creditsOf, "mix_engineer") ??
    rows.framingEngineers.get("mix_engineer")?.contactId ??
    null;
  const masteringCredited =
    creditedContact(rows.creditsOf, "mastering_engineer") ??
    rows.framingEngineers.get("mastering_engineer")?.contactId ??
    null;
  const sameCredited =
    mixCredited !== null && mixCredited === masteringCredited;

  const validators: BriefPerson[] = [
    ...(project.ownerPersonId
      ? [{ personId: project.ownerPersonId, name: project.ownerName ?? "" }]
      : []),
    ...creatives.filter(
      (creative) => creative.personId !== project.ownerPersonId,
    ),
  ];
  // Chosen at creation, as long as the person is still in the team (the
  // database's default_master_brief_validator does the same on insert).
  const chosenValidator = validators.some(
    (person) => person.personId === project.masterValidatorPersonId,
  )
    ? (project.masterValidatorPersonId ?? null)
    : project.ownerPersonId;
  const masteringEngineer = sameCredited ? mixCredited : masteringCredited;
  const brief: MasterBrief = row
    ? briefFromRow(row)
    : {
        ...emptyBrief(chosenValidator),
        mixContactId: mixCredited,
        masteringSameEngineer: sameCredited,
        masteringContactId: sameCredited ? null : masteringCredited,
        // What PDS usually pays them (Réseau, ticket § 4).
        mixRateCents: mixCredited
          ? (usualRates[mixCredited]?.mix ?? null)
          : null,
        masteringRateCents: masteringEngineer
          ? (usualRates[masteringEngineer]?.mastering ?? null)
          : null,
        dates: {
          ...emptyBrief(chosenValidator).dates,
          masterFinalDue: framing.masterFinalDue,
        },
      };

  const approved = (validated.data ?? []).map((v) => ({
    masterId: v.master_id,
    stage: v.stage,
    // declare_mix_final creates and decides in one transaction.
    declared: v.stage === "mix" && v.decided_at === v.created_at,
  }));
  const titles = rows.titles.map((title) => ({
    id: title.id,
    masterFinal: hasMasterFinal(rows.audioOf.get(title.id) ?? []),
  }));
  const mixDesignated = Boolean(brief.mixContactId ?? brief.mixPersonId);
  const mixRound = roundLock("mix", titles, approved, mixDesignated);
  const masteringRound = roundLock(
    "mastering",
    titles,
    approved,
    brief.masteringSameEngineer
      ? mixDesignated
      : Boolean(brief.masteringContactId ?? brief.masteringPersonId),
  );

  const sources = rows.titles.flatMap((title) => [
    ...sourceFacts(
      title,
      rows.audioOf.get(title.id) ?? [],
      rows.sourceOf.get(title.id) ?? null,
      rows.sessionsOf.get(title.id) ?? [],
      { projectId: project.id, addAudio: canEditCatalog, confirm: canEdit },
    ),
    ...materialFacts(title, rows.stemsOf.get(title.id) ?? 0, canEditCatalog),
  ]);
  // A source still to confirm, or no audio at all: a point of the agenda.
  const sourcesOpen = sources.some(
    (fact) => fact.key.startsWith("source-") && fact.status !== "known",
  );

  return {
    projectId: project.id,
    // The rates never leave the server for someone who may not read them.
    brief: canSeeBudget
      ? brief
      : { ...brief, mixRateCents: null, masteringRateCents: null },
    canSeeBudget,
    savedAt: row?.updated_at ?? null,
    savedBy: row?.updater
      ? personName(row.updater.first_name, row.updater.last_name)
      : null,
    sources,
    allFinal:
      rows.titles.length > 0 &&
      rows.titles.every((title) =>
        hasMasterFinal(rows.audioOf.get(title.id) ?? []),
      ),
    sourcesFailed: Boolean(rows.failed.sources || rows.failed.materials),
    engineers: rows.failed.network
      ? []
      : networkEngineers(rows.contacts, rows.linkedCredits),
    others: rows.failed.network ? [] : networkOthers(rows.contacts),
    validators,
    members: (members.data ?? []).map((m) => ({
      personId: m.person_id,
      name: personName(m.first_name, m.last_name),
    })),
    exchanges: (exchanges.data ?? []).flatMap((row) =>
      row.call
        ? [
            {
              callId: row.call.id,
              title: row.call.title,
              occurredAt: row.call.occurred_at,
              status: asCallStatus(row.call.status),
              href: routes.projectCall(project.id, row.call.id),
              canPropose: TRANSCRIBED.includes(row.call.status),
            },
          ]
        : [],
    ),
    distributionFormats,
    usualRates: canSeeBudget ? usualRates : {},
    nextAgenda: masterExchangeAgenda(brief, sourcesOpen),
    budget: (budget.data ?? []).flatMap((row) =>
      (row.master_role === "mix" || row.master_role === "mastering") &&
      isBudgetStatus(row.status)
        ? [
            {
              role: row.master_role,
              amountCents: row.amount_cents,
              status: row.status,
            },
          ]
        : [],
    ),
    canEdit,
    peopleEditor,
    validatedRounds: {
      mix: mixRound.locked,
      mastering: masteringRound.locked,
    },
    engineersNeeded: {
      mix: mixRound.needed,
      mastering: masteringRound.needed,
    },
    canAddContact: can(access, "manage_network"),
    organizationId: canEditCatalog ? access.organizationId : null,
  };
}
