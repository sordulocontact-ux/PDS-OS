import type { ComponentType } from "react";

import { ContactLinksSection } from "@/components/portal/contact-links-section";
import { SheetNotices } from "@/components/production/prep/sheet-header";
import { ProductionWhoDoesWhatButton } from "@/components/production/journey/who-does-what";
import { ProductionCallBody } from "@/components/production/steps/call-page";
import { ProductionCallSheetBody } from "@/components/production/steps/call-sheet-page";
import { ProductionControlBody } from "@/components/production/steps/control-page";
import { ProductionDeliveryBody } from "@/components/production/steps/delivery-page";
import { ProductionDirectionBody } from "@/components/production/steps/direction-page";
import { ProductionFollowUpBody } from "@/components/production/steps/follow-up-page";
import { ProductionGearBody } from "@/components/production/steps/gear-page";
import { ProductionLocationsBody } from "@/components/production/steps/locations-page";
import { ProductionOrganisationBody } from "@/components/production/steps/organisation-page";
import { ProductionPostBody } from "@/components/production/steps/post-page";
import { ProductionQuoteBody } from "@/components/production/steps/quote-page";
import { ProductionReadinessBody } from "@/components/production/steps/readiness-page";
import { ProductionRushesBody } from "@/components/production/steps/rushes-page";
import { ProductionShootBody } from "@/components/production/steps/shoot-page";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import type { DeliverableStepProps } from "@/lib/marketing/plan/page-props";
import { routes } from "@/lib/auth/redirects";
import { POINT_SLUGS } from "@/lib/marketing/actions/href";
import { pointOfProductionStep } from "@/lib/marketing/actions/kinds";
import type {
  ActionPoint,
  MarketingAction,
} from "@/lib/marketing/actions/types";
import { journeyContext } from "@/lib/production/journey/context";
import {
  productionStepChoices,
  productionStepRef,
} from "@/lib/production/journey/step-ref";
import { loadProviderLinks } from "@/lib/production/post/requests";
import { loadRevokedLinks } from "@/lib/production/producer-history";
import { createClient } from "@/lib/supabase/server";
import { productionJourney } from "@/lib/i18n/fr/production-journey";

import { NO_LINE, openLine, ProductionLines } from "./production-lines";

const fr = { productionJourney };

const BODIES: Record<string, ComponentType<DeliverableStepProps>> = {
  organisation: ProductionOrganisationBody,
  call: ProductionCallBody,
  quote: ProductionQuoteBody,
  direction: ProductionDirectionBody,
  "follow-up": ProductionFollowUpBody,
  gear: ProductionGearBody,
  locations: ProductionLocationsBody,
  "call-sheet": ProductionCallSheetBody,
  readiness: ProductionReadinessBody,
  shoot: ProductionShootBody,
  rushes: ProductionRushesBody,
  post: ProductionPostBody,
  control: ProductionControlBody,
  delivery: ProductionDeliveryBody,
};

/**
 * A point of an action's production (Devis, Tournage, Montage; a cover's
 * Versions): every production step it gathers (lib/production/journey/
 * steps.ts), one line each, the open one in place with its whole detail —
 * quotes and their versions, the production call, the director's proposal,
 * locations and the decisions that replace one another, the readiness
 * check, the call sheet, the shoot, the rushes, the versions and their
 * timecoded comments, the export check, the delivery (lot 3 of 05/12/2026:
 * the frieze in six points, ProductionLines). A point of one step shows it
 * alone. Nothing of the Production is left out.
 */
export async function ProductionPoint({
  projectId,
  action,
  point,
  query,
}: {
  projectId: string;
  action: MarketingAction;
  point: ActionPoint;
  query: Record<string, string | string[] | undefined>;
}) {
  const deliverableId = action.refs.strategyDeliverableId;
  if (!deliverableId) return null;
  const { steps } = await journeyContext(projectId, deliverableId);
  const light = action.points.some((p) => p.key === "versions");
  const mine = steps.filter(
    (s) => BODIES[s.key] && pointOfProductionStep(s.key, light) === point.key,
  );
  const props: DeliverableStepProps = {
    params: Promise.resolve({ projectId, deliverableId }),
    searchParams: Promise.resolve(query),
  };
  if (mine.length === 1) {
    const Body = BODIES[mine[0].key];
    return (
      <section id={mine[0].key} className="flex min-w-0 scroll-mt-24 flex-col gap-3">
        <Body {...props} />
      </section>
    );
  }
  const open = openLine(mine, query.ligne);
  const base = routes.projectMarketingAction(
    projectId,
    action.id,
    POINT_SLUGS[point.key],
  );
  const Body = open ? BODIES[open] : null;
  return (
    <ProductionLines
      steps={mine}
      open={open}
      hrefOf={(key) => `${base}&ligne=${key}#${key}`}
      closeHref={`${base}&ligne=${NO_LINE}`}
    >
      {Body && <Body {...props} />}
    </ProductionLines>
  );
}

/** The production's « Qui fait quoi » (roles, private links of the
 * company, the director, the external creative) and its notices, read as
 * the old Production's head did. */
export async function ProductionHead({
  projectId,
  deliverableId,
}: {
  projectId: string;
  deliverableId: string;
}) {
  const { data, steps } = await journeyContext(projectId, deliverableId);
  const sheet = data.sheet;
  const [links, revoked] = sheet
    ? await Promise.all([
        loadProviderLinks(await createClient(), sheet.id),
        loadRevokedLinks(sheet.id),
      ])
    : [{}, {}];
  const creativeName =
    steps
      .find((s) => s.key === "direction")
      ?.roles?.find((x) => x.kind === "coord")?.name ??
    steps
      .find((s) => s.key === "post")
      ?.roles?.find((x) => x.role === fr.productionJourney.roles.creativeInt)
      ?.name ??
    null;
  return (
    <ProductionWhoDoesWhatButton
      projectId={projectId}
      data={data}
      links={links}
      revoked={revoked}
      creativeName={creativeName}
      canOrganize={data.canOrganize}
      personLinks={
        <ContactLinksSection
          projectId={projectId}
          sub={Object.keys(links).length > 0}
        />
      }
    />
  );
}

/** What the production signals above its points (a new Fiche version,
 * the blockers and notes noted on its steps). */
export async function ProductionNotices({
  projectId,
  deliverableId,
}: {
  projectId: string;
  deliverableId: string;
}) {
  const { data, steps } = await journeyContext(projectId, deliverableId);
  return (
    <>
      <SheetNotices data={data} />
      <ModuleAttention
        stepRef={productionStepRef(projectId, deliverableId, "organisation")}
        modules={["production"]}
        steps={productionStepChoices(deliverableId, steps)}
      />
    </>
  );
}
