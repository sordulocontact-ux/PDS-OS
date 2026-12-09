// Where an action's points open (?etape=…, French and readable, like a
// deal's: lib/deals/stage-views.ts), and what a row of the rétroplanning
// says of an action. Client-safe.

import { routes } from "@/lib/auth/redirects";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { isLocked, type JourneyActor } from "@/lib/ui/journey";

import type { ActionPointKey, MarketingAction } from "./types";

const t = marketingActions;

export const POINT_PARAM = "etape";

export const POINT_SLUGS: Record<ActionPointKey, string> = {
  fiche: "fiche",
  quote: "devis",
  prep: "preparation",
  shoot: "tournage",
  post: "montage",
  versions: "versions",
  delivery: "livraison",
  publish: "publication",
  diffusion: "diffusion",
  results: "resultats",
  prepare: "preparer",
  launch: "lancer",
  measure: "mesurer",
};

export function pointOfSlug(value: unknown): ActionPointKey | null {
  const slug = Array.isArray(value) ? value[0] : value;
  if (typeof slug !== "string") return null;
  const hit = Object.entries(POINT_SLUGS).find(([, s]) => s === slug);
  return hit ? (hit[0] as ActionPointKey) : null;
}

export const actionPointHref = (
  projectId: string,
  actionId: string,
  point: ActionPointKey,
  anchor?: string | null,
) =>
  `${routes.projectMarketingAction(projectId, actionId, POINT_SLUGS[point])}${anchor ? `#${anchor}` : ""}`;

/** The point an action opens on: the viewer's, else the first open one,
 * else the first not done, else the last. */
export function entryPoint(a: MarketingAction): ActionPointKey {
  const p =
    a.points.find((x) => x.actor?.viewer && !isLocked(x.status) && x.status !== "done") ??
    a.points.find((x) => ["current", "waiting", "rework"].includes(x.status)) ??
    a.points.find((x) => x.status !== "done" && x.status !== "obsolete") ??
    a.points.at(-1);
  return p?.key ?? "fiche";
}

/** The gesture of an actor, opened on its point (and its section). */
export function actorAnchor(actor: JourneyActor | null): string | null {
  const href = actor?.href;
  if (!href) return null;
  const hash = href.indexOf("#");
  return hash >= 0 ? href.slice(hash + 1) : null;
}

/** What a row of the rétroplanning says (proto aState): « À vous · … » in
 * the selection colour, else who acts and on what, else whether it is
 * programmed or launched while its results wait for their day. */
export function actionState(
  a: MarketingAction,
  today: string,
): { text: string; mine: boolean } | null {
  if (a.cancelled) return { text: t.states.cancelled, mine: false };
  if (a.done) return { text: t.states.done, mine: false };
  const cur = a.points.find((p) => p.status !== "done" && p.status !== "obsolete");
  if (!cur) return null;
  if (cur.status === "upcoming" && cur.lockedBy && "day" in cur.lockedBy)
    return {
      text: a.date && today >= a.date ? t.states.launched : t.states.scheduled,
      mine: false,
    };
  const open = a.points.find(
    (p) => p.actor?.viewer && ["current", "waiting", "rework"].includes(p.status),
  );
  if (open?.actor) return { text: t.states.mine(open.actor.todo), mine: true };
  if (cur.status === "blocked" && cur.lockedBy && "strategy" in cur.lockedBy)
    return null;
  if (cur.actor) return { text: t.states.someone(cur.actor.name, cur.label), mine: false };
  return null;
}
