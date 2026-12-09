import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { loadUpcomingCalls } from "@/lib/calendar/queries";
import type { CallListItem } from "@/lib/calls/queries";
import { loadDeals } from "@/lib/deals/queries";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { loadDealWork, type DealWork } from "@/lib/deals/work";
import { monthFlows } from "@/lib/finance/flows";
import { computeTreasury, type Treasury } from "@/lib/finance/treasury";
import { loadFinanceWatch } from "@/lib/finance/watch-queries";

// The home's cards by role (Ibé, meeting of 30/11/2026: « pour toi une
// carte finance, une carte projet ; pour le business manager, des cartes de
// deals »). Who sees which card is decided by permissions, never by a post.

/** How many calls « À venir » lists, and deals a negotiator sees as cards. */
const CALLS = 4;
const DEAL_CARDS = 3;

/** The month's money, every figure computed by the Finance's engines. */
export type HomeFinance = {
  treasury: Treasury | null;
  // The current month: what came in and went out, and what is still
  // awaited or due until its end (the forecast).
  inCents: number;
  outCents: number;
  // Money awaited past its due day.
  lateCents: number;
  // « décembre »
  month: string;
};

/** The deals as the direction reads them: how many, which wait for it. */
export type HomeDealsSummary = {
  open: number;
  toValidate: DealWork[];
};

/** A negotiator's own deal, with his move on it. */
export type HomeDeal = { deal: Deal; work: DealWork | null };

export type HomeCards = {
  calls: CallListItem[];
  finance: HomeFinance | null;
  dealsSummary: HomeDealsSummary | null;
  myDeals: HomeDeal[];
  moreDeals: number;
  // A read failed: the card says nothing rather than something false.
  error: boolean;
};

const monthName = (today: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    timeZone: "Europe/Paris",
  }).format(new Date(`${today}T12:00:00Z`));

async function loadFinance(today: string): Promise<HomeFinance | null> {
  const watch = await loadFinanceWatch(today);
  if (watch.error) return null;
  const { treasury: data } = watch;
  // The month on the curve: its days gone, then a month ahead, which
  // covers the rest of it whatever the day.
  const past = Math.max(1, Number(today.slice(8, 10)) - 1);
  const treasury = computeTreasury({ ...data, today, horizon: 30, past });
  const [month] = monthFlows({
    receipts: data.receipts,
    paid: data.paid,
    treasury,
    today,
    before: 0,
  });
  const lateCents = (treasury?.events ?? [])
    .filter((e) => e.direction === "in" && e.dueOn)
    .reduce((sum, e) => sum + e.cents, 0);
  return {
    treasury,
    inCents: month?.inCents ?? 0,
    outCents: month?.outCents ?? 0,
    lateCents,
    month: monthName(today),
  };
}

async function loadDealCards(
  access: Access,
  today: string,
): Promise<
  Pick<HomeCards, "dealsSummary" | "myDeals" | "moreDeals"> & {
    error: boolean;
  }
> {
  const none = { dealsSummary: null, myDeals: [], moreDeals: 0 };
  const direction = can(access, "validate");
  if (!direction && !can(access, "negotiate")) return { ...none, error: false };
  const { deals, error } = await loadDeals(access);
  const open = deals.filter((d) => !isClosedStage(d.stage));
  const work = await loadDealWork(access, open, today);
  // The direction is in the loop of every deal (Ibé 30/11/2026): one card.
  if (direction)
    return {
      ...none,
      dealsSummary: {
        open: open.length,
        toValidate: work.filter((w) => w.kind === "validate"),
      },
      error,
    };
  // A negotiator: a card per deal of his, those with a move first.
  const moveOf = new Map(work.map((w) => [w.deal.id, w]));
  const mine = open
    .filter((d) => d.mine)
    .toSorted((a, b) => Number(moveOf.has(b.id)) - Number(moveOf.has(a.id)));
  return {
    dealsSummary: null,
    myDeals: mine
      .slice(0, DEAL_CARDS)
      .map((deal) => ({ deal, work: moveOf.get(deal.id) ?? null })),
    moreDeals: Math.max(0, mine.length - DEAL_CARDS),
    error,
  };
}

/**
 * What the home's cards need beyond the Travail's rows: the next calls (the
 * Calendrier's « À venir »), the month's Finance for whoever reads it, the
 * deals for the direction and the negotiators. Read once per request, in
 * parallel; a source that fails leaves its card out, said by `error`.
 */
export async function loadHomeCards(
  access: Access,
  today: string,
): Promise<HomeCards> {
  const [calls, finance, deals] = await Promise.all([
    loadUpcomingCalls(new Date()),
    can(access, "read_finance") ? loadFinance(today) : Promise.resolve(null),
    loadDealCards(access, today),
  ]);
  return {
    calls: calls.slice(0, CALLS),
    finance,
    dealsSummary: deals.dealsSummary,
    myDeals: deals.myDeals,
    moreDeals: deals.moreDeals,
    error: deals.error || (can(access, "read_finance") && finance === null),
  };
}
