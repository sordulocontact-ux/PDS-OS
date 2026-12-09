import "server-only";

import { tool } from "ai";
import { z } from "zod";

import {
  readSaidDate,
  understood,
} from "@/lib/assistant/propose/said-date-field";
import type { DraftChange } from "@/lib/assistant/drafts";
import { change } from "@/lib/assistant/propose/match";
import {
  proposalResult,
  type ProposeContext,
} from "@/lib/assistant/propose/result";
import {
  isRefusal,
  namedMembers,
  ownedLaunchedProject,
} from "@/lib/assistant/propose/targets";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";

const project = z
  .string()
  .max(200)
  .optional()
  .describe("Titre du projet ; absent = le projet de la page ouverte");

const said = (what: string) =>
  z
    .string()
    .max(60)
    .optional()
    .describe(`${what}, recopié exactement tel que l'utilisateur l'a écrit`);

/**
 * propose_task: a task on a launched project, which only its owner writes.
 * Owner and due date stay the person's choice in the form: PO only pre-fills
 * what the user said.
 */
export function proposeTaskTool({
  access,
  verbatim,
  pagePath,
}: ProposeContext) {
  return tool({
    description:
      "Prépare une tâche sur un projet lancé (liste Travail du projet) : intitulé, personne responsable, échéance. Seul le chef de projet responsable du projet peut en créer. N'enregistre RIEN : l'utilisateur relit le formulaire pré-rempli et enregistre lui-même.",
    inputSchema: z.object({
      project,
      title: z.string().min(1).max(300).describe("Ce qu'il faut faire"),
      assignee: z
        .string()
        .max(100)
        .optional()
        .describe("Nom de la personne responsable"),
      dueDate: said(
        "Échéance, recopiée telle que dite (« vendredi », « 13 octobre », « dans 2 semaines »)",
      ),
    }),
    execute: async (input) => {
      const t = fr.assistantRecords;
      const labels = fr.projectWork.work.add;
      const warnings: string[] = [];
      const target = await ownedLaunchedProject(
        access,
        input.project,
        pagePath,
        warnings,
      );
      if (isRefusal(target)) return target;

      const [assignee] = await namedMembers(
        access,
        input.assignee ? [input.assignee] : [],
        warnings,
      );
      const due = readSaidDate(
        verbatim,
        input.dueDate,
        labels.dueDate,
        warnings,
      );
      const dueDate = due?.date ?? null;
      if (!dueDate) warnings.push(t.dueDateToChoose);

      const changes: DraftChange[] = [];
      change(changes, t.labels.project, null, target.title);
      change(changes, labels.label, null, input.title.trim());
      change(changes, labels.assignee, null, assignee?.name);
      change(changes, labels.dueDate, null, due ? understood(due) : null);

      return proposalResult({
        draft: {
          kind: "task",
          projectId: target.id,
          projectTitle: target.title,
          values: {
            title: input.title.trim(),
            assigneePersonId: assignee?.personId ?? null,
            dueDate: dueDate ?? "",
          },
        },
        title: t.titles.createTask(input.title.trim()),
        changes,
        warnings,
        source: { label: target.title, href: routes.projectWork(target.id) },
      });
    },
  });
}
