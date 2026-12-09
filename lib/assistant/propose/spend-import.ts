import "server-only";

import { tool } from "ai";
import { z } from "zod";

import type { SpendTargetDraft } from "@/lib/assistant/draft-records";
import {
  centsToEuros,
  type DraftChange,
  type DraftProposal,
} from "@/lib/assistant/drafts";
import {
  budgetFields,
  family,
  flat,
  said,
  saidCents,
  targetLine,
} from "@/lib/assistant/propose/budget";
import { change } from "@/lib/assistant/propose/match";
import {
  settleProposals,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import { readSaidDate } from "@/lib/assistant/propose/said-date-field";
import { isRefusal, spendTarget } from "@/lib/assistant/propose/targets";
import { parseSaidSpendStatus, type Verbatim } from "@/lib/assistant/verbatim";
import type { BudgetFamily, BudgetStatus } from "@/lib/budget/types";
import { parseBudgetImport } from "@/lib/finance/budget-import";
import { fr } from "@/lib/i18n/fr";

export type SpendRow = {
  label: string;
  family: BudgetFamily | null;
  cents: number;
  supplier: string | null;
  dueOn: string | null;
  status: BudgetStatus;
};

/** A cell of the import's text: one line, quoted when it holds a quote. */
function cell(value: string): string {
  const one = flat(value);
  return one.includes('"') ? `"${one.replaceAll('"', '""')}"` : one;
}

/**
 * The text of « Importer des lignes », tab separated, with the header and
 * the words `parseBudgetImport` reads back as they are: the poste's French
 * name, the amount as "1500,50", the day as "2027-01-15", the status's name.
 */
export function spendImportText(rows: SpendRow[]): string {
  const b = fr.budget;
  return [
    fr.assistantRecords.importColumns.join("\t"),
    ...rows.map((r) =>
      [
        r.label,
        r.family ? b.families[r.family] : "",
        centsToEuros(r.cents),
        r.supplier ?? "",
        r.dueOn ?? "",
        b.statuses[r.status],
      ]
        .map(cell)
        .join("\t"),
    ),
  ].join("\n");
}

const listed = (labels: string[]) =>
  [
    ...labels.slice(0, 5).map((l) => `« ${l} »`),
    ...(labels.length > 5 ? ["…"] : []),
  ].join(", ");

export type RowInput = {
  label: string;
  amount?: string;
  family?: BudgetFamily;
  status?: string;
  supplier?: string;
  dueDate?: string;
};

/** The rows kept (amount found in the user's words), and what was left out,
 * said in warnings written by code. */
export function readRows(
  verbatim: Verbatim,
  input: RowInput[],
  warnings: string[],
) {
  const details = fr.budget.spendDetails;
  const t = fr.assistantRecords;
  const rows: SpendRow[] = [];
  const skipped: string[] = [];
  const dropped = {
    status: [] as string[],
    supplier: [] as string[],
    dueOn: [] as string[],
  };
  for (const row of input) {
    const label = flat(row.label).slice(0, 200);
    const cents = saidCents(verbatim, row.amount);
    if (!label || cents === null) {
      skipped.push(label || row.label);
      continue;
    }
    const statusQuote = verbatim.quote(row.status);
    const status = statusQuote ? parseSaidSpendStatus(statusQuote) : null;
    if (row.status && !status) dropped.status.push(label);
    const supplier = verbatim.quote(row.supplier);
    if (row.supplier && !supplier) dropped.supplier.push(label);
    const due = readSaidDate(verbatim, row.dueDate, details.dueOn, []);
    if (row.dueDate && !due) dropped.dueOn.push(label);
    rows.push({
      label,
      family: row.family ?? null,
      cents,
      supplier: supplier ? flat(supplier).slice(0, 200) : null,
      dueOn: due?.date ?? null,
      status: status ?? "planned",
    });
  }
  if (skipped.length)
    warnings.push(t.rowsSkipped(skipped.length, listed(skipped)));
  const fields = [
    [fr.budget.form.status, dropped.status],
    [details.supplier, dropped.supplier],
    [details.dueOn, dropped.dueOn],
  ] as const;
  for (const [field, labels] of fields)
    if (labels.length)
      warnings.push(t.rowsFieldDropped(field, labels.length, listed(labels)));
  return rows;
}

/** One row of a table, its values as written. Shared with propose_budgets. */
export const spendRowSchema = z.object({
  label: z.string().min(1).max(200).describe("Libellé de la ligne"),
  amount: said("Montant de la ligne"),
  family,
  status: said("Statut de la ligne (« payé », « devis », « engagé »)"),
  supplier: z
    .string()
    .max(200)
    .optional()
    .describe("Fournisseur, tel qu'écrit"),
  dueDate: said("Échéance de la ligne"),
});

/** The draft of « Importer des lignes » for the rows kept: rows and total
 * are those `parseBudgetImport` reads from the text written here, so the
 * card and the form's preview say the same. Shared with propose_budgets. */
export function spendImportProposal(
  target: SpendTargetDraft,
  kept: SpendRow[],
  warnings: string[],
): DraftProposal {
  const t = fr.assistantRecords;
  const text = spendImportText(kept);
  const { rows } = parseBudgetImport(text);
  const totalCents = rows.reduce((sum, r) => sum + r.cents, 0);
  const changes: DraftChange[] = [];
  change(changes, t.labels.budget, null, targetLine(target));
  change(changes, t.labels.rows, null, String(rows.length));
  change(changes, t.labels.total, null, `${centsToEuros(totalCents)} €`);
  return {
    draft: { kind: "spendImport", target, text, rows: rows.length, totalCents },
    title: t.titles.importSpends(rows.length, target.label),
    changes,
    warnings,
  };
}

/**
 * propose_spend_import: several spends of one budget, from a table pasted
 * or joined. Opens « Importer des lignes » pre-filled; rows and total are
 * those `parseBudgetImport` reads from the text written here, so the card
 * and the form's preview say the same.
 */
export function proposeSpendImportTool({
  access,
  verbatim,
  pagePath,
}: ProposeContext) {
  return tool({
    description:
      "Prépare l'import de plusieurs dépenses d'UN budget (projet, artiste ou autre budget) : les lignes d'un tableau collé ou joint, avec pour chacune libellé, montant, poste, statut, fournisseur et échéance recopiés tels qu'écrits dans le tableau. Un appel par budget EXISTANT (un budget créé dans le même tour : ses lignes vont dans propose_budgets). À n'appeler que si l'utilisateur demande d'ajouter les lignes : toutes lues sans doute, elles sont ENREGISTRÉES aussitôt ; sinon elles restent à valider sous la réponse (« Importer des lignes » pré-rempli).",
    inputSchema: z.object({
      ...budgetFields,
      rows: z.array(spendRowSchema).min(1).max(200),
    }),
    execute: async (input) => {
      const t = fr.assistantRecords;
      const warnings: string[] = [];
      const pick = await spendTarget(access, input, pagePath, warnings);
      if (isRefusal(pick)) return pick;

      const kept = readRows(verbatim, input.rows, warnings);
      if (kept.length === 0)
        return { facts: [t.noRows, ...warnings], sources: [pick.source] };
      return settleProposals(
        [spendImportProposal(pick.target, kept, warnings)],
        {
          sources: [pick.source],
        },
      );
    },
  });
}
