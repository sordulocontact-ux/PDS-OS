"use server";

import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { loadBudget } from "@/lib/budget/queries";
import type { BudgetLever, ExpenseTarget } from "@/lib/budget/types";
import { resolveTarget } from "@/lib/assistant/spend-target";
import type { SpendTargetDraft } from "@/lib/assistant/draft-records";
import {
  templateLines,
  type BudgetTemplate,
} from "@/lib/finance/budget-queries";
import type { EnvelopeKind } from "@/lib/finance/envelopes";
import { createClient } from "@/lib/supabase/server";
import type { MeetingFormData } from "@/components/calls/new-meeting-button";
import { nextRoundHourInput } from "@/lib/calls/format";
import { loadCallContacts } from "@/lib/calls/invite";
import type { ContractType } from "@/lib/contracts/types";
import { loadMembers, type Member } from "@/lib/framing/related";
import {
  getMasterRights,
  listMasterDeclarations,
  listMasterSessions,
  listMasterSplits,
} from "@/lib/catalog/master/queries";
import {
  splitTotal,
  type MasterDeclaration,
  type MasterRights,
  type MasterSession,
  type Organism,
  type SplitKind,
} from "@/lib/catalog/master/rules";
import { listTemplateSeries } from "@/lib/legal/contracts/templates";
import type { FormRole } from "@/lib/legal/forms/definition";
import { googleMeetConfigured } from "@/lib/integrations/google-calendar";

// What PO's review panel needs to show the real form of a record draft
// (draft-records.ts), read with the user's session when it opens.

export type TemplateCurrent = {
  name: string;
  type: ContractType;
  roles: FormRole[];
  usage: string;
  body: string;
  source: { path: string; name: string } | null;
};

export type TemplateFormData = {
  organizationId: string;
  current: TemplateCurrent | null;
};

/** The template form's organization (where a source file goes) and, for a
 * new version, the latest version of the series it starts from. */
export async function loadTemplateForm(
  seriesId: string | null,
): Promise<TemplateFormData | null> {
  const access = await requireApproved();
  if (!can(access, "manage_legal") || !access.organizationId) return null;
  const organizationId = access.organizationId;
  if (!seriesId) return { organizationId, current: null };
  if (!z.uuid().safeParse(seriesId).success) return null;
  const series = (await listTemplateSeries(access)).find(
    (s) => s.seriesId === seriesId,
  );
  return {
    organizationId,
    current: series
      ? {
          name: series.name,
          type: series.type,
          roles: series.roles,
          usage: series.usage ?? "",
          body: series.body,
          source: series.source,
        }
      : null,
  };
}

/** Who a task may go to. */
export async function loadTaskMembers(): Promise<Member[]> {
  return loadMembers(await requireApproved());
}

/** Who to invite, whether Google makes the Meet link, the default time. */
export async function loadMeetingForm(): Promise<MeetingFormData> {
  const access = await requireApproved();
  const [members, contacts] = await Promise.all([
    loadMembers(access),
    loadCallContacts(),
  ]);
  return {
    members: members.filter((member) => member.personId !== access.personId),
    contacts,
    googleMeet: googleMeetConfigured(),
    defaultOccurredAt: nextRoundHourInput(new Date()),
  };
}

/** The project's selected levers, the ones a spend can serve. */
async function loadBudgetLevers(projectId: string): Promise<BudgetLever[]> {
  if (!z.uuid().safeParse(projectId).success) return [];
  return (await loadBudget(projectId)).levers;
}

export type SpendFormData = {
  // Where a proof is uploaded.
  organizationId: string | null;
  // Null: the budget of the draft is not found (not saved yet).
  target: ExpenseTarget | null;
  // The selected levers of a project, the ones a spend can serve.
  levers: BudgetLever[];
};

/** What the form of a spend draft needs: its budget, found by id or name,
 * the proof's organization and, for a project, its levers. */
export async function loadSpendForm(
  input: SpendTargetDraft,
): Promise<SpendFormData> {
  await requireApproved();
  const { organizationId, target } = await resolveTarget(input);
  return {
    organizationId,
    target,
    levers: target?.kind === "project" ? await loadBudgetLevers(target.id) : [],
  };
}

/** The envelope an import draft goes to, found by id or name; null when
 * not found (or off budget, which an import never is). */
export async function loadImportTarget(
  input: SpendTargetDraft,
): Promise<{ kind: EnvelopeKind; id: string; label: string } | null> {
  await requireApproved();
  const { target } = await resolveTarget(input);
  if (!target || target.kind === "off_budget") return null;
  return { kind: target.kind, id: target.id, label: target.label };
}

/** The templates a new budget may start from (the Finance's). */
export async function loadCostCenterTemplates(): Promise<BudgetTemplate[]> {
  const access = await requireApproved();
  if (!can(access, "manage_finance")) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("finance_budget_templates")
    .select("id, name, lines")
    .is("archived_at", null)
    .order("name");
  return (data ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    lines: templateLines(t.lines),
  }));
}

export type TitleItemForm = {
  // A track's sessions to attach it to.
  sessions: MasterSession[];
  // What a new share may take (the kind's remainder, computed by code).
  available: number;
  rights: MasterRights;
  // The declaration already noted for this society: edited, not doubled.
  declaration: MasterDeclaration | null;
};

/** What the title page's form of a title item draft needs. */
export async function loadTitleItemForm(
  masterId: string,
  splitKind: SplitKind,
  organism: Organism | null,
): Promise<TitleItemForm> {
  await requireApproved();
  if (!z.uuid().safeParse(masterId).success) throw new Error("invalid id");
  const [{ sessions }, { splits }, rights, { declarations }] =
    await Promise.all([
      listMasterSessions(masterId),
      listMasterSplits(masterId),
      getMasterRights(masterId),
      listMasterDeclarations(masterId),
    ]);
  return {
    sessions,
    available: splitTotal(splits, splitKind).remaining,
    rights: rights ?? { iswc: null, rightsHolder: null, rightsYear: null },
    declaration: declarations.find((d) => d.organism === organism) ?? null,
  };
}
