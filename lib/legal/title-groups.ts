// A collective's Juridique, one journey per title (retour d'Ibé du
// 18/11/2026, § 3.1: « quand il y a plusieurs titres, c'est le bordel »;
// Maël 23/11/2026: « 1 par son », as the Master). The trail chooses the
// scope: « Projet » holds the Dossier, the démarches of the whole project
// (the main artist, a beatmaker or intervenant of no guest title, a
// borrowing of no title) and the Sortie; each title, in the titles' order,
// the abandoned ones last, holds what is its own: a split, a SACEM
// declaration or a borrowing of its master, the fiche and contract of each
// artist it invites (a guest of two titles in both: the same démarche, done
// once). A title not in the Catalogue yet opens on « Rattacher le titre au
// Catalogue » (§ 3.6). Since the proto « juridique-par-son » (03/12/2026),
// « Projet » decides everything once (Questions sur les sons,
// Confirmation, which replaces « Contrats du titre »): a son is closed until
// then, and a person of a son (a guest, an ingé son credited on it) is in
// that son only. Only for a collective: a
// project of its own keeps its journey as it is (legalJourney). Pure,
// client-safe; read by lib/legal/title-layout.ts.

import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { joinArtistNames } from "@/lib/projects/participation-rules";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
  type ProjectTitle,
} from "@/lib/projects/title-rules";
import { titleHue, type Hue } from "@/lib/ui/category-hues";
import {
  type JourneyPerson,
  type JourneyStep,
  leadHref,
} from "@/lib/ui/journey";
import {
  LEGAL_ATTACH_SEGMENT,
  LEGAL_TITLE_CONTRACTS_SEGMENT,
  LEGAL_TITLE_CREDITS_SEGMENT,
  LEGAL_TITLE_PLAN_SEGMENT,
  legalAttachHref,
  legalAttachKey,
  legalTitleCreditsHref,
  legalTitleCreditsKey,
  legalTitlePlanHref,
  legalTitlePlanKey,
  type LegalDemarcheKind,
} from "@/lib/ui/legal-steps";

const fr = { legalCollective, legalDemarches };

const t = fr.legalDemarches;

/** A title of the collective as its group of the Juridique names it. */
export type LegalTitle = {
  // project_titles.id
  id: string;
  // Its name in the project (« Néons », « Titre de Jay (à nommer) »).
  label: string;
  // Its group's intertitle: a named title with its guests (« Néons ·
  // Jay »), an unnamed one as its label already names them; « (abandonné) »
  // after an abandoned one.
  heading: string;
  // Its guests, apart (the table of the Juridique's entry, under its name);
  // null when its label already names them.
  guests: string | null;
  masterId: string | null;
  // Its name as written in the project and its master's, to name or rename
  // it from its page's h1 (TitleHeading, Sacha 17/12/2026).
  workingTitle: string | null;
  masterName: string | null;
  abandoned: boolean;
  // The artists it invites (participations neither declined nor withdrawn).
  guestArtistIds: string[];
  // Its tag's hue, as the État des lieux and the Confirmation tag it (its
  // master's rank in the project); none before it is in the Catalogue.
  hue: Hue | null;
};

/** The project's titles as the Juridique groups them, in their order (the
 * abandoned ones last, sortProjectTitles). `masterIds`: the project's
 * masters in its order, for the hue. */
export function legalTitlesOf(
  titles: ProjectTitle[],
  masterIds: string[],
): LegalTitle[] {
  return titles.map((title) => {
    const guests = titleGuestNames(title.participations);
    const name = title.workingTitle ?? masterNameOf(title.master);
    const label = projectTitleLabel({
      position: title.position,
      workingTitle: title.workingTitle,
      masterTitle: masterNameOf(title.master),
      artists: guests,
    });
    // An unnamed title's label already says its guests.
    const guestNames =
      name && guests.length > 0 ? joinArtistNames(guests) : null;
    const named = guestNames ? t.groups.titleWith(label, guestNames) : label;
    const abandoned = title.status === "abandoned";
    const rank = title.master ? masterIds.indexOf(title.master.id) : -1;
    return {
      id: title.id,
      label,
      heading: abandoned ? t.groups.abandoned(named) : named,
      guests: guestNames,
      masterId: title.master?.id ?? null,
      workingTitle: title.workingTitle,
      masterName: masterNameOf(title.master),
      abandoned,
      guestArtistIds: title.participations
        .filter((p) => p.status !== "declined" && p.status !== "withdrawn")
        .map((p) => p.artist.id),
      hue: rank >= 0 ? titleHue(rank) : null,
    };
  });
}

/** What ties a démarche to a title: the master of a split, a SACEM
 * declaration or a borrowing; the artist pages a person is known as (their
 * key `artist:<id>`, the artist their contact is linked to) and the masters
 * they are credited on (a collective's ingé son goes to their son, proto
 * « juridique-par-son »; never the main artist, who is the whole
 * project's). */
export type DemarcheAnchor = {
  key: string;
  kind: LegalDemarcheKind;
  masterId: string | null;
  artistIds: string[];
  masterIds?: string[];
};

/** The titles a démarche belongs to; none: the whole project's. A person
 * goes to each title they are a guest of (the live ones: an abandoned
 * title takes a guest only when the project has no other title for them). */
export function titlesOfDemarche(
  anchor: DemarcheAnchor,
  titles: LegalTitle[],
): LegalTitle[] {
  if (anchor.kind === "person") {
    const theirs = titles.filter(
      (title) =>
        title.guestArtistIds.some((id) => anchor.artistIds.includes(id)) ||
        Boolean(title.masterId && anchor.masterIds?.includes(title.masterId)),
    );
    const live = theirs.filter((title) => !title.abandoned);
    return live.length > 0 ? live : theirs;
  }
  if (!anchor.masterId) return [];
  return titles.filter((title) => title.masterId === anchor.masterId);
}

/** One journey of a collective's Juridique: « Projet » or a title. */
export type LegalScope = {
  // « project », or the title's (titleGroupKey).
  key: string;
  // null: « Projet ».
  titleId: string | null;
  // « Projet », or the title's name in the project.
  label: string;
  // A title's tag before the step's h1 (« Néons · Jay »).
  heading: string;
  // A title's guests (LegalTitle.guests); null for « Projet ».
  guests: string | null;
  abandoned: boolean;
  hue: Hue | null;
  // Its master in the Catalogue (its cover); null for « Projet ».
  masterId: string | null;
  // The title's names (LegalTitle); null for « Projet ».
  workingTitle: string | null;
  masterName: string | null;
  // A son before the project's Confirmation (proto « juridique-par-son »):
  // seen in the list, never opened; a click leads to the Dossier.
  closed: boolean;
  steps: JourneyStep[];
};

export type TitleLayout = {
  projectId: string;
  // Every title of the project (abandoned ones too), by project title id.
  titleIds: string[];
  // The keys of the steps that are a person's fiche (« Fiche de X », alone
  // or beside their agreement): the frieze gathers them in « Fiches »
  // (lib/legal/points.ts).
  fiches: string[];
  // A person's agreement that asks nothing (« Pas d'accord nécessaire »):
  // not a démarche of « Accord », folded under « Sans accord » (Sacha,
  // 03/12/2026); the main artist's, never shown there (said once in the
  // Confirmation's rules).
  withoutAccord: string[];
  mainAccords: string[];
  // « Projet » first, then each title that has steps.
  scopes: LegalScope[];
};

export const PROJECT_SCOPE = "project";

/** The scope key of a title (two titles may read alike). */
export const titleGroupKey = (titleId: string) => `title:${titleId}`;

/** A step's link inside a title's journey: `?titre=` keeps the title (a
 * guest of two titles has one step in each), before any anchor. */
export function withTitre(href: string, titleId: string): string {
  const hash = href.indexOf("#");
  const anchor = hash >= 0 ? href.slice(hash) : "";
  // A link that already names a title names this one instead.
  const path = (hash >= 0 ? href.slice(0, hash) : href)
    .replace(/([?&])titre=[^&]*(&|$)/, (_, before: string, after: string) =>
      after ? before : "",
    )
    .replace(/[?&]$/, "");
  return `${path}${path.includes("?") ? "&" : "?"}titre=${titleId}${anchor}`;
}

/** `?titre=` of a person's step shown in « Projet »: the journey one clicked
 * it in stays « Projet », though the link alone opens their title. */
export const PROJECT_TITRE = "projet";

/** A link's page, without its query nor its anchor. */
const pathOf = (href: string) => href.split(/[?#]/)[0];

/** The journey a step is shown in: the URL's title when that title has the
 * step (« Projet » for PROJECT_TITRE), else the only title that has it (a
 * guest of one title opened from Travail or a notification, audit du
 * 29/11/2026: it opened in « Projet »), else the first scope that has it;
 * null: not in the layout. */
export function scopeOfStep(
  layout: TitleLayout,
  stepKey: string,
  titre: string | null,
): LegalScope | null {
  const has = (scope: LegalScope) => scope.steps.some((s) => s.key === stepKey);
  const named = layout.scopes.find(
    (scope) =>
      (titre === PROJECT_TITRE
        ? scope.key === PROJECT_SCOPE
        : scope.titleId === titre) && has(scope),
  );
  if (named) return named;
  const titles = layout.scopes.filter((scope) => scope.titleId && has(scope));
  return titles.length === 1 ? titles[0] : (layout.scopes.find(has) ?? null);
}

/** Where a scope opens: among its steps still open, the one that waits for
 * the viewer, else the first; all finished, its first. */
export function scopeEntry(scope: LegalScope): JourneyStep | null {
  const open = scope.steps.filter((s) => !stepFinished(s));
  return open.find((s) => s.actor?.viewer) ?? open[0] ?? scope.steps[0] ?? null;
}

/** A step that asks nothing more: done, or struck out (obsolete). The
 * scopes' list, the trail's switcher and their entry read it alike. */
export const stepFinished = (step: Pick<JourneyStep, "status">) =>
  step.status === "done" || step.status === "obsolete";

/** A step inside its title's group: the title is not said again, neither
 * in its title (« Répartition de l'édition », not « … « Néons » ») nor in
 * what is expected under it (« Proposer la répartition », the gestures of
 * legalDemarches.todo naming a title « de « X » »). Travail, the home and
 * the step's own page keep the journey's step, with the title. */
function inTitle(kind: LegalDemarcheKind, step: JourneyStep): JourneyStep {
  if (kind !== "split" && kind !== "sacem") return step;
  const named = step.subject ? ` de « ${step.subject} »` : null;
  return {
    ...step,
    // The decision to make first, not yet the declaration (PDS MIC 3, 05).
    title:
      kind === "sacem" &&
      step.title === t.titles.sacemDecide(step.subject ?? "")
        ? t.inTitle.sacemDecide
        : t.inTitle[kind],
    actor:
      step.actor && named
        ? { ...step.actor, todo: step.actor.todo.replace(named, "") }
        : step.actor,
  };
}

/** « Rattacher au Catalogue »: a step of the spine only (Travail
 * and the project's journey never list it), open while the title has no
 * master. */
function attachStep(
  projectId: string,
  title: LegalTitle,
  owner: JourneyPerson | null,
): JourneyStep {
  return {
    key: legalAttachKey(title.id),
    href: legalAttachHref(projectId, title.id),
    title: t.attach.title,
    why: "",
    status: "current",
    owner: null,
    validator: null,
    prereq: [],
    next: [],
    actor: owner ? { ...owner, todo: t.attach.title } : null,
    summary: null,
  };
}

/**
 * What a title in the Catalogue still needs before its démarches exist
 * (Sacha, 28/11/2026: once attached, its Juridique read « Terminé »): its
 * authors credited in the Catalogue (no split nor SACEM is proposed without
 * a composer, an author or an arranger), else, when the plan was launched
 * before it, its split and SACEM « Ajouter au plan » (the Plan d'action's
 * gesture). Steps of the spine only, current while they last, gone once
 * the démarches they bring are in the journey.
 */
export function titlePendingSteps(
  projectId: string,
  title: LegalTitle,
  {
    credited,
    added,
    owner,
  }: { credited: boolean; added: boolean; owner: JourneyPerson | null },
): JourneyStep[] {
  if (!title.masterId || title.abandoned) return [];
  const base = {
    why: "",
    status: "current" as const,
    owner: null,
    validator: null,
    prereq: [],
    next: [],
  };
  const actor = (todo: string) => (owner ? { ...owner, todo } : null);
  if (!credited)
    return [
      {
        ...base,
        key: legalTitleCreditsKey(title.id),
        href: legalTitleCreditsHref(projectId, title.id),
        title: t.titleCredits.title,
        summary: t.titleCredits.summary,
        actor: actor(t.titleCredits.title),
      },
    ];
  if (!added) return [];
  return [
    {
      ...base,
      key: legalTitlePlanKey(title.id),
      href: legalTitlePlanHref(projectId, title.id),
      title: t.titlePlan.title,
      summary: t.titlePlan.summary,
      actor: actor(t.titlePlan.title),
    },
  ];
}

/** A son's step before the Confirmation: locked, nobody acts, and what it
 * waits for leads to the Dossier (« Ouvrir le Dossier »). */
function closedStep(
  step: JourneyStep,
  dossier: { label: string; href: string },
): JourneyStep {
  if (step.status === "done" || step.status === "obsolete") return step;
  return {
    ...step,
    status: "blocked",
    actor: null,
    alert: undefined,
    prereq: [],
    external: [
      {
        key: "confirmation",
        label: dossier.label,
        done: false,
        links: [
          { label: fr.legalCollective.son.openDossier, href: dossier.href },
        ],
      },
    ],
  };
}

/**
 * The Juridique's journeys of a collective: `steps` as legalJourney built
 * them (Dossier, démarches, Sortie), each démarche put in « Projet » or in
 * its titles' journeys (`anchors`, by step key); a person in « Projet » and
 * in their titles' journeys. A title without a master
 * and not abandoned starts with its attach step; a title with nothing in it
 * has no journey. `extra`: more steps of a title's journey, after its
 * attach step and before its démarches (« Contrats du titre »). A title's
 * steps link with `?titre=`.
 */
export function layoutByTitle(input: {
  projectId: string;
  steps: JourneyStep[];
  anchors: DemarcheAnchor[];
  titles: LegalTitle[];
  extra?: Record<string, JourneyStep[]>;
  // The project's owner, who acts on a title's own steps (attach,
  // authors, plan): « À vous » for them, else whom we wait for.
  owner?: JourneyPerson | null;
  // Before the Confirmation, every son is closed: its steps locked, each
  // leading to the Dossier's step in progress (proto « juridique-par-son »).
  closed?: { label: string; href: string } | null;
  // The steps that are a person's fiche (TitleLayout.fiches).
  fiches?: string[];
  withoutAccord?: string[];
  mainAccords?: string[];
}): TitleLayout {
  const anchorOf = new Map(input.anchors.map((a) => [a.key, a]));
  const project: JourneyStep[] = [];
  const byTitle = new Map<string, JourneyStep[]>(
    input.titles.map((title) => [title.id, []]),
  );
  for (const step of input.steps) {
    const anchor = anchorOf.get(step.key);
    const titles = anchor ? titlesOfDemarche(anchor, input.titles) : [];
    if (!anchor || titles.length === 0) {
      project.push(step);
      continue;
    }
    // A person of a son is in that son only, never in « Projet » too
    // (proto « juridique-par-son », 03/12/2026).
    for (const title of titles)
      byTitle.get(title.id)?.push(inTitle(anchor.kind, step));
  }
  const scopes = input.titles.flatMap((title): LegalScope[] => {
    const own = [
      ...(title.masterId || title.abandoned
        ? []
        : [attachStep(input.projectId, title, input.owner ?? null)]),
      ...(input.extra?.[title.id] ?? []),
      ...(byTitle.get(title.id) ?? []),
    ];
    if (own.length === 0) return [];
    // A shortcut under « Se débloque quand … » to a step of this title's
    // journey keeps the title (a guest's fiche before their agreement).
    const local = new Set(own.map((step) => pathOf(step.href)));
    const keepTitre = (link: { label: string; href: string }) =>
      local.has(pathOf(link.href))
        ? { ...link, href: withTitre(link.href, title.id) }
        : link;
    return [
      {
        key: titleGroupKey(title.id),
        titleId: title.id,
        label: title.label,
        heading: title.heading,
        guests: title.guests,
        abandoned: title.abandoned,
        hue: title.hue,
        masterId: title.masterId,
        workingTitle: title.workingTitle,
        masterName: title.masterName,
        closed: Boolean(input.closed),
        steps: own.map((step) => {
          const shown = input.closed ? closedStep(step, input.closed) : step;
          return {
            ...shown,
            href: withTitre(step.href, title.id),
            actor: step.actor?.href
              ? { ...step.actor, href: withTitre(step.actor.href, title.id) }
              : step.actor,
            // The closed step's own prerequisite (the Dossier to confirm), not
            // the open step's: it overwrote it, so a closed son's step said
            // nothing of why it was locked (12/12/2026).
            external: shown.external?.map((p) =>
              p.links ? { ...p, links: p.links.map(keepTitre) } : p,
            ),
          };
        }),
      },
    ];
  });
  return {
    projectId: input.projectId,
    titleIds: input.titles.map((title) => title.id),
    fiches: input.fiches ?? [],
    withoutAccord: input.withoutAccord ?? [],
    mainAccords: input.mainAccords ?? [],
    scopes: [
      {
        key: PROJECT_SCOPE,
        titleId: null,
        label: t.groups.project,
        heading: t.groups.project,
        guests: null,
        abandoned: false,
        hue: null,
        masterId: null,
        workingTitle: null,
        masterName: null,
        closed: false,
        steps: project,
      },
      ...scopes,
    ],
  };
}

// A collective's title steps that only its journey holds, by their key's
// prefix (lib/ui/legal-steps.ts).
const TITLE_OWN: Record<string, keyof typeof t.titleTodo> = {
  [LEGAL_ATTACH_SEGMENT]: "attach",
  [LEGAL_TITLE_CONTRACTS_SEGMENT]: "contracts",
  [LEGAL_TITLE_CREDITS_SEGMENT]: "credits",
  [LEGAL_TITLE_PLAN_SEGMENT]: "plan",
};

/**
 * The steps of the titles' journeys that the project's journey does not
 * hold (« Rattacher au Catalogue », « Contrats du titre », « Créditer les
 * auteurs », « Ajouter au plan »), for Travail, the home and the badges
 * (audit du 29/11/2026: « À vous » in the Juridique, nowhere else): each
 * gesture names its title (« Confirmer les contrats de « Dernier tram » »)
 * and opens on it.
 */
export function titleOwnSteps(layout: TitleLayout): JourneyStep[] {
  return layout.scopes.flatMap((scope) =>
    scope.titleId && !scope.closed
      ? scope.steps.flatMap((step) => {
          const kind = TITLE_OWN[step.key.slice(0, step.key.indexOf(":"))];
          if (!kind) return [];
          return [
            {
              ...step,
              subject: scope.label,
              actor: step.actor && {
                ...step.actor,
                todo: t.titleTodo[kind](scope.label),
                href: step.actor.viewer ? leadHref(step.href) : undefined,
              },
            },
          ];
        })
      : [],
  );
}
