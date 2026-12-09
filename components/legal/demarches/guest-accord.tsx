import {
  AwaitingDeals,
  type AwaitingDeal,
} from "@/components/legal/title-contracts/awaiting-deals";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Demarche } from "@/lib/legal/demarches/build";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { loadParticipationTracking } from "@/lib/legal/participation-tracking";
import { openDealOffer } from "@/lib/legal/participation-tracking-rules";
import { loadAwaitingAgreements } from "@/lib/legal/title-contracts";
import { PROJECT_TITRE } from "@/lib/legal/title-groups";
import { masterNameOf } from "@/lib/projects/title-rules";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { legalContracts, legalDemarches };

/**
 * The deal of a collective's guest whose accord is awaited, at the head of
 * their « Accord de X » (proto « juridique-par-son », 03/12/2026): the
 * contract waits for that accord (§ 3.5 of Ibé's 18/11/2026), so the step
 * shows where it is concluded. Nothing for anyone else.
 */
export async function GuestAccord({
  projectId,
  demarche,
  titre,
}: {
  projectId: string;
  demarche: Demarche;
  titre: string | null;
}) {
  if (demarche.kind !== "person") return null;
  const ctx = await legalJourneyContext(projectId);
  if (!ctx.project.collective) return null;
  const form = ctx.forms.find((f) => f.key === demarche.ref);
  const ids = new Set(
    [
      form?.artistId,
      demarche.ref.startsWith("artist:") ? demarche.ref.slice(7) : null,
    ].filter((id): id is string => Boolean(id)),
  );
  const names = new Set(
    [form?.name, form?.performer?.name, demarche.subject]
      .filter((n): n is string => Boolean(n))
      .map(normalizeSearch),
  );
  const [awaiting, tracking] = await Promise.all([
    loadAwaitingAgreements(projectId),
    loadParticipationTracking(ctx.project, ctx.access),
  ]);
  const waiting = new Set(awaiting.guests.map((g) => g.artistId));
  const deals: Array<AwaitingDeal & { title: string }> = tracking.titles
    .filter((title) => !titre || titre === PROJECT_TITRE || title.id === titre)
    .flatMap((title) =>
      title.participations
        .filter(
          (p) =>
            waiting.has(p.artist.id) &&
            (ids.has(p.artist.id) || names.has(normalizeSearch(p.artist.name))),
        )
        .map((p) => ({
          title: title.workingTitle ?? masterNameOf(title.master) ?? "",
          participationId: p.id,
          artist: p.artist.name,
          deal:
            p.deal && p.deal.stage !== "abandoned"
              ? {
                  id: p.deal.id,
                  stage: p.deal.stage,
                  agreementStatus: p.deal.agreementStatus,
                }
              : null,
          offer: openDealOffer({
            canCreate: tracking.canCreate,
            reach: tracking.dealReach,
            title,
            participation: p,
          }),
        })),
    );
  if (deals.length === 0) return null;
  // One deal per guest, even on two sons.
  const unique = [...new Map(deals.map((d) => [d.artist, d])).values()];
  const opener = ctx.project.ownerName
    ? fr.legalContracts.agreements.deal.opener(ctx.project.ownerName)
    : fr.legalDemarches.direction;
  return (
    <AwaitingDeals
      deals={unique}
      titleLabel={deals[0].title}
      negotiators={tracking.negotiators}
      opener={opener}
    />
  );
}
