"use client";

import { RulesForm } from "@/components/legal/confirmation/rules-form";
import { PoQuestion, type PoQuestionNav } from "@/components/ui/po-question";
import { legal } from "@/lib/i18n/fr/legal";
import type { IntakeRule } from "@/lib/legal/intake/themes";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

const fr = { legal };

/**
 * A common choice of the project in the Cadrage juridique (PDS MIC 3, 04),
 * asked once in its theme as PO asks its questions: the agreement by
 * default with a guest artist and a beatmaker (Contrats), « Le dépôt SACEM
 * est-il géré hors PDS ? » (Édition / SACEM). The same form as the
 * Confirmation's « Règles du projet ».
 */
export function RuleCard({
  projectId,
  rule,
  rules,
  position,
  total,
  nav,
  onSaved,
}: {
  projectId: string;
  rule: IntakeRule;
  rules: ProjectRules;
  position: number;
  total: number;
  nav?: PoQuestionNav;
  onSaved: () => void;
}) {
  const t = fr.legal.intake;
  return (
    <PoQuestion
      eyebrow={t.themes[rule === "natures" ? "contracts" : "publishing"]}
      rank={{ position, total }}
      nav={nav}
      title={t.rules[rule]}
    >
      <RulesForm
        projectId={projectId}
        rules={rules}
        fields={[rule]}
        onDone={onSaved}
      />
    </PoQuestion>
  );
}
