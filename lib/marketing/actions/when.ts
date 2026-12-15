// What an action says of its days wherever it is read as text (its page,
// the PDF, PO): « samedi 28 novembre, J-7 », or for a period « du 10 au
// 20 déc., J-14 → J-4 » (12/12/2026). Computed by the code from its
// release, never stored. Client-safe.

import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { planche } from "@/lib/i18n/fr/planche";
import { formatDay } from "@/lib/utils/day";

import type { MarketingAction } from "./types";

type Days = Pick<
  MarketingAction,
  "date" | "offsetDays" | "timing" | "endDate" | "endOffsetDays"
>;

/** Its days in words, null when it has none yet. */
export function actionDays(a: Days): string | null {
  if (!a.date) return null;
  if (a.timing === "period" && a.endDate) {
    const jn =
      a.offsetDays !== null && a.endOffsetDays !== null
        ? `, ${planche.spanJn(a.offsetDays, a.endOffsetDays)}`
        : "";
    return `${planche.span(a.date, a.endDate)}${jn}`;
  }
  return `${formatDay(a.date)}${a.offsetDays !== null ? `, ${planche.jn(a.offsetDays)}` : ""}`;
}

/** The label of its day on its page: a deadline « Pour le », a period
 * « Période », else the point's own (« Publication le », « Le »). */
export function actionDaysLabel(
  a: Pick<MarketingAction, "timing">,
  own: string,
) {
  const t = marketingActions.view;
  return a.timing === "period"
    ? t.periodOn
    : a.timing === "deadline"
      ? t.dueOn
      : own;
}
