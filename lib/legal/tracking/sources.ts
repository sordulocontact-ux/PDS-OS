// Where one action of the Suivi stands, read from its source object
// (ticket Juridique 07: « Une Rule lit les objets sources »): the Réseau for
// the fiches, the project's contracts, the title's publishing split and
// SACEM declaration, the clearance. Pure.

import { routes } from "@/lib/auth/redirects";
import { legalDemarcheHref } from "@/lib/ui/legal-steps";
import { contractStateOf } from "@/lib/contracts/types";
import { contracts } from "@/lib/i18n/fr/contracts";
import { legal } from "@/lib/i18n/fr/legal";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { featuredArtists, featuredKey } from "@/lib/legal/forms/people";
import type { InventoryRows } from "@/lib/legal/inventory-rows";
import type { InventoryContributor } from "@/lib/legal/people-facts";
import type { PlanItemStatus } from "@/lib/legal/plan/proposal";
import type { PlanRow } from "@/lib/legal/plan/queries";
import type { TitleSacem } from "@/lib/legal/sacem-titles";
import type { SplitState } from "@/lib/legal/splits/queries";
import { titlePublishingLines } from "@/lib/legal/splits/shares";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { contracts, legal, legalDemarches };

export type TrackClearance = {
  id: string;
  status: string;
  updatedAt: string;
  // Conditions received wait for the direction: a decision, not a wait.
  termsPending?: boolean;
};

export type Source = {
  status: PlanItemStatus;
  // A refusal, a rejection, a terminated contract, a decision awaited.
  decision?: boolean;
  reason: string;
  since?: string | null;
  href: string | null;
};

export type SourceContext = {
  projectId: string;
  rows: InventoryRows;
  clearances: TrackClearance[];
  today: string;
  titleIds: Set<string>;
  credits: InventoryContributor[];
  // Normalized name → the person's contact, once linked.
  contactOf: Map<string, string | null>;
  // Contacts whose fiche de renseignements is complete (Juridique 02).
  completeContacts: Set<string>;
  // Each title's active split sheet (Juridique 04).
  splitOf: Map<string, SplitState>;
  // A collective's abandoned titles (their masters): their split, SACEM
  // and the contract of who is only on them are no longer needed (lot 9,
  // audit du 28/11/2026); computed, so a reactivation brings them back.
  abandonedMasters: Set<string>;
  // Each title's SACEM as decided (PDS MIC 3, 05), by master: a third
  // party's declaration is followed, an unknown one is a decision.
  sacem?: Record<string, TitleSacem>;
};

export function sourceContext(input: {
  projectId: string;
  rows: InventoryRows;
  clearances: TrackClearance[];
  today: string;
  completeContacts: Set<string>;
  splitOf: Map<string, SplitState>;
  abandonedMasters?: Set<string>;
  sacem?: Record<string, TitleSacem>;
}): SourceContext {
  const credits = [...input.rows.creditsOf.values()].flat();
  const contactOf = new Map<string, string | null>();
  for (const c of credits) {
    const key = normalizeSearch(c.name);
    contactOf.set(key, contactOf.get(key) ?? c.contactId);
  }
  // A featured artist is a person of the plan too (proposePlan's key): a
  // guest credited only as an artist, or invited on a son of a collective,
  // is never « plus crédité » (audit du 03/12/2026).
  for (const artist of featuredArtists(input.rows)) {
    const key = featuredKey(artist);
    if (!contactOf.has(key)) contactOf.set(key, artist.contact?.id ?? null);
  }
  // A performer of the legal file (a project of its own's main artist,
  // contracted since 04/12/2026, proposePlan's key) is a person of the
  // plan as long as they stay in it.
  for (const contact of input.rows.projectContacts)
    if (contact.role === "performer") {
      const key = `contact:${contact.contactId}`;
      if (!contactOf.has(key)) contactOf.set(key, contact.contactId);
    }
  return {
    ...input,
    abandonedMasters: input.abandonedMasters ?? new Set(),
    titleIds: new Set(input.rows.titles.map((m) => m.id)),
    credits,
    contactOf,
  };
}

const t = fr.legal.tracking.reasons;
const CLEARANCE_WAITING = [
  "rightsholders_identified",
  "contacted",
  "waiting_external",
  "negotiating",
  "agreement_reached",
  "document_pending",
  "signed",
];

export function itemSource(
  item: PlanRow,
  depsDone: boolean,
  ctx: SourceContext,
): Source {
  const { rows, projectId, titleIds, contactOf } = ctx;
  // "contract:ever" → kind "contract", ref "ever" (a ref may hold ":").
  const colon = item.key.indexOf(":");
  const kind = colon < 0 ? item.key : item.key.slice(0, colon);
  const ref = colon < 0 ? "" : item.key.slice(colon + 1);
  const waitOr = (reason: string, href: string | null): Source =>
    depsDone
      ? { status: "action_now", reason, href }
      : { status: "blocked", reason: t.waitsForOthers, href };

  if (kind === "onboarding") {
    // Done when every credited person's fiche is complete.
    const href = routes.projectLegalStep(projectId, "forms");
    // The credits of a collective's abandoned titles ask no fiche any more
    // (as legal_plan_item_done, 20261129030101).
    const missing = new Set(
      [...rows.creditsOf]
        .filter(([masterId]) => !ctx.abandonedMasters.has(masterId))
        .flatMap(([, list]) => list)
        .filter((c) => !c.contactId || !ctx.completeContacts.has(c.contactId))
        .map((c) => normalizeSearch(c.name)),
    );
    return missing.size === 0
      ? { status: "done", reason: t.allFichesComplete, href }
      : { status: "action_now", reason: t.fichesMissing(missing.size), href };
  }
  if (kind === "contract") {
    // Every state of a person's contract is done in their démarche.
    const person = legalDemarcheHref(projectId, "person", ref);
    if (!contactOf.has(ref))
      return { status: "obsolete", reason: t.noLongerCredited, href: null };
    // Credited only on abandoned titles: no contract to sign for them.
    const on = [...rows.creditsOf].flatMap(([masterId, list]) =>
      list.some((c) => normalizeSearch(c.name) === ref) ? [masterId] : [],
    );
    if (on.length > 0 && on.every((m) => ctx.abandonedMasters.has(m)))
      return { status: "obsolete", reason: t.titleAbandoned, href: null };
    const contactId = contactOf.get(ref);
    const theirs = rows.contracts.filter(
      (c) => contactId && c.partyIds.includes(contactId),
    );
    const states = theirs.map((c) => ({
      c,
      state: contractStateOf(c, ctx.today),
    }));
    const pick = (s: string) => states.find((x) => x.state === s);
    const signed = pick("signed");
    if (signed)
      return {
        status: "done",
        reason: t.signed,
        href: person,
      };
    const sent = pick("sent");
    // Back signed by the person: PDS signs, then the team checks (JUR-11).
    if (sent?.c.returned)
      return sent.c.countersigned
        ? { status: "action_now", reason: t.signatureToCheck, href: person }
        : {
            status: "waiting_external",
            decision: true,
            reason: t.awaitingCountersign,
            href: person,
          };
    if (sent)
      return {
        status: "waiting_external",
        reason: t.sentForSignature,
        since: sent.c.updatedAt,
        href: person,
      };
    const review = pick("in_review");
    if (review)
      return {
        status: "waiting_external",
        decision: true,
        reason: t.awaitingDirector,
        href: person,
      };
    const draft = pick("draft") ?? pick("approved");
    if (draft)
      return {
        status: "action_now",
        reason: fr.contracts.states[draft.state],
        href: person,
      };
    const ended = pick("expired") ?? pick("terminated");
    if (ended)
      return {
        status: "action_now",
        decision: true,
        reason: fr.contracts.states[ended.state],
        href: person,
      };
    // « La réception de la fiche Ever ne débloque que l'accord Ever »
    // (Juridique 07): a contract waits for its own person's fiche only.
    return contactId && ctx.completeContacts.has(contactId)
      ? {
          status: "action_now",
          reason: t.noContract,
          href: person,
        }
      : {
          status: "blocked",
          reason: t.waitsForFiche,
          href: person,
        };
  }
  if (kind === "splits") {
    if (!titleIds.has(ref))
      return { status: "obsolete", reason: t.titleRemoved, href: null };
    if (ctx.abandonedMasters.has(ref))
      return { status: "obsolete", reason: t.titleAbandoned, href: null };
    // Done once every person confirmed the active version (Juridique 04).
    const href = legalDemarcheHref(projectId, "split", ref);
    const split = ctx.splitOf.get(ref);
    if (split?.status === "confirmed")
      return { status: "done", reason: t.splitConfirmed, href };
    if (split?.status === "disputed")
      return {
        status: "action_now",
        decision: true,
        reason: t.splitDisputed,
        href,
      };
    if (split)
      return {
        status: "waiting_external",
        reason: t.splitWaiting(split.confirmed, split.total),
        since: split.since,
        href,
      };
    return waitOr(
      titlePublishingLines(rows.splitsOf.get(ref) ?? [])
        ? t.splitOnTitle
        : t.splitToDo,
      href,
    );
  }
  if (kind === "clearance") {
    const clearance = ctx.clearances.find((c) => c.id === ref);
    const href = legalDemarcheHref(projectId, "clearance", ref);
    if (!clearance || clearance.status === "abandoned")
      return { status: "obsolete", reason: t.clearanceGone, href: null };
    if (clearance.status === "cleared")
      return { status: "done", reason: t.cleared, href };
    if (["refused", "action_required"].includes(clearance.status))
      return {
        status: "action_now",
        decision: true,
        reason: t.clearance[clearance.status as "refused" | "action_required"],
        href,
      };
    if (clearance.termsPending)
      return {
        status: "action_now",
        decision: true,
        reason: t.clearanceTermsPending,
        href,
      };
    if (CLEARANCE_WAITING.includes(clearance.status))
      return {
        status: "waiting_external",
        reason: t.clearanceWaiting,
        since: clearance.updatedAt,
        href,
      };
    return { status: "action_now", reason: t.toInvestigate, href };
  }
  // formality (SACEM declaration of a title)
  if (!titleIds.has(ref))
    return { status: "obsolete", reason: t.titleRemoved, href: null };
  if (ctx.abandonedMasters.has(ref))
    return { status: "obsolete", reason: t.titleAbandoned, href: null };
  const sacem = rows.filedOf.get(ref)?.get("sacem");
  // The title's decision (PDS MIC 3, 05; the stored item follows it,
  // 20261128190401): nobody said yet → a decision to make now; « Non » →
  // nothing to declare; a third party → followed until it is registered.
  const decided = ctx.sacem?.[ref];
  const r = fr.legalDemarches.reasons;
  if (decided && kind === "sacem")
    return decided.declaration === "to_confirm"
      ? {
          status: "action_now",
          decision: true,
          reason: r.sacemToDecide,
          href: legalDemarcheHref(projectId, "sacem", ref),
        }
      : { status: "done", reason: r.sacemDecided, href: null };
  if (decided?.declaration === "no")
    return { status: "done", reason: r.sacemNone, href: null };
  if (
    decided?.handledBy === "third_party" &&
    decided.state !== "done" &&
    sacem?.status !== "confirmed" &&
    sacem?.status !== "rejected"
  )
    return {
      status: "waiting_external",
      reason: r.sacemThirdParty,
      since: sacem?.date ?? null,
      href: legalDemarcheHref(projectId, "sacem", ref),
    };
  if (decided?.state === "done" && sacem?.status !== "rejected")
    return {
      status: "done",
      reason: t.declared,
      href: legalDemarcheHref(projectId, "sacem", ref),
    };
  if (sacem?.status === "confirmed")
    return {
      status: "done",
      reason: t.declared,
      href: legalDemarcheHref(projectId, "sacem", ref),
    };
  if (sacem?.status === "submitted")
    return {
      status: "waiting_external",
      reason: t.submitted,
      since: sacem.date,
      href: legalDemarcheHref(projectId, "sacem", ref),
    };
  if (sacem?.status === "rejected")
    return {
      status: "action_now",
      decision: true,
      reason: t.rejected,
      href: legalDemarcheHref(projectId, "sacem", ref),
    };
  return waitOr(t.toDeclare, legalDemarcheHref(projectId, "sacem", ref));
}
