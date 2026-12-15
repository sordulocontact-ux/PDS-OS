// « Participations et contrats » of a collective's Juridique (lot 11 of
// docs/pds-mic-plan.md): one line per participation, its contract
// (title_participations.contract_id) and its deal (Business module), read
// under their rights; computed here, never stored. Pure: shared by the
// server and the client.

import { deals as dealsFr } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import {
  isActiveParticipation,
  type ParticipationStatus,
} from "@/lib/projects/participation-rules";
import type {
  BoardParticipation,
  BoardTitle,
  DealReach,
  ParticipationDeal,
} from "@/lib/projects/title-board-rules";
import { personName } from "@/lib/projects/types";
import { lowerFirst, type JourneyActor } from "@/lib/ui/journey";

/** A participation's deal as the Juridique reads it (deals, the viewer's
 * session). */
export type NegotiationDealRow = {
  participation_id: string | null;
  stage: string;
  outcome: string | null;
  stage_changed_at: string;
  assignee_person_id: string | null;
  assignee: { first_name: string | null; last_name: string | null } | null;
};

/**
 * Where each guest's negotiation stands, by artist id, for their « Accord
 * de X » in the Juridique of a collective (12/12/2026: every guest has a
 * deal from the moment they are added, and only their contract waits for
 * its accord). A live deal: its negotiator and its stage (« En attente de
 * Glen : en négociation »); without negotiator: whoever gives it (the
 * project's owner, else the direction). A stopped deal while the artist is
 * still on the title: whoever decides what follows, never a title left
 * closed without a word. A live deal wins over a stopped one; a deal the
 * viewer does not read says nothing.
 */
export function negotiationWaits(
  titles: readonly {
    status: string;
    participations: readonly {
      id: string;
      status: ParticipationStatus;
      artist: { id: string };
    }[];
  }[],
  deals: readonly NegotiationDealRow[],
  input: {
    viewer: string | null;
    giver: { name: string; viewer: boolean };
  },
): Map<string, JourneyActor> {
  const t = dealsFr.legalAccord;
  const found = new Map<string, { actor: JourneyActor; live: boolean }>();
  for (const title of titles) {
    if (title.status === "abandoned") continue;
    for (const p of title.participations) {
      if (!isActiveParticipation(p.status)) continue;
      const mine = deals.filter((row) => row.participation_id === p.id);
      const live = mine.find((row) => row.stage !== "abandoned");
      const stopped = [...mine].sort((a, b) =>
        b.stage_changed_at.localeCompare(a.stage_changed_at),
      )[0];
      const giver = { ...input.giver, viaLink: false };
      let actor: JourneyActor | null = null;
      if (live) {
        // Past the accord (validated): nothing awaited from here.
        const todo = t.stage[live.stage] as string | undefined;
        if (!todo) continue;
        actor = live.assignee
          ? {
              name: personName(
                live.assignee.first_name,
                live.assignee.last_name,
              ),
              viewer: live.assignee_person_id === input.viewer,
              viaLink: false,
              todo,
            }
          : { ...giver, todo: t.assign };
      } else if (stopped) {
        const outcome =
          stopped.outcome && stopped.outcome in pdsMic.outcomes
            ? pdsMic.outcomes[stopped.outcome as keyof typeof pdsMic.outcomes]
            : pdsMic.outcomes.other;
        actor = { ...giver, todo: t.stopped(lowerFirst(outcome)) };
      }
      if (!actor) continue;
      const before = found.get(p.artist.id);
      if (!before || (!before.live && live))
        found.set(p.artist.id, { actor, live: Boolean(live) });
    }
  }
  return new Map([...found].map(([id, { actor }]) => [id, actor]));
}

/** The deal's follow-up date has come while it is open: « à relancer »,
 * as the Deals page says it (lib/deals/filters.ts, followUpDue). */
export function followUpIsDue(
  deal: Pick<ParticipationDeal, "stage" | "followUpOn">,
  today: string,
): boolean {
  return (
    deal.followUpOn !== null &&
    deal.followUpOn <= today &&
    deal.stage !== "signed" &&
    deal.stage !== "abandoned"
  );
}

/**
 * « Ouvrir un dossier » on a participation: whoever may create a deal on
 * the project (create_deal: the direction or its owner), who reads all its
 * deals (never offered on a guess), for a participation still in play
 * (neither declined nor withdrawn, its title not abandoned) without a live
 * deal. `again`: its last deal was abandoned (« Ouvrir un nouveau
 * dossier »).
 */
export function openDealOffer(input: {
  canCreate: boolean;
  reach: DealReach;
  title: Pick<BoardTitle, "status">;
  participation: Pick<BoardParticipation, "status" | "deal">;
}): { again: boolean } | null {
  const { canCreate, reach, title, participation } = input;
  if (!canCreate || reach !== "all" || title.status === "abandoned")
    return null;
  if (!isActiveParticipation(participation.status)) return null;
  const deal = participation.deal;
  if (deal && deal.stage !== "abandoned") return null;
  return { again: deal !== null };
}

/**
 * The head's facts: the confirmed participations of live titles with their
 * contract signed, those in play without a live deal (only when the viewer
 * reads every deal: otherwise unknown), and the deals to follow up.
 */
export function trackingCounts(
  titles: BoardTitle[],
  reach: DealReach,
  today: string,
) {
  const live = titles
    .filter((title) => title.status !== "abandoned")
    .flatMap((title) => title.participations);
  const confirmed = live.filter((p) => p.status === "confirmed");
  return {
    confirmed: confirmed.length,
    signed: confirmed.filter(
      (p) => p.contract.kind === "contract" && p.contract.state === "signed",
    ).length,
    withoutDeal:
      reach === "all"
        ? live.filter(
            (p) =>
              isActiveParticipation(p.status) &&
              (!p.deal || p.deal.stage === "abandoned"),
          ).length
        : null,
    followUps: live.filter((p) => p.deal && followUpIsDue(p.deal, today))
      .length,
  };
}
