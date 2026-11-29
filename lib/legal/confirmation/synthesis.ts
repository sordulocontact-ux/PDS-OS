// The Confirmation of the Juridique, consolidated by title (retours d'Ibé
// « PDS MIC 3 », 04 et 05): the decisions to make first, each with its way
// to the decision; one line per title, filtered (Tous, À décider, À suivre,
// Clairs); before confirming, the actions the plan will hold, by title, each
// with who answers for it and by when. Written by code from the titles'
// synthesis (lib/legal/title-synthesis.ts), never by the model. Pure.

import { legal } from "@/lib/i18n/fr/legal";
import type { PlanItem } from "@/lib/legal/plan/proposal";
import type { TitleSynthesis, TitleView } from "@/lib/legal/title-synthesis";

const fr = { legal };
const t = fr.legal.titles;

/** What the title's side sheet opens on: a person's contract, its SACEM. */
export type TitleFocus =
  { kind: "contract"; personKey: string } | { kind: "sacem" };

export type ConfirmationDecision = {
  key: string;
  label: string;
  masterId: string;
  focus: TitleFocus;
};

/** The decisions to make before the plan, title by title: each person whose
 * contract is still to choose, each title whose SACEM is unknown. */
export function decisionsOf(titles: TitleSynthesis[]): ConfirmationDecision[] {
  return titles.flatMap((title) =>
    title.decisions.map((d): ConfirmationDecision =>
      d.kind === "contract"
        ? {
            key: `${title.masterId}:contract:${d.personKey}`,
            label: t.decisions.contract(d.name, title.title),
            masterId: title.masterId,
            focus: { kind: "contract", personKey: d.personKey },
          }
        : {
            key: `${title.masterId}:sacem`,
            label: t.decisions.sacem(title.title),
            masterId: title.masterId,
            focus: { kind: "sacem" },
          },
    ),
  );
}

export const TITLE_VIEWS = ["all", "decide", "follow", "clear"] as const;
export type TitleFilter = (typeof TITLE_VIEWS)[number];

export const inView = (title: TitleSynthesis, view: TitleFilter) =>
  view === "all" || title.view === (view as TitleView);

/** The titles of each filter, counted. */
export function viewCounts(
  titles: TitleSynthesis[],
): Record<TitleFilter, number> {
  return Object.fromEntries(
    TITLE_VIEWS.map((v) => [v, titles.filter((x) => inView(x, v)).length]),
  ) as Record<TitleFilter, number>;
}

/** The titles that depart from the project's SACEM rule. */
export const sacemExceptions = (titles: TitleSynthesis[]) =>
  titles.filter((x) => x.sacem && !x.sacem.inherited).map((x) => x.title);

/** An action the plan will hold, named, with who and by when. */
export type PreviewAction = {
  key: string;
  label: string;
  responsible: string | null;
  dueOn: string | null;
};
export type PreviewGroup = {
  // The title, or null for what concerns the whole project.
  masterId: string | null;
  title: string | null;
  actions: PreviewAction[];
};

/**
 * The plan the confirmation will generate, by title: an action of a title
 * (its split, SACEM, borrowing) under it; a person's contract under the
 * first title they are on; what concerns the whole project (the fiches)
 * first. Done actions are left out: nothing to do.
 */
export function previewByTitle(
  items: Array<
    Pick<PlanItem, "key" | "kind" | "masterId" | "label" | "status"> & {
      detail?: string | null;
      responsibleName: string | null;
      dueOn: string | null;
    }
  >,
  titles: TitleSynthesis[],
): PreviewGroup[] {
  const groups = new Map<string | null, PreviewGroup>([
    [null, { masterId: null, title: null, actions: [] }],
    ...titles.map((x): [string, PreviewGroup] => [
      x.masterId,
      { masterId: x.masterId, title: x.title, actions: [] },
    ]),
  ]);
  for (const item of items) {
    if (item.status === "done") continue;
    const person =
      item.kind === "contract" ? item.key.slice("contract:".length) : null;
    const masterId = person
      ? (titles.find((x) => x.contracts.some((c) => c.personKey === person))
          ?.masterId ?? null)
      : item.masterId;
    (groups.get(masterId) ?? groups.get(null))!.actions.push({
      key: item.key,
      // The fiches to have filled, named (audit du 29/11/2026: « 4 fiches »,
      // which?).
      label:
        item.kind === "onboarding" && item.detail
          ? fr.legal.plan.items.onboardingOf(item.label, item.detail)
          : item.label,
      responsible: item.responsibleName,
      dueOn: item.dueOn,
    });
  }
  return [...groups.values()].filter((g) => g.actions.length > 0);
}
