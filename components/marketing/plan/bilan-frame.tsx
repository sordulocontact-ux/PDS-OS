import type { ReactNode } from "react";

import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { reviewJourneyContext } from "@/lib/marketing/review/context";
import { bilanSteps } from "@/lib/marketing/plan/bilan-steps";

import { JourneyFrieze } from "./journey-frieze";
import { ObjectPage } from "./object-page";

/** The Bilan's page around its « Suivi » point (the Stratégie's follow-up:
 * KPIs noted, recommendations), the review's steps after it. */
export async function BilanFrame({
  projectId,
  children,
}: {
  projectId: string;
  children: ReactNode;
}) {
  const ctx = await reviewJourneyContext(projectId);
  return (
    <ObjectPage
      projectId={projectId}
      title={marketingActions.page.bilan}
      frieze={
        <JourneyFrieze
          steps={bilanSteps(projectId, ctx.steps)}
          open="suivi"
          label={marketingActions.bilan.frieze}
        />
      }
    >
      {children}
    </ObjectPage>
  );
}
