import { FormMessage } from "@/components/auth/form-message";
import { HOME_GRID, HOME_LEAD, HOME_SIDE } from "@/components/home/home-grid";
import {
  HomeDealCard,
  HomeDealsCard,
  HomeFinanceCard,
  HomeProjectCard,
  HomeProjectsCard,
} from "@/components/home/home-role-cards";
import { HomeAlsoCard, HomeCallsCard } from "@/components/home/home-side-cards";
import { OnboardingAutoOpen } from "@/components/onboarding/onboarding-provider";
import { GlobalWorkCountReporter } from "@/components/shell/work-count";
import { WorkLead } from "@/components/work/work-lead";
import { can, type Access } from "@/lib/auth/access";
import { loadHomeCards } from "@/lib/home/cards";
import { loadHomeFeed } from "@/lib/home/feed";
import { loadWelcome } from "@/lib/home/welcome";
import { shell } from "@/lib/i18n/fr/shell";
import { work } from "@/lib/i18n/fr/work";
import { todayInParis } from "@/lib/insights/dates";
import { cn } from "@/lib/utils";
import { loadMyJourneyWork } from "@/lib/work/journeys";

const fr = { shell, work };

// A project or a deal per card: three, the rest is one click away.
const OBJECT_CARDS = 3;

// The home (Ibé 30/11/2026: « épurer à fond », cards by role; Sacha 02/12,
// proto « Accueil par rôle », v2 in four columns, Midday's sentences): one
// grid of cards that each say one thing. « Maintenant » (the Travail's
// lead) and « Aussi à vous » come from the Travail's rows, « À venir » from
// the Calendrier's next calls, then the reader's cards, chosen by
// permissions: the month's Finance, the projects (all in one card for the
// direction, else one card each), the deals (one card for the direction,
// one per deal for a negotiator). Streamed behind a Suspense boundary.
export async function HomeFeed({ access }: { access: Access }) {
  const t = fr.shell.home;
  const today = todayInParis();
  const [feed, journeys, welcome, cards] = await Promise.all([
    loadHomeFeed(access),
    loadMyJourneyWork(),
    loadWelcome(access),
    loadHomeCards(access, today),
  ]);
  const { lead, also, projects } = feed;
  // Nothing anywhere yet: « Maintenant » says what will arrive.
  const first = !lead && projects.length === 0 && !feed.error;
  const direction = can(access, "assign_projects");

  return (
    <div className="flex flex-col gap-4">
      {(feed.error || cards.error) && (
        <FormMessage kind="error">{fr.work.journeys.partial}</FormMessage>
      )}
      {welcome && <OnboardingAutoOpen />}
      <section aria-label={t.cards.label} className={HOME_GRID}>
        <div
          className={cn(
            "flex flex-col [&>section]:flex-1",
            also.length > 0 ? HOME_LEAD.withAlso : HOME_LEAD.alone,
          )}
        >
          <WorkLead
            row={lead}
            empty={
              first ? { title: t.firstTitle, body: t.firstBody } : undefined
            }
          />
        </div>
        {also.length > 0 && <HomeAlsoCard rows={also} />}
        <HomeCallsCard
          calls={cards.calls}
          // Down the fourth column only with calls to list under the first.
          className={cards.calls.length > 1 ? HOME_SIDE : undefined}
        />
        {cards.finance && <HomeFinanceCard finance={cards.finance} />}
        {projects.length > 0 &&
          (direction ? (
            <HomeProjectsCard projects={projects} />
          ) : (
            projects
              .slice(0, OBJECT_CARDS)
              .map((p) => <HomeProjectCard key={p.project.id} {...p} />)
          ))}
        {cards.dealsSummary && <HomeDealsCard summary={cards.dealsSummary} />}
        {cards.myDeals.map((d) => (
          <HomeDealCard key={d.deal.id} {...d} />
        ))}
      </section>
      <GlobalWorkCountReporter byProject={journeys.byProject} />
    </div>
  );
}
