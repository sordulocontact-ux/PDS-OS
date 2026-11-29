import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { distributionStepHref } from "@/lib/ui/distribution-steps";

const fr = { distributionJourney };

/** Where the next version of the dossier is prepared, for whom may: the
 * validated version open, the release not read only. */
export type PrepareNext = { href: string; number: number };

export function prepareNextOf(ctx: DistributionContext): PrepareNext | null {
  const open = ctx.view.open;
  if (open?.status !== "approved" || !ctx.view.canEdit || ctx.release?.readOnly)
    return null;
  return {
    href: distributionStepHref(ctx.project.id, "dossier", ctx.releaseId),
    number: open.number + 1,
  };
}

/**
 * « Préparer la V(n+1) » on an open anomaly: its source corrected, the next
 * version is prepared on the Dossier (audit des parcours du 29/11/2026: the
 * anomaly was followed on the Plateformes, the version prepared elsewhere,
 * without a way from one to the other).
 */
export function PrepareNextLink({ next }: { next: PrepareNext }) {
  return (
    <ViewLink
      href={next.href}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <ButtonRoll>
        {fr.distributionJourney.dossier.prepareTitle(next.number)}
      </ButtonRoll>
    </ViewLink>
  );
}
