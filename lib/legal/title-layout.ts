import "server-only";

import { can } from "@/lib/auth/access";
import {
  demarcheSteps,
  ficheStepKey,
  type Demarche,
} from "@/lib/legal/demarches/build";
import { readInventoryRows } from "@/lib/legal/inventory-rows";
import { CREATOR_ROLES } from "@/lib/legal/plan/proposal-titles";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { isMainArtist, mainArtistOf } from "@/lib/legal/main-artist";
import { guestAccordsFirst } from "@/lib/legal/son-lines";
import { legalClearanceRows } from "@/lib/legal/shared-rows";
import {
  layoutByTitle,
  legalTitlesOf,
  titlePendingSteps,
  type DemarcheAnchor,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import {
  legalProjectTitles,
  loadAwaitingAgreements,
} from "@/lib/legal/title-contracts";
import { trackedCache } from "@/lib/projects/live-deps";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";
import type { JourneyStep } from "@/lib/ui/journey";

const fr = { legalCollective };

/**
 * The Juridique's journey of a collective, one group per title
 * (lib/legal/title-groups.ts), for the spine and the head of its steps;
 * null for any other project (its journey stays as legalJourney built it).
 * Read with the viewer's session, once per render: the project's titles
 * and their guests, its borrowings' masters, and the artist page each guest
 * is linked to in the Réseau (network_contacts.artist_id, ids only: no
 * contact is shown from here). Since the proto « juridique-par-son »
 * (03/12/2026): no « Contrats du titre » any more (the Confirmation decides
 * every contract once), a son is closed until the dossier is confirmed, and
 * a guest's « Accord de X » comes first in their son, waiting for whom
 * carries the deal while the accord is not validated (§ 3.5).
 */
export const legalTitleLayout = trackedCache(
  async (projectId: string): Promise<TitleLayout | null> => {
    const ctx = await legalJourneyContext(projectId);
    if (!ctx.project.collective) return null;
    const [titles, clearances, awaiting, rows, deals] = await Promise.all([
      legalProjectTitles(projectId),
      legalClearanceRows(projectId),
      loadAwaitingAgreements(projectId),
      // The titles' credits (memoised per request, the plan reads them).
      readInventoryRows(
        projectId,
        ctx.project.masters,
        can(ctx.access, "manage_catalog"),
      ),
      // Who carries each guest's negotiation (the accord a contract waits
      // for), read with the viewer's session.
      createClient().then((supabase) =>
        supabase
          .from("deals")
          .select(
            "participation_id, stage, assignee_person_id, assignee:people!deals_assignee_person_id_fkey(first_name, last_name)",
          )
          .eq("project_id", projectId)
          .not("participation_id", "is", null),
      ),
    ]);
    if (deals.error)
      console.error("legalTitleLayout deals:", deals.error.message);
    // A title with a composer, an author or an arranger: its split and its
    // SACEM can be proposed.
    const credited = (masterId: string | null) =>
      Boolean(masterId) &&
      (rows.creditsOf.get(masterId ?? "") ?? []).some((c) =>
        CREATOR_ROLES.includes(c.role),
      );
    // The project's owner acts on a title's own steps.
    const owner = ctx.project.ownerPersonId
      ? {
          name: ctx.project.ownerName ?? "—",
          viewer: ctx.project.ownerPersonId === ctx.access.personId,
          viaLink: false,
        }
      : null;
    const added = new Set(
      ctx.tracking.state === "tracking" ? ctx.tracking.addedMasters : [],
    );
    if (clearances.error)
      console.error("legalTitleLayout clearances:", clearances.error.message);
    const legalTitles = legalTitlesOf(
      titles,
      ctx.project.masters.map((m) => m.id),
    );
    const guests = [
      ...new Set(legalTitles.flatMap((title) => title.guestArtistIds)),
    ];
    const artistsOf = new Map<string, string[]>();
    if (guests.length > 0) {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("network_contacts")
        .select("id, artist_id")
        .in("artist_id", guests);
      if (error) console.error("legalTitleLayout contacts:", error.message);
      for (const row of data ?? [])
        if (row.artist_id)
          artistsOf.set(row.id, [
            ...(artistsOf.get(row.id) ?? []),
            row.artist_id,
          ]);
    }
    const masterOfClearance = new Map(
      (clearances.data ?? []).map((c) => [c.id, c.master_id]),
    );
    // A person goes to the sons they are credited on too (an ingé son);
    // the main artist only to the sons whose SACEM needs their fiche
    // (Sacha, 03/12/2026: it never blocks the dossier in « Projet »).
    const main = mainArtistOf(ctx.project);
    const formOf = new Map(ctx.forms.map((f) => [f.key, f]));
    const creditedOn = (d: Demarche): string[] => {
      const form = formOf.get(d.ref);
      if (!form) return [];
      if (isMainArtist(main, { artistId: form.artistId, name: form.name }))
        return ctx.mainFicheMasters;
      return form.masterIds;
    };
    // Each step of a démarche (a person's fiche and agreement) goes where
    // the démarche goes.
    const anchors = ctx.demarches.flatMap((d) =>
      demarcheSteps(d).map((step): DemarcheAnchor => ({
        key: step.key,
        kind: d.kind,
        masterId:
          d.kind === "split" || d.kind === "sacem"
            ? d.ref
            : d.kind === "clearance"
              ? (masterOfClearance.get(d.ref) ?? null)
              : null,
        artistIds:
          d.kind === "person" ? personArtists(d, ctx.forms, artistsOf) : [],
        masterIds: d.kind === "person" ? creditedOn(d) : [],
      })),
    );
    const extra = Object.fromEntries(
      legalTitles
        .filter((title) => !title.abandoned)
        .map((title) => [
          title.id,
          titlePendingSteps(projectId, title, {
            credited: credited(title.masterId),
            added: Boolean(title.masterId && added.has(title.masterId)),
            owner,
          }),
        ]),
    );
    // A guest whose accord is awaited: their « Accord de X » waits for whom
    // carries the deal (« En attente de Malik Durand : conclure
    // l'accord »), and comes first in their son.
    const awaitingArtists = new Set(awaiting.guests.map((g) => g.artistId));
    const carrierOf = new Map<string, { name: string; viewer: boolean }>();
    for (const title of titles)
      for (const p of title.participations) {
        const deal = (deals.data ?? []).find(
          (row) => row.participation_id === p.id && row.stage !== "abandoned",
        );
        if (deal?.assignee)
          carrierOf.set(p.artist.id, {
            name: personName(deal.assignee.first_name, deal.assignee.last_name),
            viewer: deal.assignee_person_id === ctx.access.personId,
          });
      }
    const accordOf = new Map<string, string>();
    for (const a of anchors)
      if (a.kind === "person" && a.key.startsWith("person:"))
        for (const id of a.artistIds)
          if (awaitingArtists.has(id)) accordOf.set(a.key, id);
    const steps = ctx.steps.map((step): JourneyStep => {
      const artistId = accordOf.get(step.key);
      if (!artistId || step.status === "done" || step.actor) return step;
      const carrier = carrierOf.get(artistId);
      return carrier
        ? {
            ...step,
            status: "waiting",
            actor: {
              name: carrier.name,
              viewer: carrier.viewer,
              viaLink: false,
              todo: fr.legalCollective.son.conclude,
            },
          }
        : step;
    });
    const layout = layoutByTitle({
      projectId,
      steps,
      anchors,
      titles: legalTitles,
      extra,
      owner,
      closed: closedUntil(ctx.steps),
      fiches: ctx.demarches.flatMap(ficheKeys),
      // The agreements that ask nothing: the main artist's (never shown in
      // « Accord »), and any other person's « Pas d'accord nécessaire ».
      ...noAccordKeys(ctx.demarches, (d) => {
        const form = formOf.get(d.ref);
        return isMainArtist(main, {
          artistId:
            form?.artistId ??
            (d.ref.startsWith("artist:") ? d.ref.slice(7) : null),
          name: form?.name ?? d.subject,
        });
      }),
    });
    const first = new Set(accordOf.keys());
    return {
      ...layout,
      scopes: layout.scopes.map((scope) =>
        scope.titleId
          ? { ...scope, steps: guestAccordsFirst(scope.steps, first) }
          : scope,
      ),
    };
  },
);

/** Before the dossier is confirmed (and its plan launched), every son is
 * closed and leads to the Dossier's step in progress. */
function closedUntil(
  steps: JourneyStep[],
): { label: string; href: string } | null {
  const confirmation = steps.find((s) => s.key === "confirmation");
  if (!confirmation || confirmation.status === "done") return null;
  const open =
    steps.find((s) => s.key === "framing" && s.status !== "done") ??
    confirmation;
  return { label: confirmation.title, href: open.href };
}

/** The steps of a démarche that are a person's fiche: their fiche step,
 * or the démarche itself when the fiche is all it asks (no agreement). */
export function ficheKeys(d: Demarche): string[] {
  if (d.kind !== "person") return [];
  if (d.ficheStep) return [ficheStepKey(d.ref)];
  const ficheOnly =
    d.parts.length > 0 && d.parts.every((p) => p.panel.kind === "fiche");
  return ficheOnly ? [d.step.key] : [];
}

/** A person's agreement step that asks nothing: their contract « Pas
 * d'accord nécessaire » (never their fiche, which stays a démarche). */
export function noAccordKeys(
  demarches: Demarche[],
  isMain: (d: Demarche) => boolean,
): { withoutAccord: string[]; mainAccords: string[] } {
  const withoutAccord: string[] = [];
  const mainAccords: string[] = [];
  for (const d of demarches) {
    if (d.kind !== "person" || ficheKeys(d).includes(d.step.key)) continue;
    const main = isMain(d);
    const none = d.parts.some(
      (p) => p.panel.kind === "contract" && p.panel.row.state === "not_needed",
    );
    if (main) mainAccords.push(d.step.key);
    else if (none) withoutAccord.push(d.step.key);
  }
  return { withoutAccord, mainAccords };
}

/** The artist pages a person of the Juridique is known as: their key
 * (`artist:<id>`, a guest not in the Réseau yet), their fiche's artist, the
 * artist their contact is linked to. */
function personArtists(
  d: Demarche,
  forms: Array<{
    key: string;
    contactId: string | null;
    artistId: string | null;
  }>,
  artistsOf: Map<string, string[]>,
): string[] {
  const form = forms.find((f) => f.key === d.ref);
  const contactId =
    form?.contactId ??
    (d.ref.startsWith("contact:") ? d.ref.slice("contact:".length) : null);
  return [
    ...(d.ref.startsWith("artist:") ? [d.ref.slice("artist:".length)] : []),
    ...(form?.artistId ? [form.artistId] : []),
    ...(contactId ? (artistsOf.get(contactId) ?? []) : []),
  ];
}
