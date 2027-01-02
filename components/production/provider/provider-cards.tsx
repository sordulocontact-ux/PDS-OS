import type { PortalCardItem } from "@/components/portal/portal-sections";
import { portal } from "@/lib/i18n/fr/portal";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { productionProvider } from "@/lib/i18n/fr/production-provider";
import type { LinkJourney } from "@/lib/production/provider/journey";
import type {
  OpenProviderSpace,
  ProviderLocations,
} from "@/lib/production/provider/public";
import { formatDate } from "@/lib/release/format";

import { linkJourneyCards } from "./link-journey";
import { ProviderSpaceView } from "./provider-space";

const fr = { productionMontage, productionProvider, portal };

const t = fr.productionProvider;

/**
 * The provider's cards on the person's page (/c): its part of the journey
 * (`linkJourneyCards`), then, when it has postproduction work, its space
 * (mission, corrections, versions, exports, references) as one card. Its
 * own link (/p) lays the same pieces without the card.
 */
export function providerPortalCards({
  linkKey,
  space,
  journey,
  locations,
}: {
  linkKey: string;
  space: OpenProviderSpace;
  journey: LinkJourney | null;
  locations: ProviderLocations | null;
}): PortalCardItem[] {
  const cards = journey
    ? linkJourneyCards({ token: linkKey, journey, provider: space.provider })
    : [];
  const quiet = Boolean(journey && journey.roles.length > 0);
  // The external creative validation alone decides on its cards: no post
  // space (exports, deposits) for it.
  const validatorOnly =
    journey?.roles.length === 1 &&
    journey.roles[0] === "creativeExt" &&
    space.steps.length === 0;
  const post =
    !validatorOnly &&
    (!quiet ||
      space.steps.length > 0 ||
      space.requests.length > 0 ||
      (space.versions.length > 0 && !journey?.cut));
  const open = space.requests.some((r) => r.status !== "treated");
  // The edit is theirs to deposit while no version waits for PDS.
  const latest = space.versions[0]?.status;
  const awaited =
    space.writable &&
    !space.approved &&
    space.steps.some((s) => s.key === "edit") &&
    latest !== "in_review" &&
    latest !== "final_review";
  if (post)
    cards.push({
      id: "ps-space",
      title: space.steps.some((s) => s.key === "edit")
        ? fr.productionMontage.page.card
        : fr.portal.provider.post,
      state: open || awaited ? "todo" : space.approved ? "done" : "waiting",
      action: open
        ? { label: t.corrections.title }
        : awaited
          ? { label: fr.productionMontage.page.deposit }
          : null,
      order: 50,
      body: (
        <>
          <p className="text-muted-foreground">
            {t.intro(space.provider, space.deliverable, space.project)}{" "}
            {t.until(formatDate(space.expiresAt))}
          </p>
          <ProviderSpaceView
            token={linkKey}
            space={space}
            locations={locations}
            quiet={quiet}
            hideVersions={Boolean(journey?.cut)}
          />
        </>
      ),
    });
  return cards.map((c) => ({ ...c, workflow: "marketing" as const }));
}
