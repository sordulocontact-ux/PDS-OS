import "server-only";

import { tool } from "ai";
import { z } from "zod";

import {
  centsToEuros,
  type DraftChange,
  type DraftProposal,
} from "@/lib/assistant/drafts";
import { flat, said, saidCents } from "@/lib/assistant/propose/budget";
import { change } from "@/lib/assistant/propose/match";
import {
  settleProposals,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import {
  readRows,
  spendImportProposal,
  spendRowSchema,
} from "@/lib/assistant/propose/spend-import";
import { can } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { financeBudgets } from "@/lib/i18n/fr/finance-budgets";
import { createClient } from "@/lib/supabase/server";

// The largest envelope the database takes (finance_cost_centers_budget_check).
const MAX_CENTS = 100_000_000_000;

/**
 * propose_budgets: « autres budgets » of Finance › Budgets, each with the
 * spends of its table. Asked for by the user, what is complete and without a
 * doubt is saved at once, a budget before its lines (settleProposals); the
 * rest waits, shown one at a time (DraftBatchCard). The Finance only.
 */
export function proposeBudgetsTool({ access, verbatim }: ProposeContext) {
  return tool({
    description:
      "Ajoute un ou plusieurs autres budgets de Finance › Budgets (structure, vie quotidienne, salaires…) : nom et montant de chacun, et, si le tableau les donne, ses dépenses (lines) dans le même appel. À n'appeler que si l'utilisateur demande de les ajouter : ce qui est complet et sans doute (montants retrouvés dans ses mots) est ENREGISTRÉ aussitôt, le budget avant ses dépenses ; le reste attend sa validation sous la réponse. Un budget qui existe déjà n'est pas recréé : ses dépenses y vont. Réservé à la Finance (direction, business). Ne crée ni le budget d'un artiste (il s'ouvre sur sa fiche, onglet Business) ni celui d'un projet (fixé à sa création) : indique la page.",
    inputSchema: z.object({
      budgets: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(120).describe("Nom du budget"),
            amount: said("Montant de l'enveloppe en euros"),
            lines: z
              .array(spendRowSchema)
              .max(200)
              .optional()
              .describe("Dépenses de ce budget, lignes du tableau"),
          }),
        )
        .min(1)
        .max(20),
    }),
    execute: async (input) => {
      const t = fr.assistantRecords;
      const form = financeBudgets.centerForm;
      if (!can(access, "manage_finance"))
        return { facts: [t.forbiddenBudgets], sources: [] };
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("finance_cost_centers")
        .select("id, name")
        .is("archived_at", null);
      // The database refuses a taken name anyway (nameTaken on saving).
      if (error) console.error("propose_budgets:", error.message);
      // Same rule as finance_cost_centers_name_key: lower(name).
      const key = (name: string) => name.trim().toLowerCase();
      const taken = new Map((data ?? []).map((c) => [key(c.name), c]));
      const proposed = new Set<string>();
      const warnings: string[] = [];
      const proposals: DraftProposal[] = [];
      for (const budget of input.budgets) {
        const name = flat(budget.name);
        const existing = taken.get(key(name));
        if (proposed.has(key(name))) {
          warnings.push(t.budgetTwice(name));
          continue;
        }
        proposed.add(key(name));
        if (existing) warnings.push(t.budgetExists(name));
        else {
          const cents = saidCents(verbatim, budget.amount);
          const valid = cents !== null && cents > 0 && cents <= MAX_CENTS;
          const changes: DraftChange[] = [];
          change(changes, form.name, null, name);
          change(
            changes,
            form.amount,
            null,
            valid ? `${centsToEuros(cents)} €` : null,
          );
          proposals.push({
            draft: {
              kind: "costCenter",
              values: { name, amount: valid ? centsToEuros(cents) : "" },
            },
            title: t.titles.createBudget(name),
            changes,
            warnings:
              budget.amount && !valid
                ? [fr.assistant.drafts.notSaid(form.amount)]
                : [],
          });
        }
        if (!budget.lines?.length) continue;
        // Its spends, found by the budget's name once it is saved.
        const rowWarnings: string[] = [];
        const kept = readRows(verbatim, budget.lines, rowWarnings);
        if (kept.length === 0) {
          warnings.push(...rowWarnings);
          continue;
        }
        proposals.push(
          spendImportProposal(
            {
              kind: "cost_center",
              id: existing?.id ?? null,
              label: existing?.name ?? name,
              byFinance: false,
            },
            kept,
            rowWarnings,
          ),
        );
      }
      return settleProposals(proposals, {
        warnings,
        sources: [{ label: financeBudgets.title, href: routes.financeBudgets }],
      });
    },
  });
}
