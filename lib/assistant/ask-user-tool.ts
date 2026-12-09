import "server-only";

import { tool } from "ai";
import { z } from "zod";

/**
 * ask_user: a question to the user, in a panel that takes the composer's
 * place (QuestionPanel), with the answers to choose from. No `execute`: the
 * turn stops on it and goes on with the user's answer.
 */
export function askUserTool() {
  return tool({
    description:
      "Pose UNE question à l'utilisateur quand tu ne peux pas avancer sans lui : élément introuvable ou ambigu, choix qui change ce que tu vas faire, doublon possible. La question s'affiche à la place de la zone de saisie, avec les réponses proposées (2 à 4, courtes, la plus probable en premier) ; il peut aussi écrire la sienne. N'écris pas la question dans ta réponse. Attends sa réponse avant de continuer. Jamais pour une confirmation de ce qu'il a déjà demandé.",
    inputSchema: z.object({
      question: z.string().trim().min(1).max(300).describe("La question"),
      options: z
        .array(z.string().trim().min(1).max(120))
        .min(2)
        .max(4)
        .describe("Réponses proposées, la plus probable en premier"),
    }),
  });
}
