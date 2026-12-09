// Drafts of the records PO prepares beyond the catalogue and projects
// (docs/ASSISTANT.md § 3 bis): contract templates, contracts, network
// contacts, tasks, internal meetings, budget lines. Same rule as every draft:
// it pre-fills the real form, a person saves it. Client-safe.

import type {
  BudgetFamily,
  BudgetStatus,
  BudgetTargetKind,
} from "@/lib/budget/types";
import type { Organism, SplitKind } from "@/lib/catalog/master/rules";
import type { ContractType, ContractValues } from "@/lib/contracts/types";
import type { FormRole } from "@/lib/legal/forms/definition";
import type { NetworkListOption } from "@/lib/network/lists-types";
import type { NetworkContactValues } from "@/lib/network/types";

/**
 * A new template, or a new version of one (`seriesId`): templates are never
 * edited (ticket Juridique 03). Null = not said: a new version keeps the
 * current value, read when the form opens. The text is only ever the one
 * the user pasted: PO writes no clause.
 */
export type ContractTemplateDraft = {
  kind: "contractTemplate";
  seriesId: string | null;
  values: {
    name: string | null;
    type: ContractType | null;
    roles: FormRole[] | null;
    usage: string | null;
    body: string | null;
  };
};

/** A contract, created or edited; the follower is chosen in the form when unsaid. */
export type ContractDraft = {
  kind: "contract";
  contractId: string | null;
  values: Omit<ContractValues, "id" | "ownerPersonId"> & {
    ownerPersonId: string | null;
  };
};

/** A person or an organization of the network, created or edited. */
export type NetworkContactDraft = {
  kind: "networkContact";
  contactId: string | null;
  values: Omit<NetworkContactValues, "id">;
};

/**
 * A new list of the Réseau (« Nouvelle liste »): its name and the people
 * PO found in the Réseau by their names (never created by PO). The person
 * keeps or removes them in the form; sharing is theirs to choose.
 */
export type NetworkListDraft = {
  kind: "networkList";
  values: { name: string; contacts: { id: string; name: string }[] };
};

/**
 * People added to a list of the Réseau, taken out of it, or moved to
 * another (Sacha, 09/12/2026): the list and the people found by code, by
 * their names (in the Réseau to add, in the list otherwise). `toList`: where
 * they move, when it was named and found; `lists`: the lists to choose from.
 */
export type NetworkListPeopleDraft = {
  kind: "networkListPeople";
  values: {
    action: "add" | "remove" | "move";
    list: { id: string; name: string };
    toList: { id: string; name: string } | null;
    contacts: { id: string; name: string }[];
    lists: NetworkListOption[];
  };
};

/** A task on a launched project's to-do list, written by its owner. */
export type TaskDraft = {
  kind: "task";
  projectId: string;
  projectTitle: string;
  values: {
    title: string;
    assigneePersonId: string | null;
    // "2027-03-12"; empty when not given.
    dueDate: string;
  };
};

/** An internal meeting (a call without a project). */
export type MeetingDraft = {
  kind: "meeting";
  values: {
    title: string;
    // "2026-10-12T15:30" (Paris, datetime-local); empty = the next round hour.
    occurredAtLocal: string;
    meetingUrl: string;
    attendeeIds: string[];
  };
};

/**
 * The budget a spend goes to: one the reader may write (a project they run,
 * any project for the Finance, an artist's budget, an « autre budget », off
 * budget). `id` null: off budget, or an « autre budget » proposed in the same
 * answer, found by its name (`label`) when the form opens (02/12/2026).
 */
export type SpendTargetDraft = {
  kind: BudgetTargetKind;
  id: string | null;
  label: string;
  // A project the reader does not run, written as the Finance.
  byFinance: boolean;
};

/** A new spend (a budget line) of one budget. */
export type BudgetLineDraft = {
  kind: "budgetLine";
  // Answers before 02/12/2026 carry only a project: `spendTargetOf`.
  projectId?: string;
  projectTitle?: string;
  target?: SpendTargetDraft;
  values: {
    label: string;
    // "1500,50"; empty when not given.
    amount: string;
    // Null = not said: the form starts on "Prévu".
    status: BudgetStatus | null;
    family: BudgetFamily | null;
    note: string;
    // Empty when not given.
    supplierName?: string;
    // "2027-03-12"; empty when not given.
    dueOn?: string;
  };
};

/** The budget of a spend draft, old answers included. */
export function spendTargetOf(draft: BudgetLineDraft): SpendTargetDraft {
  return (
    draft.target ?? {
      kind: "project",
      id: draft.projectId ?? null,
      label: draft.projectTitle ?? "",
      byFinance: false,
    }
  );
}

/** A new « autre budget » of Finance › Budgets: its name and envelope. */
export type CostCenterDraft = {
  kind: "costCenter";
  values: {
    name: string;
    // "10000"; empty when not given.
    amount: string;
  };
};

/**
 * Several spends of one budget, from a table pasted or joined to the
 * question: the import form (« Importer des lignes »), its text written by
 * code from the amounts found in the user's own table. Never off budget.
 */
export type SpendImportDraft = {
  kind: "spendImport";
  target: SpendTargetDraft;
  // Tab separated, with the header `parseBudgetImport` reads.
  text: string;
  rows: number;
  totalCents: number;
};

export const TITLE_ITEMS = [
  "contributor",
  "session",
  "track",
  "split",
  "rights",
  "declaration",
] as const;
export type TitleItem = (typeof TITLE_ITEMS)[number];

/**
 * A new line of a title's file (credit, session, track, share), its rights,
 * or a declaration to a collecting society: the form of the title page,
 * pre-filled by field name.
 */
export type TitleItemDraft = {
  kind: "titleItem";
  item: TitleItem;
  masterId: string;
  masterTitle: string;
  // The form's fixed choice: the kind of a share, the society declared to.
  splitKind: SplitKind;
  organism: Organism | null;
  defaults: Record<string, string>;
};

export type RecordDraft =
  | ContractTemplateDraft
  | ContractDraft
  | NetworkContactDraft
  | NetworkListDraft
  | NetworkListPeopleDraft
  | TaskDraft
  | MeetingDraft
  | BudgetLineDraft
  | CostCenterDraft
  | SpendImportDraft
  | TitleItemDraft;

export const RECORD_DRAFT_KINDS = [
  "contractTemplate",
  "contract",
  "networkContact",
  "networkList",
  "networkListPeople",
  "task",
  "meeting",
  "budgetLine",
  "costCenter",
  "spendImport",
  "titleItem",
] as const satisfies readonly RecordDraft["kind"][];
