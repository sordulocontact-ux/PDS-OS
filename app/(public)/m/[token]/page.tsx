import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { masterPortalCards } from "@/components/master-workflow/public-cards";
import { buttonVariants } from "@/components/ui/button";
import { PortalShell } from "@/components/portal/portal-shell";
import {
  PortalSections,
  portalTitle,
} from "@/components/portal/portal-sections";
import { getServerEnv } from "@/lib/env";
import { fr } from "@/lib/i18n/fr";
import { getLinkDeliverables } from "@/lib/master-workflow/deliverables-public";
import { getPersonInvoices } from "@/lib/invoices/public";
import { getPortalFrame } from "@/lib/portal/frame";
import { mailtoHref } from "@/lib/utils/mailto";
import {
  getEngineerThread,
  getPublicPackage,
  getRateRefusals,
  noteOpened,
} from "@/lib/master-workflow/transmission-public";

const t = fr.masterWorkflow.publicPackage;

// The package sent to the engineer, opened from its link without an
// account (Master, lot 4; proto `master-v2.html`): « Ce que PDS attend de
// vous », the cards sorted « À vous », « En attente de PDS », « Fait ».
// Never indexed, no referrer: the token is the key.
export const metadata: Metadata = {
  title: `${t.pageTitle} · ${fr.app.name}`,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function MasterPackagePage({
  params,
}: PageProps<"/m/[token]">) {
  const { token } = await params;
  const data = await getPublicPackage(token);
  if (!data) notFound();
  const frame = await getPortalFrame("master", token);
  if (data.state !== "open" && data.state !== "received") {
    // Never a dead end (audit Master du 04/12/2026, M-B5): the engineer
    // asks a new link by e-mail, to the label's mailbox (po@, which the
    // Mails page routes to the project's owner) — the owner's own address
    // is never shown on a public page.
    const label = getServerEnv().EMAIL_SMTP_USER;
    const owner = frame?.owner ?? null;
    return (
      <PortalShell frame={frame} title={fr.portal.closed}>
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground">{t[data.state]}</p>
          {label && (
            <a
              href={mailtoHref(
                label,
                t.askLink.subject(frame?.project ?? "", frame?.person ?? null),
                t.askLink.body(owner),
              )}
              className={buttonVariants({ className: "self-start" })}
            >
              {t.askLink.button(owner)}
            </a>
          )}
        </div>
      </PortalShell>
    );
  }
  await noteOpened(token);
  const cards = masterPortalCards({
    linkKey: token,
    data,
    thread: await getEngineerThread(token),
    invoices: await getPersonInvoices(token),
    deliverables: await getLinkDeliverables(token),
    refusals: await getRateRefusals(token),
  });
  return (
    <PortalShell
      frame={frame}
      role={fr.portal.roles[data.package.role]}
      // « Ce que PDS attend de vous » first, never a greeting (audit
      // Master du 04/12/2026, M-G10).
      title={
        cards.some((c) => c.state === "todo")
          ? t.expects
          : portalTitle(cards, frame?.person ?? null)
      }
    >
      <PortalSections cards={cards} />
    </PortalShell>
  );
}
