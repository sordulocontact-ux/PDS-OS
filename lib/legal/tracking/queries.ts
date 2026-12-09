import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { todayInParis } from "@/lib/contracts/types";
import {
  completeFormContacts,
  noAgreementContacts,
} from "@/lib/legal/forms/queries";
import { readInventoryRows } from "@/lib/legal/inventory-rows";
import { mainArtistOf } from "@/lib/legal/main-artist";
import { splitStates } from "@/lib/legal/splits/queries";
import {
  proposePlan,
  type PlanItemKind,
  type PlanItemStatus,
} from "@/lib/legal/plan/proposal";
import { titleCreators } from "@/lib/legal/plan/proposal-titles";
import { trackPlan, type TrackedItem } from "@/lib/legal/tracking/state";
import { personName } from "@/lib/projects/types";
import { normalizeSearch } from "@/lib/utils/search";
import { listLegalPeople } from "@/lib/legal/legal-people";
import { loadTitleSacem } from "@/lib/legal/sacem-queries";
import {
  abandonedMasterIds,
  legalClearanceRows,
  legalPlanRow,
} from "@/lib/legal/shared-rows";
import { createClient } from "@/lib/supabase/server";
import { argsKey, memoPerRequest } from "@/lib/utils/request-memo";

export type LegalTracking =
  | { state: "not_launched" }
  | {
      state: "tracking";
      items: TrackedItem[];
      // Actions the dossier asks for now that the plan does not hold
      // (a person or a title added since the launch): « Ajouter au plan ».
      added: number;
      // The titles (masters) those added actions are about (a split, a
      // SACEM declaration, a borrowing): their journey says « Ajouter au
      // plan » (lib/legal/title-groups.ts).
      addedMasters: string[];
      // Their keys (« contract:<person> », « splits:<master> »…).
      addedKeys: string[];
      // Those actions themselves, to name them before they are added (a
      // title's « Ajouter au plan », audit du 29/11/2026).
      addedItems: Array<{
        key: string;
        masterId: string | null;
        subject: string | null;
        label: string;
      }>;
      // Who may answer for an action (delegation).
      people: Array<{ personId: string; name: string }>;
      // Each title's creators (their fiche keys), by master: what its split
      // and SACEM wait for (B2, 04/12/2026). JSON only (view-store.ts).
      titleCreators: Record<string, string[]>;
    };

/** The Suivi of a launched plan, read with the viewer's session: the stored
 * actions, then their sources (Réseau, Contrats, titles, clearances). */
async function readTracking(
  project: {
    id: string;
    masters: Array<{ id: string; title: string; artists: string }>;
    // A collective's main artist (lib/legal/main-artist.ts).
    collective?: boolean;
    artistId?: string | null;
    artistName?: string | null;
  },
  access: Access,
): Promise<LegalTracking> {
  const supabase = await createClient();
  const { data: plan, error } = await legalPlanRow(project.id);
  if (error) console.error("loadTracking plan:", error.message);
  if (!plan?.launched_at) return { state: "not_launched" };

  const [
    items,
    rows,
    clearances,
    people,
    completeContacts,
    splitOf,
    noAgreement,
  ] = await Promise.all([
    supabase
      .from("legal_plan_items")
      .select(
        "id, item_key, kind, master_id, label, detail, why, subject, credit_ids, status, depends_on, responsible_person_id, due_on",
      )
      .eq("plan_id", plan.id)
      .order("created_at"),
    readInventoryRows(
      project.id,
      project.masters,
      can(access, "manage_catalog"),
    ),
    legalClearanceRows(project.id),
    access.organizationId
      ? listLegalPeople(access.organizationId)
      : Promise.resolve({ data: [], error: null }),
    completeFormContacts(project.id),
    splitStates(project.id),
    noAgreementContacts(project.id),
  ]);
  if (items.error) console.error("loadTracking items:", items.error.message);
  // A collective's abandoned titles: their démarches are no longer needed.
  const abandonedMasters = await abandonedMasterIds(project.id);
  // The borrowings whose conditions wait for the direction.
  const clearanceIds = (clearances.data ?? []).map((c) => c.id);
  const { data: pendingTerms } = clearanceIds.length
    ? await supabase
        .from("legal_clearance_terms")
        .select("clearance_id")
        .eq("status", "proposed")
        .in("clearance_id", clearanceIds)
    : { data: [] };
  const termsPending = new Set(
    (pendingTerms ?? []).map((row) => row.clearance_id),
  );
  // Removed at the launch or retired since: not « apparu depuis ».
  const planKeys = new Set([
    ...(items.data ?? []).map((row) => row.item_key),
    ...plan.dismissed_keys,
  ]);
  // Each title's SACEM as decided (PDS MIC 3, 05): what the proposal holds
  // and where each SACEM item of the plan stands.
  const sacem = await loadTitleSacem(project.id, rows);
  // Nothing is added for an abandoned title, nor for who is only on one
  // (test des cas limites du 29/11/2026: « Ajouter au plan » the contract
  // of a guest of the abandoned title).
  const fresh = proposePlan({
    rows: {
      ...rows,
      titles: rows.titles.filter((m) => !abandonedMasters.has(m.id)),
    },
    completeContacts,
    noAgreement,
    sacem,
    mainArtist: mainArtistOf(project),
    clearances: (clearances.data ?? []).map((c) => ({
      id: c.id,
      masterId: c.master_id,
      element: c.element,
      work: c.work,
      author: c.author,
      status: c.status,
    })),
  }).filter((item) => !planKeys.has(item.key));
  const added = fresh.length;
  const addedMasters = [
    ...new Set(fresh.flatMap((item) => (item.masterId ? [item.masterId] : []))),
  ];
  const names = new Map(
    (people.data ?? []).map((p) => [
      p.person_id,
      personName(p.first_name, p.last_name),
    ]),
  );

  return {
    state: "tracking",
    added,
    addedMasters,
    addedKeys: fresh.map((item) => item.key),
    addedItems: fresh.map((item) => ({
      key: item.key,
      masterId: item.masterId,
      subject: item.subject,
      label: item.label,
    })),
    people: [...names].map(([personId, name]) => ({ personId, name })),
    titleCreators: Object.fromEntries(
      rows.titles.map((m) => [
        m.id,
        [
          ...new Set(
            titleCreators(rows, m.id).map((c) => normalizeSearch(c.name)),
          ),
        ],
      ]),
    ),
    items: trackPlan({
      projectId: project.id,
      today: todayInParis(new Date()),
      completeContacts,
      splitOf,
      abandonedMasters,
      sacem,
      rows,
      clearances: (clearances.data ?? []).map((c) => ({
        id: c.id,
        status: c.status,
        updatedAt: c.updated_at,
        termsPending: termsPending.has(c.id),
      })),
      // Retired actions (an agreement no longer needed) leave the Suivi;
      // what waited for them is free.
      items: (items.data ?? [])
        .filter((row) => !plan.dismissed_keys.includes(row.item_key))
        .map((row) => ({
          id: row.id,
          key: row.item_key,
          kind: row.kind as PlanItemKind,
          masterId: row.master_id,
          label: row.label,
          detail: row.detail,
          why: row.why ?? "",
          subject: row.subject,
          creditIds: row.credit_ids,
          status: row.status as PlanItemStatus,
          // The plan's column at launch; the Suivi regroups by current state.
          column: "now",
          dependsOn: row.depends_on,
          responsibleId: row.responsible_person_id,
          responsibleName: row.responsible_person_id
            ? (names.get(row.responsible_person_id) ?? null)
            : null,
          dueOn: row.due_on,
        })),
    }),
  };
}

// Once per request for the same project and viewer (the workflow statuses and
// the Juridique's journey both read it, page loads audit).
export const loadTracking = memoPerRequest(argsKey, readTracking);
