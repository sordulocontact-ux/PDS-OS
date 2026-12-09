import { CopyLines } from "@/components/distribution/deposit/copy-lines";
import { CorrectionsForm } from "@/components/distribution/deposit/corrections-form";
import { DepositForm } from "@/components/distribution/deposit/deposit-form";
import { DepositLines } from "@/components/distribution/deposit/deposit-lines";
import type { DistributionContext } from "@/lib/distribution/journey-context";

const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * « Dépôt dans The Orchard » (audit du 04/12/2026, lot 8, proto
 * `ptDepot`): what is typed into The Orchard, a document to copy, then the
 * card « Dépôt fait » and « Déclarer le dépôt ». Once declared, the deposit
 * and The Orchard's answers as lines (the same as the step « Réponse »).
 */
export function DepositStep({ ctx }: { ctx: DistributionContext }) {
  const open = ctx.view.open;
  if (ctx.cycle?.deposit) return <OrchardStep ctx={ctx} />;
  if (!open || open.status !== "approved" || !ctx.tracking.organizationId)
    return null;
  return (
    // A dossier that no longer matches its source locks this step (its
    // « Se débloque après » leads to the next version, journey.ts).
    <div className="flex flex-col gap-5">
      <CopyLines sections={open.snapshot?.sections ?? ctx.view.sections} />
      {ctx.tracking.canEdit && (
        <DepositForm
          projectId={ctx.project.id}
          organizationId={ctx.tracking.organizationId}
          today={todayIso()}
        />
      )}
    </div>
  );
}

/**
 * « Réponse de The Orchard »: the deposit and the three answers in lines
 * under it (no second frieze in the page), then « The Orchard demande des
 * corrections » while the release is not accepted.
 */
export function OrchardStep({ ctx }: { ctx: DistributionContext }) {
  const cycle = ctx.cycle;
  if (!cycle?.deposit) return null;
  const accepted = cycle.outcome?.kind === "accepted";
  return (
    <div className="flex flex-col gap-4">
      <DepositLines ctx={ctx} />
      {ctx.tracking.canEdit && ctx.tracking.organizationId && !accepted && (
        <CorrectionsForm projectId={ctx.project.id} next={cycle.version + 1} />
      )}
    </div>
  );
}
