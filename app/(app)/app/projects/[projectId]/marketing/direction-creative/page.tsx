import { notFound } from "next/navigation";

import { DesignCreativeBriefBody } from "@/components/design/steps/creative-brief-page";
import { DesignHomeBody } from "@/components/design/steps/home-page";
import { designJourneyContext } from "@/lib/design/journey-context";
import { isDesignStep } from "@/lib/design/journey";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";

export const metadata = { title: marketingActions.page.creative };

/**
 * The Direction créative in two points (`?etape=`, audit du parcours
 * Marketing, lot 5): « Démarrer » and « Brief créatif », one document.
 * The former addresses (intentions, références, direction) open the Brief
 * créatif; the Fiches live in their actions (03/12/2026).
 */
export default async function MarketingCreativePage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/marketing/direction-creative">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const ctx = await designJourneyContext(projectId);
  if (!ctx) notFound();
  const steps = ctx.steps;
  const asked =
    typeof query.etape === "string" && isDesignStep(query.etape)
      ? query.etape === "home"
        ? "home"
        : "brief"
      : null;
  const entry =
    steps.find((s) => s.actor?.viewer)?.key ??
    steps.find((s) => s.status !== "done" && s.status !== "blocked")?.key ??
    steps.find((s) => s.status === "blocked")?.key ??
    "home";
  const point = asked ?? entry;
  const props = {
    params: Promise.resolve({ projectId }),
    searchParams: Promise.resolve(query),
  };
  return point === "brief" ? (
    <DesignCreativeBriefBody {...props} />
  ) : (
    <DesignHomeBody {...props} />
  );
}
