import { routes } from "@/lib/auth/redirects";
import { deals } from "@/lib/i18n/fr/deals";
import { journey } from "@/lib/i18n/fr/journey";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { work } from "@/lib/i18n/fr/work";
import { legalParticipationsHref } from "@/lib/ui/legal-steps";
import {
  actionHref,
  nextOf,
  withModule,
  type JourneyStep,
} from "@/lib/ui/journey";
import type { ActionModuleKey } from "@/lib/journey/types";
import { addDays, weekStartOf } from "@/lib/utils/calendar-period";
import { formatShortDay } from "@/lib/utils/day";
import type { MyJourneyWork } from "@/lib/work/journeys";
import type { MyWork } from "@/lib/work/queries";

const fr = { deals, journey, masterPage, work };

/** The tabs of the global Travail, « Tout » first. What is late is a group
 * of the list, not a tab: it is always seen first. */
export const WORK_VIEWS = ["all", "todo", "validate"] as const;
export type WorkView = (typeof WORK_VIEWS)[number];

/** The groups of the list, in order: by when, then what waits for others. */
export const WORK_GROUPS = [
  "overdue",
  "week",
  "later",
  "undated",
  "others",
] as const;
export type WorkGroup = (typeof WORK_GROUPS)[number];

/**
 * What the row asks: a step to do or to decide (journeys), a task tied to no
 * workflow, a project to accept or to transmit again, one waiting for a
 * project manager, PO's proposals to review, a studio session's report.
 */
export type WorkRowKind =
  | "do"
  | "validate"
  | "task"
  | "deliverable"
  | "accept"
  | "retransmit"
  | "awaiting"
  | "proposals"
  | "session"
  | "deal";

/** One line of the global Travail, computed by code. */
export type WorkRow = {
  key: string;
  kind: WorkRowKind;
  group: WorkGroup;
  href: string;
  // The action's wording, when the code already wrote it (a journey's step,
  // a task); else the page words it from `kind`.
  title: string | null;
  // Its workflow (the « Module » tag), when it has one.
  module: ActionModuleKey | null;
  // Where in it, « Production › Pochette › Valider », or an artist's name.
  place: string | null;
  // Its project: the hue of its tag in the table (lib/ui/category-hues.ts).
  projectId: string;
  projectTitle: string;
  due: string | null;
  overdue: boolean;
  // The five questions (docs/VISION-UX.md § 2), for the row in the lead:
  // why (the step's sentence, else the kind's), who validates, what follows.
  why: string;
  validator: string | null;
  then: string[];
  // A project in the handover circuit: its status.
  projectStatus?: string;
  // PO's proposals waiting in the project.
  proposalCount?: number;
};

const viewsOf: Record<WorkRowKind, WorkView[]> = {
  do: ["todo"],
  validate: ["validate"],
  task: ["todo"],
  deliverable: ["todo"],
  accept: ["todo"],
  retransmit: ["todo"],
  // Someone else's move: listed, never counted as the viewer's.
  awaiting: [],
  proposals: ["validate"],
  session: ["todo"],
  deal: ["todo"],
};

export const inView = (row: WorkRow, view: WorkView) =>
  view === "all" || viewsOf[row.kind].includes(view);

/** The viewer's own move (not a project waiting for someone else). */
export const isMine = (row: WorkRow) => row.kind !== "awaiting";

/** « Maintenant » of the Travail and the home: a project handed over to the
 * viewer (to accept, or to transmit again) before anything else — nothing
 * starts without it — then the first of their moves in the list's order. */
export const leadOf = (rows: WorkRow[]): WorkRow | null =>
  rows.find((row) => row.kind === "accept" || row.kind === "retransmit") ??
  rows.find(isMine) ??
  null;

/** Late, this week (to Sunday), later, undated; others' moves apart. */
function groupOf(
  row: Pick<WorkRow, "kind" | "due" | "overdue">,
  today: string,
): WorkGroup {
  if (row.kind === "awaiting") return "others";
  if (row.overdue) return "overdue";
  if (!row.due) return "undated";
  return row.due <= addDays(weekStartOf(today), 6) ? "week" : "later";
}

// Overdue first, then the earliest due date, undated after, what waits for
// someone else last; then the project's title.
const rank = (row: WorkRow) =>
  `${WORK_GROUPS.indexOf(row.group)}${row.due ?? "9999"}`;

/** Who validates the step, when it is not the viewer's own decision. */
function validatorOf(step: JourneyStep): string | null {
  if (step.actor?.kind === "validate") return null;
  const names =
    step.roles?.filter((r) => r.kind === "valid").map((r) => r.name) ?? [];
  return names.length > 0 ? names.join(", ") : (step.validator?.name ?? null);
}

/** What the step unlocks, « Mastering · Karim Haddou »; « · vous » when it
 * falls to the viewer again (the step is theirs: its actor is them). */
function thenOf(step: JourneyStep, steps: JourneyStep[]): string[] {
  return nextOf(step, steps).map((n) =>
    n.who
      ? fr.journey.nextBy(
          withModule(n),
          n.who === step.actor?.name ? fr.work.lead.you : n.who,
        )
      : withModule(n),
  );
}

const sameWords = (a: string, b: string) =>
  a.toLocaleLowerCase("fr").includes(b.toLocaleLowerCase("fr"));

/** Where in its module, « Production › Pochette »: the step's name left out
 * when the action already says it (« Démarrer le cadrage » under « Démarrer
 * le cadrage », « Préparer le contrat de Sami Kader » under « Sami Kader ·
 * fiche et contrat »), so the row's context never repeats its title. */
function placeOfStep(title: string, part: string | null, step: JourneyStep) {
  const said =
    sameWords(title, step.title) ||
    (step.subject ? sameWords(title, step.subject) : false);
  return [part, said ? null : step.title].filter(Boolean).join(" › ") || null;
}

type Draft = Omit<WorkRow, "group">;

/**
 * Every row of the global Travail in one list (docs/VISION-UX.md § 3, « Une
 * seule source »): the journeys' actions (lib/work/journeys.ts) and what
 * comes before or beside them (lib/work/queries.ts), grouped by when.
 */
export function workRowsOf(
  work: MyWork,
  journeys: MyJourneyWork,
  today: string,
): WorkRow[] {
  const why = fr.work.lead.why;
  const drafts: Draft[] = [
    ...journeys.projects.flatMap((project) =>
      project.mine.map((a): Draft => {
        const title = a.step.actor?.todo ?? a.step.title;
        return {
          key: `step|${project.projectId}|${a.place}|${a.step.key}|${a.step.href}`,
          kind: a.step.actor?.kind === "validate" ? "validate" : "do",
          // The gesture's own section when the step shows it first.
          href: actionHref(a.step),
          title,
          module: a.module,
          place: placeOfStep(title, a.partLabel ?? null, a.step),
          projectId: project.projectId,
          projectTitle: project.projectTitle,
          due: a.step.due ?? null,
          overdue: a.step.alert === "overdue",
          why: a.step.why,
          validator: validatorOf(a.step),
          then: thenOf(a.step, project.stepsByPlace[a.place] ?? []),
        };
      }),
    ),
    ...work.tasks.map((task): Draft => ({
      key: `task|${task.id}`,
      kind: task.kind,
      href: task.href,
      title: task.title,
      // A deliverable is the Marketing's (its Conception).
      module: task.kind === "deliverable" ? "marketing" : null,
      place: null,
      projectId: task.projectId,
      projectTitle: task.projectTitle,
      due: task.dueDate,
      overdue: task.overdue,
      why: why[task.kind],
      validator: null,
      then: [],
    })),
    ...(
      [
        ["accept", work.toAccept],
        ["retransmit", work.toRetransmit],
        ["awaiting", work.awaitingAcceptance],
      ] as const
    ).flatMap(([kind, projects]) =>
      projects.map((p): Draft => ({
        key: `${kind}|${p.id}`,
        kind,
        href: routes.project(p.id),
        title: null,
        module: null,
        place: p.artistName || null,
        projectId: p.id,
        projectTitle: p.title,
        due: null,
        overdue: false,
        why: why[kind],
        validator: null,
        then: [],
        projectStatus: p.status,
      })),
    ),
    ...work.proposals.map((p): Draft => ({
      key: `proposals|${p.projectId}`,
      kind: "proposals",
      href: p.href,
      title: null,
      module: null,
      place: null,
      projectId: p.projectId,
      projectTitle: p.projectTitle,
      due: null,
      overdue: false,
      why: why.proposals,
      validator: null,
      then: [],
      proposalCount: p.count,
    })),
    ...work.sessions.map((s): Draft => ({
      key: `session|${s.id}`,
      kind: "session",
      // Opened on its report (components/sessions/session-page).
      href: `${routes.session(s.id)}#compte-rendu`,
      title: fr.work.table.titles.session,
      module: null,
      place: [
        fr.work.table.session.place(
          fr.masterPage.sessions.kinds[s.kind],
          s.date ? formatShortDay(s.date, { bare: true }) : null,
        ),
        s.artists.map((a) => a.name).join(", "),
      ]
        .filter(Boolean)
        .join(" · "),
      projectId: s.projects[0]?.id ?? "",
      projectTitle: s.projects[0]?.name ?? fr.work.table.session.noProject,
      // Due once the session is over: no date of its own, never « late ».
      due: null,
      overdue: false,
      why: why.session,
      validator: null,
      then: [],
    })),
    ...work.waivers.map((w): Draft => ({
      key: `waiver|${w.id}`,
      kind: "validate",
      href: legalParticipationsHref(w.projectId),
      title: fr.work.table.waiver.title(w.artist),
      module: "legal",
      place: null,
      projectId: w.projectId,
      projectTitle: w.projectTitle,
      due: null,
      overdue: false,
      why: fr.work.table.waiver.why,
      validator: null,
      then: [],
    })),
    // The deals (BIZ 4): their page, their project when they have one,
    // else their artist as the tag.
    ...work.deals.map(({ deal, kind, title, due, overdue }): Draft => ({
      key: `deal|${deal.id}`,
      kind,
      href: routes.deal(deal.id),
      title,
      module: null,
      place: [
        deal.projectTitle ? deal.artistName : null,
        fr.deals.work.place(fr.deals.stages[deal.stage]),
      ]
        .filter(Boolean)
        .join(" · "),
      projectId: deal.projectId ?? deal.artistId ?? "",
      projectTitle: deal.projectTitle ?? deal.artistName ?? "",
      due,
      overdue,
      why:
        kind === "validate" ? fr.deals.work.why.decide : fr.deals.work.why.deal,
      validator: null,
      then: [],
    })),
  ];
  return drafts
    .map((row): WorkRow => ({ ...row, group: groupOf(row, today) }))
    .sort(
      (a, b) =>
        rank(a).localeCompare(rank(b)) ||
        a.projectTitle.localeCompare(b.projectTitle, "fr"),
    );
}
