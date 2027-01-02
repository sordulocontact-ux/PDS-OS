// The Planning's cards on the Planche's model: one axis in days counted from
// the shoot (else the release, else today), one lane per line. Pure.

import type { BoardItem, BoardMarker } from "@/components/ui/planche/model";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import type { PlanningCard, PlanningData } from "@/lib/project-plan/planning";
import { lateDays } from "@/lib/project-plan/milestones";
import { addDays, dayOffset } from "@/lib/strategy/calendar";
import { formatShortDay } from "@/lib/utils/day";

const t = projectPlanning;

export const shortDayOf = (day: string) => formatShortDay(day, { bare: true });

export const cardName = (c: PlanningCard) =>
  c.count ? `${c.name} · ${t.count(c.count.done, c.count.total)}` : c.name;

/** What a card says under its name: late, before, on or over its days. */
export function cardDay(
  card: PlanningCard,
  day: string,
  end: string | null,
  today: string,
) {
  const late = lateDays({ ...card, day }, today);
  if (late) return t.lateBy(late, shortDayOf(day));
  if (card.timing === "period" && end)
    return t.span(shortDayOf(day), shortDayOf(end));
  return card.timing === "deadline"
    ? t.before(shortDayOf(day))
    : t.on(shortDayOf(day));
}

export function boardItemOf(
  card: PlanningCard,
  anchor: string,
  today: string,
  movable: boolean,
): BoardItem {
  const late = lateDays(card, today) > 0;
  return {
    key: card.key,
    name: card.name,
    count: card.count ? t.count(card.count.done, card.count.total) : undefined,
    type: card.type ?? card.line,
    lane: card.line,
    offset: dayOffset(card.day, anchor),
    end: card.end ? dayOffset(card.end, anchor) : null,
    timing: card.timing,
    movable,
    done: card.finished === true,
    lateFrame: late,
    state: late
      ? {
          text: cardDay(card, card.day, card.end, today),
          mine: false,
          late: true,
        }
      : null,
  };
}

/** The day of an offset of the axis. */
export const dayAtOffset = (anchor: string, offset: number) =>
  addDays(anchor, offset);

/** « Aujourd'hui », and the shoot and the release when they are known. */
export function markersOf(
  { today, shootOn, releaseOn }: PlanningData,
  anchor: string,
): BoardMarker[] {
  const strong = (key: string, day: string, label: string) => ({
    key,
    offset: dayOffset(day, anchor),
    label,
    tone: "strong" as const,
  });
  return [
    {
      key: "today",
      offset: dayOffset(today, anchor),
      label: t.today,
      tone: "today",
    },
    ...(shootOn && shootOn === releaseOn
      ? [strong("shoot", shootOn, t.shootAndRelease(shortDayOf(shootOn)))]
      : []),
    ...(shootOn && shootOn !== releaseOn
      ? [strong("shoot", shootOn, t.shoot(shortDayOf(shootOn)))]
      : []),
    ...(releaseOn && releaseOn !== shootOn
      ? [strong("release", releaseOn, t.release(shortDayOf(releaseOn)))]
      : []),
  ];
}
