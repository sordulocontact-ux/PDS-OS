import { deliverablesPortalCard } from "@/components/master-workflow/deliverables-link-card";
import { EngineerThread } from "@/components/master-workflow/engineer-thread";
import { invoicePortalCards } from "@/components/invoices/invoice-portal-cards";
import {
  PackageTakeCharge,
  PublicDeliveries,
  PublicPackageView,
} from "@/components/master-workflow/public-package";
import type { PortalCardItem } from "@/components/portal/portal-sections";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import type { EngineerMessage } from "@/lib/master-workflow/engineer-messages";
import type { LinkDeliverable } from "@/lib/master-workflow/deliverables-public";
import type { PersonInvoices } from "@/lib/invoices/public";
import type {
  PublicPackage,
  RateRefusals,
} from "@/lib/master-workflow/transmission-public";

const fr = { masterWorkflow, masterRound };

const t = fr.masterWorkflow.publicPackage;
const r = fr.masterRound;

type OpenPackage = Extract<PublicPackage, { state: "open" | "received" }>;

/**
 * The engineer's cards (Master, proto `master-v2.html`): the package to
 * take charge of, the exchanges with the label, the versions to deposit.
 * Shown on the sending's own link (/m) and on the person's page (/c):
 * `linkKey` says which (lib/portal/link-key.ts).
 *
 * The page follows the progress (lot 6 of Ibé's feedback): the gesture of
 * the moment is « À vous », framed like a step's lead, and comes first in
 * its card — « Prendre en charge le dossier » before the files and the
 * Brief, « Déposer votre version » before the versions already sent,
 * « Répondre au label » when the label wrote last — the details below.
 */
export function masterPortalCards({
  linkKey,
  data,
  thread,
  invoices = null,
  deliverables = [],
  refusals = {},
}: {
  linkKey: string;
  data: OpenPackage;
  thread: EngineerMessage[];
  // The rates the label refused on this link (master_rate_refusals).
  refusals?: RateRefusals;
  // « Votre facture », once PDS asked for one (the Master final validated,
  // a paid contract signed): on the link /m only; the person's page /c
  // reads them by its own token, once for the whole page.
  invoices?: PersonInvoices | null;
  // « Autres livrables », once a title has its Master final.
  deliverables?: LinkDeliverable[];
}): PortalCardItem[] {
  const deliverablesCard = deliverablesPortalCard({
    linkKey,
    items: deliverables,
  });
  const role = data.package.role;
  const taken = data.state === "received";
  // A refused rate waits for another amount: the package card asks again.
  const counter = Object.values(refusals).some((r) => r?.open);
  // Per title, the latest version and whether a new one is expected.
  const latestOf = (masterId: string | null) =>
    data.versions.find(
      (v) => v.masterId === masterId && (v.stage ?? role) === role,
    );
  const titles = data.package.titles.filter((x) => x.masterId);
  const expects = (masterId: string | null) => {
    const v = latestOf(masterId);
    return (
      !v || v.decision === "changes_requested" || v.decision === "reopened"
    );
  };
  const toDeposit = titles.some((x) => expects(x.masterId));
  // The label wrote last, and not to answer the engineer's question or
  // signal: an answer is awaited from the engineer.
  const ordered = [...thread].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
  const [before, last] =
    ordered.slice(-2).length === 2 ? ordered.slice(-2) : [null, ordered[0]];
  const toReply =
    last?.author === "team" &&
    !(before?.author === "engineer" && before.kind !== "message");
  const allApproved =
    titles.length > 0 &&
    titles.every((x) => latestOf(x.masterId)?.decision === "approved");
  const versionsCard: PortalCardItem = {
    id: "ps-versions",
    title: r.portal.versions[role],
    state: allApproved ? "done" : toDeposit ? "todo" : "waiting",
    action: taken && toDeposit ? { label: r.portal.deposit, due: null } : null,
    lead: taken && toDeposit,
    order: 3,
    workflow: "master",
    body: (
      <PublicDeliveries
        token={linkKey}
        data={data}
        expects={(id) => expects(id)}
      />
    ),
  };
  return [
    ...(invoices
      ? invoicePortalCards({
          token: linkKey,
          data: invoices,
          project: data.package.project,
          person: data.package.engineer,
        })
      : []),
    // « Autres livrables » after the package and the versions, never
    // before them (audit du 04/12/2026, M-G10): last of its group.
    ...(deliverablesCard ? [{ ...deliverablesCard, order: 0 }] : []),
    {
      id: "ps-package",
      title: r.portal.package,
      state: taken && !counter ? "done" : "todo",
      action: !taken
        ? { label: r.take.title, due: null }
        : counter
          ? { label: r.take.counter, due: null }
          : null,
      lead: !taken || counter,
      order: 1,
      workflow: "master",
      body: (
        <>
          <p className="text-muted-foreground">
            {t.intro[role](
              data.package.subject ?? data.package.project,
              data.package.engineer,
            )}
          </p>
          <PackageTakeCharge token={linkKey} data={data} refusals={refusals} />
          <PublicPackageView data={data} />
        </>
      ),
    },
    {
      id: "ps-thread",
      title: r.portal.thread,
      state: toReply ? "todo" : "waiting",
      action: toReply ? { label: r.portal.reply, due: null } : null,
      lead: toReply,
      order: 2,
      workflow: "master",
      body: <EngineerThread token={linkKey} messages={thread} />,
    },
    // The versions once the package is taken charge of: before, the page
    // asks one thing, « Prendre en charge le dossier » (proto, M-G10).
    ...(taken ? [versionsCard] : []),
  ];
}
