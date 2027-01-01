import { SheetCard } from "@/components/design/sheets-step/sheet-card";
import { designJourneyContext } from "@/lib/design/journey-context";
import { loadSheetViews } from "@/lib/design/sheet-views";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type {
  ActionPoint,
  MarketingAction,
} from "@/lib/marketing/actions/types";

import { StartActionButton } from "./start-buttons";
import { WaitingLine } from "./locked-point";

const t = marketingActions;

/**
 * The action's Fiche (the Conception's, versioned, validated by the
 * direction: SheetCard, its fields line by line, its decision, its
 * « Transférer en Production » once validated). Without a Fiche yet, the
 * owner starts it (the Conception opens with it).
 */
export async function FichePoint({
  projectId,
  action,
  point,
}: {
  projectId: string;
  action: MarketingAction;
  point: ActionPoint;
}) {
  const sheetId = action.refs.designSheetId;
  const ctx = sheetId ? await designJourneyContext(projectId) : null;
  const view = ctx
    ? (await loadSheetViews(ctx)).find((v) => v.facts.sheet.id === sheetId)
    : undefined;
  if (!ctx || !view) {
    const actor = point.actor;
    if (actor?.viewer)
      return (
        <StartActionButton
          projectId={projectId}
          actionId={action.id}
          what="fiche"
          label={t.todo.startFiche}
        />
      );
    return actor ? <WaitingLine name={actor.name} todo={actor.todo} /> : null;
  }
  const state = ctx.data.stage?.state;
  return (
    <SheetCard
      ctx={ctx}
      view={view}
      canWrite={state === "in_progress"}
      publishDay={action.date}
      // Designated as soon as the Brief de sortie is validated: the
      // designation opens the Conception (B1, audit du 04/12/2026).
      canDesignate={
        state === "in_progress" ||
        (state === "not_started" && ctx.start.strategy !== null)
      }
    />
  );
}
