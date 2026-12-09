import { notFound, redirect } from "next/navigation";

import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { LotButton } from "@/components/legal/plan/lot-button";
import { routes } from "@/lib/auth/redirects";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { demarcheOfItem } from "@/lib/legal/demarches/build";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { scopeEntryHref } from "@/lib/legal/points";
import { legalProjectTitles } from "@/lib/legal/title-contracts";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import { legalTitlePlanKey } from "@/lib/ui/legal-steps";

const fr = { legalDemarches };

/**
 * « Ajouter au plan », a step of a collective's title whose split and SACEM
 * the plan launched before it does not hold (audit du 29/11/2026: the step
 * opened the Plan d'action of « Projet » and the title was lost): the
 * démarches it adds, named as the journey will name them, then the gesture
 * (the Plan d'action's own, which adds every new action of the project at
 * once, said when there are others). Once added, the address opens the
 * title's next step.
 */
export async function TitlePlanStep({
  projectId,
  titleId,
}: {
  projectId: string;
  titleId: string;
}) {
  const [ctx, layout, titles] = await Promise.all([
    legalJourneyContext(projectId),
    legalTitleLayout(projectId),
    legalProjectTitles(projectId),
  ]);
  if (!layout || !layout.titleIds.includes(titleId)) notFound();
  const key = legalTitlePlanKey(titleId);
  const scope = layout.scopes.find((s) => s.titleId === titleId);
  const step = scope?.steps.find((s) => s.key === key);
  if (!scope || !step || ctx.tracking.state !== "tracking") {
    const first = scope && scopeEntryHref(layout, scope);
    redirect(first || routes.projectLegal(projectId));
  }
  const t = fr.legalDemarches.titlePlan;
  const masterId = titles.find((title) => title.id === titleId)?.master?.id;
  const items = ctx.tracking.addedItems;
  const mine = items.filter(
    (item) => item.masterId && item.masterId === masterId,
  );
  const named = (mine.length > 0 ? mine : items).flatMap((item) => {
    const demarche = demarcheOfItem(item);
    return demarche ? [demarche.title] : [];
  });
  const others = items.length - mine.length;
  return (
    <LegalStepFrame projectId={projectId} stepKey={key} titre={titleId}>
      <p>{t.expected(scope.label)}</p>
      <ul className="list-disc pl-5">
        {named.map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
      {mine.length > 0 && others > 0 && (
        <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
          {t.others(others)}
        </p>
      )}
      {step.actor?.viewer && (
        <LotButton
          projectId={projectId}
          label={t.title}
          run={{ kind: "addItems" }}
          primary
        />
      )}
    </LegalStepFrame>
  );
}
