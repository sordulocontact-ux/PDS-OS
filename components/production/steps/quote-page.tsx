import type { DeliverableStepProps } from "@/lib/marketing/plan/page-props";
import { ProductionStepPanel } from "@/components/production/journey/production-step-panel";
import { BudgetBlock } from "@/components/production/preprod/budget-block";
import { QuoteCompanyCard } from "@/components/production/quotes/quote-company-card";
import { QuotesSection } from "@/components/production/quotes/quotes-section";
import { stepContext } from "@/lib/production/journey/context";
import { prepContext } from "@/lib/production/journey/prep-context";
import { loadProviderLinks } from "@/lib/production/post/requests";
import { loadQuotes } from "@/lib/production/quotes/queries";
import { createClient } from "@/lib/supabase/server";
import type { ProviderLinkState } from "@/lib/production/post/types";

/** The quotes of the production, checked by the line producer then decided
 * by their validator (Ibé, 14/10); in internal, the budget lines follow. */
export async function ProductionQuoteBody({
  params,
}: DeliverableStepProps) {
  const { projectId, deliverableId } = await params;
  const { step, steps, access } = await stepContext(
    projectId,
    deliverableId,
    "quote",
  );
  const { data, sheet, preprod, o, common } = await prepContext(
    projectId,
    deliverableId,
  );
  const org = sheet.organization;
  const external = org.kind === "external";
  const [quotes, links] = await Promise.all([
    loadQuotes(sheet.id, data.members),
    external && org.company?.kind === "contact"
      ? loadProviderLinks(await createClient(), sheet.id)
      : Promise.resolve({}),
  ]);
  // The company owes a quote: none being checked or decided, and none
  // valid unless a revision was asked (lot 4: a way out of every wait).
  const inHand = quotes.some(
    (q) => q.status === "deposited" || q.status === "submitted",
  );
  const valid = quotes.some((q) => q.status === "approved");
  const company = external && org.company?.kind === "contact" ? org.company : null;
  const awaiting =
    company !== null && !inHand && (!valid || sheet.quoteRevision !== null);
  return (
    <ProductionStepPanel
      projectId={projectId}
      deliverableId={deliverableId}
      step={step}
      steps={steps}
    >
      {awaiting && company && (
        <QuoteCompanyCard
          projectId={projectId}
          sheetId={sheet.id}
          company={company}
          link={(links as Record<string, ProviderLinkState>)[company.id] ?? null}
          canOrganize={data.canOrganize}
        />
      )}
      <QuotesSection
        waiting={awaiting}
        projectId={projectId}
        sheetId={sheet.id}
        quotes={quotes}
        frame={{
          envelopeCents: o.logistics.budgetEnvelopeCents.value,
          shootDate: o.logistics.shootDate.value,
          deliveryDate: o.logistics.deliveryDate.value,
          shootDays: 1,
        }}
        revision={sheet.quoteRevision}
        external={external}
        companyName={org.company?.name ?? "—"}
        validatorName={org.quoteValidator?.name ?? null}
        canOrganize={data.canOrganize}
        isValidator={
          access.personId !== null &&
          org.quoteValidator?.personId === access.personId
        }
      />
      {!external && (
        <BudgetBlock
          {...common}
          lines={preprod.budget}
          totals={o.budget}
          equipment={preprod.equipment}
        />
      )}
    </ProductionStepPanel>
  );
}
