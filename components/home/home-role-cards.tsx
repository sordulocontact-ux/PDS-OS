import {
  IconChartBarTrendUp,
  IconFolderOpen,
  IconHandshake,
} from "nucleo-sharp-essential";

import { TreasurySpark } from "@/components/finance/home/treasury-spark";
import { titleOf } from "@/components/work/work-row";
import { CardLinks } from "@/components/ui/card-links";
import { MarkedText } from "@/components/ui/marked-text";
import { SentenceCard, Strong } from "@/components/ui/sentence-card";
import { routes } from "@/lib/auth/redirects";
import { dealName } from "@/lib/deals/names";
import type { HomeDeal, HomeDealsSummary, HomeFinance } from "@/lib/home/cards";
import type { HomeProject } from "@/lib/home/feed";
import { deals } from "@/lib/i18n/fr/deals";
import { shell } from "@/lib/i18n/fr/shell";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const fr = { deals, shell };
const t = fr.shell.home.cards;
const amount = (cents: number) => formatAmount(cents, { ht: false });

// The deals to validate listed on the direction's card.
const LISTED = 3;

/** The month's money (whoever reads Finance): the balance, what comes in
 * and goes out this month, what is late; the balance's curve under it. */
export function HomeFinanceCard({ finance }: { finance: HomeFinance }) {
  const f = t.finance;
  const { treasury } = finance;
  return (
    <SentenceCard
      icon={IconChartBarTrendUp}
      title={f.title(finance.month)}
      href={routes.finance}
      foot={f.open}
      visual={
        treasury ? <TreasurySpark treasury={treasury} axis={false} /> : null
      }
    >
      {treasury ? (
        <>
          {f.balance}
          <Strong>{amount(treasury.todayCents)}</Strong>
          {f.month(finance.month)}
          <Strong>{f.in(amount(finance.inCents))}</Strong>
          {", "}
          <Strong>{f.out(amount(finance.outCents))}</Strong>
          {finance.lateCents > 0 && (
            <>
              {", "}
              <Strong>{amount(finance.lateCents)}</Strong>
              {f.late}
            </>
          )}
          .
        </>
      ) : (
        f.noStatement
      )}
    </SentenceCard>
  );
}

/** Every project in one card (the direction): how many, and the nearest
 * due date. */
export function HomeProjectsCard({ projects }: { projects: HomeProject[] }) {
  const p = t.projects;
  const nearest = projects.find(({ project }) => project.dueDate);
  return (
    <SentenceCard
      icon={IconFolderOpen}
      title={p.title}
      href={routes.projects}
      foot={p.open}
    >
      <Strong text>{p.count(projects.length)}</Strong>
      {nearest?.project.dueDate && (
        <>
          {p.nearest}
          <Strong text>{nearest.project.title}</Strong>,{" "}
          <Strong>{formatDay(nearest.project.dueDate)}</Strong>
        </>
      )}
      .
    </SentenceCard>
  );
}

/** One project (whoever runs or works in a few): its most pressing move
 * for the reader, then its due date; the card opens that move. */
export function HomeProjectCard({ project, next, mine }: HomeProject) {
  const p = t.project;
  return (
    <SentenceCard
      icon={IconFolderOpen}
      title={project.title}
      href={next?.href ?? routes.project(project.id)}
      foot={next ? p.openMove : p.open}
    >
      {next ? (
        <>
          <Strong text>
            <MarkedText text={titleOf(next)} />
          </Strong>
          {mine > 1 && ` ${fr.shell.home.projects.more(mine - 1)}`}
        </>
      ) : (
        p.followed
      )}
      {project.dueDate && (
        <>
          {". "}
          {p.due}
          <Strong>{formatDay(project.dueDate)}</Strong>
        </>
      )}
      .
    </SentenceCard>
  );
}

/** Every deal in one card (the direction, in the loop of all of them): how
 * many, then those waiting for its decision, listed. */
export function HomeDealsCard({ summary }: { summary: HomeDealsSummary }) {
  const d = t.deals;
  const { toValidate } = summary;
  return (
    <SentenceCard
      icon={IconHandshake}
      title={d.title}
      href={routes.deals}
      linkOn={toValidate.length > 0 ? "foot" : "card"}
      foot={d.open}
      visual={
        <CardLinks
          items={toValidate.slice(0, LISTED).map((w) => ({
            key: w.deal.id,
            href: routes.deal(w.deal.id),
            title: dealName(w.deal),
            sub: fr.deals.stages[w.deal.stage],
          }))}
        />
      }
    >
      <Strong text>{d.count(summary.open)}</Strong>
      {toValidate.length > 0 ? (
        <>
          {", "}
          <Strong text>{d.toValidate(toValidate.length)}</Strong>
        </>
      ) : (
        d.nothing
      )}
      .
    </SentenceCard>
  );
}

/** One deal of the negotiator, its stage in the title: what happened on its
 * deal memo (« Yanis a répondu », « validé, à envoyer ») or his move. */
export function HomeDealCard({ deal, work }: HomeDeal) {
  const d = t.deal;
  const memo = work?.memo;
  const said =
    memo &&
    {
      reply: memo.who ? d.memo.reply(memo.who) : d.memo.replyNobody,
      send: d.memo.send,
      recap: d.memo.recap,
      ctr: d.memo.ctr,
      memo: null,
      wait: null,
    }[memo.step];
  return (
    <SentenceCard
      icon={IconHandshake}
      title={`${dealName(deal)} · ${fr.deals.stages[deal.stage]}`}
      href={routes.deal(deal.id)}
      foot={d.open}
    >
      {work ? (
        <>
          <Strong text>{said ?? work.title}</Strong>
          {work.due && d.due(formatDay(work.due))}
        </>
      ) : (
        d.nothing
      )}
      .
    </SentenceCard>
  );
}
