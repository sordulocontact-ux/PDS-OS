import "server-only";

import { tool } from "ai";
import { z } from "zod";

import type { SpendTargetDraft } from "@/lib/assistant/draft-records";
import { centsToEuros, type DraftChange } from "@/lib/assistant/drafts";
import { change } from "@/lib/assistant/propose/match";
import {
  settleProposals,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import {
  readSaidDate,
  understood,
} from "@/lib/assistant/propose/said-date-field";
import { isRefusal, spendTarget } from "@/lib/assistant/propose/targets";
import {
  parseSaidEuros,
  parseSaidSpendStatus,
  type Verbatim,
} from "@/lib/assistant/verbatim";
import { BUDGET_FAMILIES } from "@/lib/budget/types";
import { fr } from "@/lib/i18n/fr";

// Spends and budgets prepared by PO (ticket « PO : créer des dépenses et des
// budgets (depuis un Excel) », 02/12/2026). Every amount, state and date is
// the user's own, checked word for word and read by code; the budget is
// found by code among those the reader may write. A complete one, without
// a doubt, is saved at once (settleProposals, 07/12/2026); the others wait.
// One spend here and the helpers shared with propose_budgets (budgets.ts)
// and propose_spend_import (spend-import.ts).

export const said = (what: string) =>
  z
    .string()
    .max(60)
    .optional()
    .describe(`${what}, recopié exactement tel que l'utilisateur l'a écrit`);

export const budgetFields = {
  budget: z
    .string()
    .max(200)
    .optional()
    .describe(
      "Budget visé : titre d'un projet, nom d'un artiste, nom d'un autre budget de Finance (« Hors budget » n'existe plus : tout entre dans un budget) ; absent = le budget de la page ouverte",
    ),
  budgetKind: z
    .enum(["project", "artist", "cost_center"])
    .optional()
    .describe(
      "Seulement si un projet, un artiste ou un autre budget portent le même nom : project, artist ou cost_center (autre budget)",
    ),
  newBudget: z
    .boolean()
    .optional()
    .describe(
      "true seulement pour un autre budget proposé dans cette même réponse par propose_budgets, pas encore créé : budget = exactement le même nom",
    ),
};

export const family = z
  .enum(BUDGET_FAMILIES)
  .optional()
  .describe(
    "Poste (transport, hébergement, restauration, livraison de repas, per diem, studio, prestations, photo et vidéo…), seulement s'il est clair",
  );

export const flat = (value: string) => value.replace(/[\t\r\n]+/g, " ").trim();

/** « Néons (projet) », or « Structure (à créer) » for a budget proposed in
 * the same answer. */
export function targetLine(target: SpendTargetDraft): string {
  const kinds = fr.budget.form.targetKinds;
  if (!target.id) return fr.assistant.drafts.toCreate(target.label);
  return `${target.label} (${kinds[target.kind].toLowerCase()})`;
}

/** A quoted amount read by code; null when not the user's own words. */
export function saidCents(verbatim: Verbatim, raw: string | undefined) {
  const quote = verbatim.quote(raw);
  return quote ? parseSaidEuros(quote) : null;
}

/**
 * propose_budget_line: one spend, to any budget the reader may write (the
 * list of « Ajouter une dépense »).
 */
export function proposeBudgetLineTool({
  access,
  verbatim,
  pagePath,
}: ProposeContext) {
  return tool({
    description:
      "Prépare UNE dépense dans un budget que l'utilisateur peut écrire : un projet qu'il mène (tous les projets pour la Finance), un artiste, ou un autre budget de Finance. Tout entre dans un budget : si l'utilisateur dit « hors budget », la fonction répond qu'il faut en choisir un (ou en créer un avec propose_budgets). Champs : libellé, montant, statut (estimé, devis, engagé, facturé, payé), poste, fournisseur, échéance, note. Plusieurs lignes d'un même budget : propose_spend_import. À n'appeler que si l'utilisateur demande d'ajouter la dépense : complète et sans doute (montant, budget retrouvés dans ses mots), elle est ENREGISTRÉE aussitôt ; sinon elle reste à valider sous la réponse.",
    inputSchema: z.object({
      ...budgetFields,
      label: z.string().min(1).max(200).describe("Ce que paie la dépense"),
      amount: said("Montant en euros"),
      status: said(
        "Statut de la dépense dans les mots de l'utilisateur (« déjà payé », « engagé », « devis »)",
      ),
      family,
      supplier: z
        .string()
        .max(200)
        .optional()
        .describe("Fournisseur, recopié tel qu'écrit"),
      dueDate: said("Échéance (« 15/01/2027 », « vendredi »)"),
      note: z.string().max(1000).optional(),
    }),
    execute: async (input) => {
      const t = fr.assistantRecords;
      const labels = fr.budget.form;
      const details = fr.budget.spendDetails;
      const notSaid = fr.assistant.drafts.notSaid;
      const warnings: string[] = [];
      const pick = await spendTarget(access, input, pagePath, warnings);
      if (isRefusal(pick)) return pick;

      const cents = saidCents(verbatim, input.amount);
      if (input.amount && cents === null) warnings.push(notSaid(labels.amount));
      const statusQuote = verbatim.quote(input.status);
      const status = statusQuote ? parseSaidSpendStatus(statusQuote) : null;
      if (input.status && !status) warnings.push(notSaid(labels.status));
      const supplier = verbatim.quote(input.supplier);
      if (input.supplier && !supplier) warnings.push(notSaid(details.supplier));
      const due = readSaidDate(
        verbatim,
        input.dueDate,
        details.dueOn,
        warnings,
      );
      const label = flat(input.label);

      const changes: DraftChange[] = [];
      change(changes, t.labels.budget, null, targetLine(pick.target));
      change(changes, labels.label, null, label);
      change(
        changes,
        labels.amount,
        null,
        cents !== null ? `${centsToEuros(cents)} €` : null,
      );
      change(
        changes,
        labels.status,
        null,
        status ? fr.budget.statuses[status] : null,
      );
      change(
        changes,
        labels.family,
        null,
        input.family ? fr.budget.families[input.family] : null,
      );
      change(changes, details.supplier, null, supplier);
      change(changes, details.dueOn, null, due ? understood(due) : null);
      change(changes, labels.note, null, input.note?.trim());

      return settleProposals(
        [
          {
            draft: {
              kind: "budgetLine",
              target: pick.target,
              values: {
                label,
                amount: centsToEuros(cents),
                status,
                family: input.family ?? null,
                note: input.note?.trim() ?? "",
                supplierName: supplier ?? "",
                dueOn: due?.date ?? "",
              },
            },
            title: t.titles.createBudgetLine(label),
            changes,
            warnings,
          },
        ],
        { sources: [pick.source] },
      );
    },
  });
}
