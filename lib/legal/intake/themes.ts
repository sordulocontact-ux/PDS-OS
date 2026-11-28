// The Cadrage juridique in four themes (retours d'Ibé « PDS MIC 3 », 04):
// Participants et crédits → Contrats → Édition / SACEM → Contrôle final.
// They group the questions and the project's common choices (said once,
// then only the exceptions title by title); they are not steps of the
// journey (État des lieux, Cadrage juridique, Confirmation, Plan stay). Pure.

import { answerKey } from "@/lib/legal/intake/questions";
import type { IntakeQuestion, QuestionKey } from "@/lib/legal/intake/types";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

export const INTAKE_THEMES = [
  "people",
  "contracts",
  "publishing",
  "control",
] as const;
export type IntakeTheme = (typeof INTAKE_THEMES)[number];

/** A borrowed element needs its rights holders' authorization: a contract
 * matter, asked with the existing agreements. */
export const THEME_OF: Record<QuestionKey, IntakeTheme> = {
  contributors: "people",
  third_party: "contracts",
  agreements: "contracts",
  publisher: "publishing",
};

/** A common choice of the project, asked once in its theme. */
export type IntakeRule = "natures" | "sacem";

export type IntakeItem =
  | {
      kind: "question";
      key: string;
      theme: IntakeTheme;
      answered: boolean;
      question: IntakeQuestion;
    }
  | {
      kind: "rule";
      key: string;
      theme: IntakeTheme;
      answered: boolean;
      rule: IntakeRule;
    };

/** The questions and the common choices, theme by theme, each theme's
 * questions in the order the code asks them, its common choice last. */
export function intakeItems(
  questions: IntakeQuestion[],
  rules: ProjectRules,
): IntakeItem[] {
  const ofTheme = (theme: IntakeTheme): IntakeItem[] =>
    questions
      .filter((q) => THEME_OF[q.key] === theme)
      .map((q) => ({
        kind: "question",
        key: answerKey(q.key, q.masterId),
        theme,
        answered: q.answered,
        question: q,
      }));
  return [
    ...ofTheme("people"),
    ...ofTheme("contracts"),
    {
      kind: "rule",
      key: "rule:natures",
      theme: "contracts",
      answered: rules.artistNature !== null && rules.beatmakerNature !== null,
      rule: "natures",
    },
    ...ofTheme("publishing"),
    {
      kind: "rule",
      key: "rule:sacem",
      theme: "publishing",
      answered: rules.sacemManagedOutside !== null,
      rule: "sacem",
    },
  ];
}

export type ThemeProgress = {
  theme: IntakeTheme;
  answered: number;
  total: number;
  state: "done" | "current" | "todo";
};

/** Each theme, answered or not, the theme of `active` current; « Contrôle
 * final » is current once everything is answered. */
export function themeProgress(
  items: IntakeItem[],
  active: IntakeItem | undefined,
): ThemeProgress[] {
  const allDone = items.every((i) => i.answered);
  return INTAKE_THEMES.map((theme) => {
    const own = items.filter((i) => i.theme === theme);
    const answered = own.filter((i) => i.answered).length;
    const state =
      theme === "control"
        ? allDone
          ? "current"
          : "todo"
        : active?.theme === theme
          ? "current"
          : answered === own.length
            ? "done"
            : "todo";
    return { theme, answered, total: own.length, state };
  });
}
