"use client";

import { IconChevronLeft } from "nucleo-sharp-essential";

import { TermDefineScreen } from "@/components/deals/term-define-screen";
import { useTermsFlow, type TermsFlow } from "@/components/deals/terms-flow";
import { useTermDefine } from "@/components/deals/use-term-define";
import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import { TilesProgress } from "@/components/ui/talk/tiles-progress";
import type { FlowContext } from "@/lib/deals/term-flow";
import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";

const t = dealNegotiation.define;

function DefineBody({
  flow,
  terms,
  dealId,
  ctx,
}: {
  flow: TermsFlow;
  terms: DealTerm[];
  dealId: string;
  ctx: FlowContext;
}) {
  const flows = useTermsFlow();
  const d = useTermDefine(flow, terms, dealId, ctx);
  return (
    <PageAside
      open
      title={t.title}
      onClose={() => flows?.close()}
      footer={
        <>
          {d.canGoBack && (
            <Button
              variant="outline"
              aria-label={t.previous}
              disabled={d.busy}
              onClick={d.previous}
            >
              <IconChevronLeft aria-hidden />
              <span className="max-sm:sr-only">{t.previous}</span>
            </Button>
          )}
          <span className="flex-1" />
          <Button variant="outline" disabled={d.busy} onClick={d.pass}>
            {t.pass}
          </Button>
          <Button
            aria-busy={d.busy || undefined}
            disabled={d.busy}
            onClick={d.proceed}
          >
            {t.next}
          </Button>
        </>
      }
    >
      <TilesProgress
        list={d.segments}
        current={d.term.key}
        label={(i, n) => dealNegotiation.review.progress(i, n)}
        onGo={d.go}
      />
      <TermDefineScreen
        key={`${d.term.key}-${d.sub}`}
        title={d.label}
        step={d.step}
        index={d.sub}
        count={d.steps.length}
        draft={d.draft}
        error={d.error}
        onDraft={d.setDraft}
      />
    </PageAside>
  );
}

/**
 * The step-by-step definition of the empty terms, in a frame anchored at the
 * right of the page (`PageAside`: no shadow, no scrim), the page staying
 * visible and filling in as each answer is written (proto
 * docs/protos/negociation-deal.html, v3). Closing it leaves what is written.
 */
export function TermDefine({
  flow,
  terms,
  dealId,
  ctx,
}: {
  flow: TermsFlow;
  terms: DealTerm[];
  dealId: string;
  ctx: FlowContext;
}) {
  const known = flow.keys.every((key) => terms.some((x) => x.key === key));
  if (!known) return null;
  return <DefineBody flow={flow} terms={terms} dealId={dealId} ctx={ctx} />;
}
