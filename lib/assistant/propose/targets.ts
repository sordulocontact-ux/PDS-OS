import "server-only";

import type { SpendTargetDraft } from "@/lib/assistant/draft-records";
import { pageRecord } from "@/lib/assistant/page-context";
import {
  findNamed,
  foldName,
  matchByName,
} from "@/lib/assistant/propose/match";
import type { Source } from "@/lib/assistant/sources";
import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { loadExpenseTargets } from "@/lib/budget/target-actions";
import type { ExpenseTarget } from "@/lib/budget/types";
import { loadMembers, type Member } from "@/lib/framing/related";
import { fr } from "@/lib/i18n/fr";
import { financeBudgets } from "@/lib/i18n/fr/finance-budgets";
import { canEditProject } from "@/lib/projects/edit-access";
import { listProjects } from "@/lib/projects/queries";
import type { ProjectListItem } from "@/lib/projects/types";

// What a proposal points at, found by code: a project by its name or the page
// PO was opened from, a member by their name. Never an id from the model.

type Refusal = { facts: string[]; sources: [] };
const refuse = (fact: string): Refusal => ({ facts: [fact], sources: [] });

/**
 * The launched project a task or a budget line goes into, written only by its
 * owner (is_project_owner in SQL): named, or the open page's project.
 */
export async function ownedLaunchedProject(
  access: Access,
  name: string | undefined,
  pagePath: string | null | undefined,
  warnings: string[],
): Promise<ProjectListItem | Refusal> {
  const t = fr.assistantRecords;
  const { projects } = await listProjects();
  const page = pageRecord(pagePath);
  const project = name?.trim()
    ? findNamed(projects, name, (p) => p.title, warnings)
    : page?.kind === "project"
      ? (projects.find((p) => p.id === page.id) ?? null)
      : null;
  if (!project)
    return refuse(
      name
        ? fr.assistant.drafts.notFound(t.what.project, name)
        : t.whichProject,
    );
  if (project.status !== "launched")
    return refuse(t.notLaunched(project.title));
  if (!canEditProject(access, project))
    return refuse(t.notOwner(project.title));
  return project;
}

// « hors budget », « aucun budget »: no longer a place for a spend (Ibé,
// 30/11/2026), the answer says to choose or create a budget.
const OFF_BUDGET = /^(?:hors|aucun|sans) budget$/;
const FINANCE_PAGE =
  /^\/app\/finance\/budgets\/(projet|artiste|centre)\/([0-9a-f-]{36})/;
const PAGE_KINDS = {
  projet: "project",
  artiste: "artist",
  centre: "cost_center",
} as const;

/** The budget of the open page: a project, an artist, a Finance envelope. */
function pageBudget(path: string | null | undefined) {
  const finance = path ? FINANCE_PAGE.exec(path) : null;
  if (finance)
    return {
      kind: PAGE_KINDS[finance[1] as keyof typeof PAGE_KINDS],
      id: finance[2],
    };
  const page = pageRecord(path);
  return page && page.kind !== "master" ? page : null;
}

/** « Néons (projet) », as the refusals list them. */
function describeTarget(t: ExpenseTarget): string {
  const kinds = fr.budget.form.targetKinds;
  return `${t.label} (${kinds[t.kind].toLowerCase()})`;
}

function picked(
  t: ExpenseTarget,
  finance: boolean,
): { target: SpendTargetDraft; source: Source } {
  const label = t.label;
  const href =
    t.kind === "project"
      ? t.byFinance
        ? routes.financeBudget("projet", t.id)
        : routes.projectBudget(t.id)
      : t.kind === "artist"
        ? finance
          ? routes.financeBudget("artiste", t.id)
          : routes.artistBudget(t.id)
        : t.kind === "cost_center"
          ? routes.financeBudget("centre", t.id)
          : routes.financeSpends;
  return {
    target: {
      kind: t.kind,
      id: t.id,
      label,
      byFinance: !!t.byFinance,
    },
    source: { label, href },
  };
}

/**
 * The budget a spend goes to, among those the reader may write (the list of
 * « Ajouter une dépense », loadExpenseTargets): named (`kind` settles a
 * project and an artist of the same name), else the open page's. `newBudget`:
 * an « autre budget » proposed in the same answer (propose_budgets), kept by
 * its name and found when the form opens. The database still decides on
 * saving.
 */
export async function spendTarget(
  access: Access,
  input: {
    budget?: string;
    budgetKind?: "project" | "artist" | "cost_center";
    newBudget?: boolean;
  },
  pagePath: string | null | undefined,
  warnings: string[],
): Promise<{ target: SpendTargetDraft; source: Source } | Refusal> {
  const t = fr.assistantRecords;
  const name = input.budget?.trim() ?? "";
  const finance = can(access, "manage_finance");
  const { targets } = await loadExpenseTargets();
  const centers = targets.filter((x) => x.kind === "cost_center");
  if (input.newBudget && name) {
    if (!finance) return refuse(t.forbiddenBudgets);
    const same = centers.find((x) => foldName(x.label) === foldName(name));
    if (same) return picked(same, finance);
    warnings.push(t.pendingBudget(name));
    return {
      target: { kind: "cost_center", id: null, label: name, byFinance: false },
      source: { label: financeBudgets.title, href: routes.financeBudgets },
    };
  }
  if (name && OFF_BUDGET.test(foldName(name)))
    return refuse(
      t.offBudgetRefused(
        finance,
        centers.map((x) => x.label),
      ),
    );
  if (targets.length === 0) return refuse(t.noSpendTargets(finance));
  let found: ExpenseTarget | null = null;
  if (name) {
    const pool = targets.filter(
      (x) => !input.budgetKind || x.kind === input.budgetKind,
    );
    const same = pool.filter((x) => foldName(x.label) === foldName(name));
    if (same.length > 1)
      return refuse(
        t.budgetAmbiguous(name, same.map(describeTarget).join(", ")),
      );
    found = findNamed(pool, name, (x) => x.label, warnings);
  } else {
    const page = pageBudget(pagePath);
    found = page
      ? (targets.find((x) => x.kind === page.kind && x.id === page.id) ?? null)
      : null;
  }
  if (found) return picked(found, finance);

  // A project the reader sees but does not run.
  const page = name ? null : pageBudget(pagePath);
  if (name || page?.kind === "project") {
    const { projects } = await listProjects();
    const project = name
      ? matchByName(projects, name, (p) => p.title)
      : projects.find((p) => p.id === page?.id);
    const writable = targets.some((x) => x.id === project?.id);
    if (project && !writable) return refuse(t.notOwnerSpend(project.title));
  }
  const list = targets.slice(0, 6).map(describeTarget).join(", ");
  return refuse(
    name ? t.budgetNotFound(name, list, finance) : t.whichBudget(list),
  );
}

export function isRefusal<T>(value: T | Refusal): value is Refusal {
  return typeof value === "object" && value !== null && "facts" in value;
}

/** Members matched by name; an unknown name is said, never guessed. */
export async function namedMembers(
  access: Access,
  names: readonly string[],
  warnings: string[],
): Promise<Member[]> {
  if (names.length === 0) return [];
  const members = await loadMembers(access);
  return names.flatMap((name) => {
    const found = findNamed(members, name, (m) => m.name, warnings);
    if (!found) warnings.push(fr.assistantRecords.unknownMember(name));
    return found ? [found] : [];
  });
}
