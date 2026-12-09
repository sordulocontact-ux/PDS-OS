import type { DealSchedule } from "@/lib/projects/deal-schedule";
import { isActiveParticipation } from "@/lib/projects/participation-rules";
import type { TitleRecap } from "@/lib/projects/recap-rules";
import { contractSigned } from "@/lib/projects/title-board-rules";

// Which deadline of a PDS MIC is passed while it still matters (Ibé
// 02/12/2026), for DealScheduleLine's overdue tone: computed by code from
// the recap, never stored. Until the shoot only; an artist out of play (or
// on an abandoned title) does not count. No hook: read on the server.

/** The accords: a date passed and an artist in play without his accord
 * (no deal, a deal before it, or one the direction has not validated). The
 * contracts: a date passed and one still unsigned. */
export function dealScheduleLate(
  schedule: DealSchedule | null,
  recap: Pick<TitleRecap, "titles">,
  today: string,
): { deals: boolean; contracts: boolean } {
  if (!schedule || today > schedule.shootOn)
    return { deals: false, contracts: false };
  const inPlay = recap.titles
    .filter((title) => title.status !== "abandoned")
    .flatMap((title) => title.participations)
    .filter((p) => isActiveParticipation(p.status));
  const withoutAccord = inPlay.some((p) => {
    const deal = p.deal;
    if (!deal || deal.stage === "abandoned") return true;
    if (deal.stage === "agreement") return deal.agreementStatus !== "validated";
    return deal.stage !== "contracting" && deal.stage !== "signed";
  });
  const unsigned = inPlay.some(
    (p) => p.contract.kind !== "hidden" && !contractSigned(p.contract),
  );
  return {
    deals: today > schedule.dealsDueOn && withoutAccord,
    contracts: today > schedule.contractsDueOn && unsigned,
  };
}
