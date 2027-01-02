// The Master as a journey of five steps (docs/VISION-UX.md § 4, proto
// `master-v2.html`): Source, Brief, Mixage, Mastering, Master final. Pure:
// every state comes from what people and engineers recorded, never from PO
// (CLAUDE.md, rule 6). Several titles: each step is done when every title
// of the round is; the first title still waiting names the action.

import { routes } from "@/lib/auth/redirects";
import { masterInHouse } from "@/lib/i18n/fr/master-inhouse";
import { masterInvoice } from "@/lib/i18n/fr/master-invoice";
import { masterJourney as frMasterJourney } from "@/lib/i18n/fr/master-journey";
import { shell } from "@/lib/i18n/fr/shell";
import { withTitre } from "@/lib/legal/title-groups";
import {
  actionHref,
  type JourneyActor,
  type JourneyPrereq,
  type JourneyStep,
  leadHref,
  OPEN_STATUSES,
} from "@/lib/ui/journey";
import {
  MASTER_STEP_KEYS,
  masterStepHref,
  type MasterStepKey,
} from "@/lib/ui/master-steps";
import { formatDay, formatShortDay } from "@/lib/utils/day";

import type { JourneyTransmission, MasterJourneyFacts } from "./journey-facts";
import { invoiceDueOn } from "@/lib/invoices/rules";
import { newerThan, replacedForVocals, vocalsAwaited } from "./source-rules";
import { titleAudioStatus } from "./title-audio";

const fr = {
  shell,
  masterJourney: frMasterJourney,
  masterInvoice,
  masterInHouse,
};

const t = fr.masterJourney;

// The masters themselves are the workflow's own results, not deliverables
// to receive.
const RESULTS = ["mix_final", "master_final"];

export type MasterJourneyInput = {
  projectId: string;
  facts: MasterJourneyFacts;
  viewerId: string | null;
  owner: { personId: string; name: string } | null;
  // Who pays the engineers' invoices (the direction), when one waits.
  direction?: { personId: string; name: string } | null;
  // The Cadrage's Brief validated (« Équipe et temporalité »).
  framingValidatedAt: string | null;
  now: Date;
};

export type MasterJourneyStep = Omit<JourneyStep, "key" | "prereq" | "next"> & {
  key: MasterStepKey;
  prereq: MasterStepKey[];
  next: MasterStepKey[];
};

type Stage = "mix" | "mastering";
type Who = { name: string; personId?: string | null; viaLink?: boolean };
// `lead`: the step's page shows this gesture at its head (StepPanel
// `lead`), so Travail opens it there (lot 4 of Ibé's feedback).
type Action = {
  who: Who;
  todo: string;
  kind?: "do" | "validate";
  lead?: boolean;
};

const firstName = (name: string) => name.split(" ")[0] ?? name;

/** The titles' start rows; none in a view kept before they were read (the
 * project's view cache serves an older shape once, lib/projects/version-cache.ts). */
export const startsOf = (facts: MasterJourneyFacts) => facts.starts ?? [];

/** A title's audio status in this project (lib/master-workflow/title-audio.ts). */
export function journeyTitleStatus(
  facts: MasterJourneyFacts,
  title: MasterJourneyFacts["titles"][number],
) {
  return titleAudioStatus({
    audio: title.audio,
    sources: title.sources,
    versions: facts.versions.filter((v) => v.masterId === title.id),
    start: startsOf(facts).find((s) => s.masterId === title.id) ?? null,
  });
}

type FactTitle = MasterJourneyFacts["titles"][number];

/** A title as the project names it (a collective's « Titre de Jay (à
 * nommer) », never a provisional name of the Catalogue), else its name. */
export const masterTitleName = (title: FactTitle) =>
  title.projectLabel ?? title.title;

/**
 * Whose final vocals a title waits for: its guests (a collective's
 * participations), else the artists featured on it, never the whole line
 * of artists (« PDS feat. Aya Nour » waits for Aya Nour, audit du
 * 29/11/2026).
 */
export function vocalsFrom(title: FactTitle): string {
  if (title.guests && title.guests.length > 0) return title.guests.join(", ");
  const [, featured] = title.artists.split(" feat. ");
  return featured || title.artists || "—";
}

/** A title's Source, opened on that title. */
export const titleSourceHref = (projectId: string, masterId: string) =>
  `${masterStepHref(projectId, "source")}?titre=${masterId}`;

/** A title's mix final validated (a mix declared included). */
const mixApproved = (facts: MasterJourneyFacts, masterId: string) =>
  facts.versions.some(
    (v) =>
      v.masterId === masterId && v.stage === "mix" && v.decision === "approved",
  );

/**
 * The titles whose final vocals the Mixage waits for (« Attendre les voix
 * définitives » chosen at their Source, their mix final not validated): the
 * package leaves for every title at once, so none of them can be sent
 * before (audit du 29/11/2026).
 */
export function vocalsWaitedFor(facts: MasterJourneyFacts): FactTitle[] {
  return facts.titles.filter(
    (x) =>
      !mixApproved(facts, x.id) &&
      vocalsAwaited(x.sources[0] ?? null) &&
      x.sources[0]?.plan === "wait",
  );
}

/** A round's package has left: the engineer's link, or the in-house
 * engineer assigned. */
export function roundStarted(facts: MasterJourneyFacts, stage: Stage) {
  return (
    liveTransmission(facts, stage) !== null ||
    Boolean(
      stage === "mix"
        ? facts.brief?.mixAssignedAt
        : facts.brief?.masteringAssignedAt,
    )
  );
}

/** The live link of a round: the newest one, unless replaced. */
export function liveTransmission(
  facts: MasterJourneyFacts,
  stage: Stage,
): JourneyTransmission | null {
  return facts.transmissions.find((x) => x.role === stage) ?? null;
}

/** The journey, each locked step linked to what it waits for. */
export const masterJourney = (input: MasterJourneyInput) =>
  linkPrereqs(masterJourneySteps(input));

/** The journey as the facts give it, before its locked steps are linked
 * (masterTitleJourney changes some of a title's steps first). */
export function masterJourneySteps(
  input: MasterJourneyInput,
): MasterJourneyStep[] {
  const { facts, viewerId, owner, now } = input;
  const versionsOf = (masterId: string, stage: Stage) =>
    facts.versions.filter((v) => v.masterId === masterId && v.stage === stage);
  const approved = (masterId: string, stage: Stage) =>
    versionsOf(masterId, stage).find((v) => v.decision === "approved") ?? null;

  // Titles of the round: a master final received from outside (no source,
  // no version, no step reopened) is left out, its Source, Brief, Mixage and
  // Mastering done elsewhere; it waits for « Contrôler le master final
  // reçu » at the Master final (subject 12).
  const statusOf = new Map(
    facts.titles.map((title) => [title.id, journeyTitleStatus(facts, title)]),
  );
  const inFlow = facts.titles.filter(
    (title) => statusOf.get(title.id)?.source !== "received",
  );
  const toCheck = facts.titles.filter(
    (title) => statusOf.get(title.id)?.master === "to_check",
  );
  const several = inFlow.length > 1;
  const titleOf = (id: string) => {
    const title = several ? inFlow.find((x) => x.id === id) : undefined;
    return title ? masterTitleName(title) : null;
  };

  const ownerWho: Who | null = owner
    ? { name: owner.name, personId: owner.personId }
    : null;
  const validatorWho: Who | null = facts.brief?.validatorId
    ? {
        name: facts.brief.validatorName ?? "—",
        personId: facts.brief.validatorId,
      }
    : ownerWho;
  const engineerOf = (stage: Stage) =>
    stage === "mix" || facts.brief?.masteringSame
      ? (facts.brief?.mixContact ?? null)
      : (facts.brief?.masteringContact ?? null);
  // The in-house engineer of a round (a member: no link, no invoice).
  const inHouseOf = (stage: Stage) => {
    const b = facts.brief;
    const same = stage === "mix" || b?.masteringSame;
    const person = same ? b?.mixPerson : b?.masteringPerson;
    return person
      ? {
          ...person,
          assignedAt:
            (stage === "mix" ? b?.mixAssignedAt : b?.masteringAssignedAt) ??
            null,
        }
      : null;
  };

  const actorOf = (
    actions: Action[],
    key: MasterStepKey,
  ): JourneyActor | null => {
    const mine = actions.find(
      (a) => a.who.personId && a.who.personId === viewerId,
    );
    const a = mine ?? actions[0];
    return a
      ? {
          name: a.who.name,
          viewer: Boolean(a.who.personId && a.who.personId === viewerId),
          viaLink: a.who.viaLink ?? false,
          todo: a.todo,
          kind: a.kind ?? "do",
          ...(a.lead && {
            href: leadHref(masterStepHref(input.projectId, key)),
          }),
        }
      : null;
  };
  const ownerDoes = (todo: string): Action[] =>
    ownerWho ? [{ who: ownerWho, todo }] : [];

  // --- Source --------------------------------------------------------------
  const confirmed = (id: string) =>
    (inFlow.find((x) => x.id === id)?.sources.length ?? 0) > 0 ||
    approved(id, "mix") !== null;
  const toConfirm = inFlow.filter((x) => !confirmed(x.id));
  const sourceConfirmed = inFlow.length > 0 && toConfirm.length === 0;
  // One ready title is enough for the Brief and the Mixage: the others follow.
  const someSourceConfirmed = toConfirm.length < inFlow.length;
  // Confirmed on a working version: the final vocals are awaited (the
  // artist records them), then a newer version asks to replace the source.
  const awaited = inFlow.filter(
    (x) => !approved(x.id, "mix") && vocalsAwaited(x.sources[0] ?? null),
  );
  const arrived = awaited.filter((x) => newerThan(x.audio, x.sources[0]));
  // Nothing at the Catalogue for any of them: the gesture is the import
  // (Akili, 02/11/2026: « on ne sait pas quoi faire en arrivant »).
  // (A received master reopened has audio, but nothing to start from.)
  const nothingToConfirm = toConfirm.every(
    (x) => statusOf.get(x.id)?.source === "missing",
  );
  const ownSourceActions: Action[] =
    toConfirm.length > 0
      ? ownerDoes(
          nothingToConfirm
            ? toConfirm.length === 1
              ? t.todo.importStart(
                  statusOf.get(toConfirm[0].id)?.start ?? "demo",
                )
              : t.todo.importSource(toConfirm.length)
            : t.todo.confirmSource(toConfirm.length),
        ).map((a) => ({ ...a, lead: true }))
      : arrived.length > 0
        ? ownerDoes(t.todo.replaceSource)
        : awaited.length > 0
          ? [
              {
                who: { name: vocalsFrom(awaited[0]) },
                todo: t.todo.recordVocals(
                  awaited[0].sources[0]?.vocalsPending ?? null,
                ),
              },
            ]
          : [];
  // Files asked of a member of the team (lot 9 bis): theirs to deposit, one
  // action per person, for the titles still waiting for their source.
  const asked = new Map<string, { name: string; count: number }>();
  for (const r of facts.fileRequests) {
    if (!toConfirm.some((x) => x.id === r.masterId)) continue;
    const seen = asked.get(r.personId);
    asked.set(r.personId, { name: r.name, count: (seen?.count ?? 0) + 1 });
  }
  const sourceActions: Action[] = [
    ...ownSourceActions,
    ...[...asked].map(([personId, { name, count }]) => ({
      who: { name, personId },
      todo: t.todo.depositFiles(count),
      lead: true,
    })),
  ];
  const waitingVocals = vocalsWaitedFor({ ...facts, titles: inFlow });
  const heldByVocals = (id: string) => waitingVocals.some((x) => x.id === id);
  // Closed only when no title can be sent at all.
  const waitForVocals =
    waitingVocals.length > 0 &&
    !inFlow.some((x) => confirmed(x.id) && !heldByVocals(x.id));
  const allDeclared =
    inFlow.length > 0 &&
    inFlow.every((x) => approved(x.id, "mix")?.declared ?? false);
  // One title in the flow: the summary names its file.
  const sourceNamesFile =
    facts.titles.length > 0 && inFlow.length > 0 && !several;
  const sourceSummary =
    facts.titles.length === 0
      ? t.summary.noTitle
      : inFlow.length === 0
        ? t.summary.external
        : several
          ? t.summary.sources(inFlow.length)
          : allDeclared
            ? t.summary.existingMix(
                approved(inFlow[0].id, "mix")?.fileName ?? "",
              )
            : t.summary.source(
                inFlow[0].sources[0]?.fileName ?? "",
                replacedForVocals(inFlow[0].sources),
              );

  // --- Brief ---------------------------------------------------------------
  const brief = facts.brief;
  const briefDone = brief?.recordedAt != null;
  const pendingQuestion = facts.questions.find((q) => !q.answeredAt);
  const answered = facts.questions.find((q) => q.answeredAt && !q.appliedAt);
  const planned = facts.exchanges.find(
    (e) => e.status === "planned" && Date.parse(e.occurredAt) > now.getTime(),
  );
  // A round every title is past asks for no engineer (round-lock.ts).
  const needsMix = inFlow.some(
    (x) => statusOf.get(x.id)?.master !== "final" && !approved(x.id, "mix"),
  );
  const needsMastering = inFlow.some(
    (x) =>
      statusOf.get(x.id)?.master !== "final" && !approved(x.id, "mastering"),
  );
  const briefMissing =
    !brief ||
    (needsMix && !brief.mixContact && !brief.mixPerson) ||
    (needsMastering &&
      !brief.masteringSame &&
      !brief.masteringContact &&
      !brief.masteringPerson) ||
    !brief.hasDirection;
  const briefActions: Action[] = pendingQuestion
    ? [
        {
          who: {
            name: pendingQuestion.askedToName ?? "—",
            personId: pendingQuestion.askedTo,
          },
          todo: t.todo.answerQuestion,
          lead: true,
        },
      ]
    : answered
      ? ownerDoes(t.todo.applyAnswer)
      : planned
        ? ownerDoes(t.todo.callHeld(formatShortDay(planned.occurredAt)))
        : // The Brief opens directly on its cards, already pre-filled (audit
          // Master du 04/12/2026: no « Commencer le Brief » choice first).
          briefMissing
          ? ownerDoes(t.todo.completeBrief)
          : ownerDoes(t.todo.recordBrief);

  // --- Mixage and Mastering --------------------------------------------------
  const roundActions = (stage: Stage): Action[] => {
    const label = t.versionLabel[stage];
    const inHouse = inHouseOf(stage);
    const engineer = engineerOf(stage) ?? inHouse;
    if (!engineer) return ownerDoes(t.todo.chooseEngineer(stage));
    const link = inHouse ? null : liveTransmission(facts, stage);
    if (inHouse && !inHouse.assignedAt)
      return ownerDoes(fr.masterInHouse.todo.assign(inHouse.name));
    if (!inHouse && !link) return ownerDoes(t.todo.transmit(stage));
    const actions: Action[] = [];
    const ext: Who = inHouse
      ? { name: inHouse.name, personId: inHouse.personId }
      : { name: engineer.name, viaLink: true };
    const expired =
      link !== null &&
      Date.parse(link.expiresAt) < now.getTime() &&
      !link.acknowledgedAt;
    if (link && ((link.revokedAt && link.revokeReason) || expired))
      actions.push(...ownerDoes(t.todo.renewLink));
    else if (link && !link.acknowledgedAt)
      actions.push({ who: ext, todo: t.todo.takeCharge });
    else {
      // Titles the engineer's package does not hold (added after the
      // sending): theirs to add, by the owner sending it again.
      const missing = inFlow.filter(
        (title) =>
          link?.packageTitles &&
          !link.packageTitles.includes(title.id) &&
          confirmed(title.id) &&
          !(stage === "mix" && heldByVocals(title.id)) &&
          !approved(title.id, stage) &&
          (stage === "mix" || approved(title.id, "mix")),
      );
      if (missing.length > 0)
        actions.push(
          ...ownerDoes(
            t.todo.addToPackage(
              firstName(engineer.name),
              missing.map((x) => `« ${masterTitleName(x)} »`).join(", "),
            ),
          ),
        );
      for (const title of inFlow) {
        if (approved(title.id, stage) || !confirmed(title.id)) continue;
        if (stage === "mix" && heldByVocals(title.id)) continue;
        if (stage === "mastering" && !approved(title.id, "mix")) continue;
        if (missing.includes(title)) continue;
        const [last] = versionsOf(title.id, stage);
        if (
          !last ||
          last.decision === "changes_requested" ||
          last.decision === "reopened"
        )
          actions.push({
            who: ext,
            todo: t.todo.deposit(
              label,
              (last?.number ?? 0) + 1,
              titleOf(title.id),
            ),
          });
        else if (!last.decision && validatorWho)
          actions.push({
            who: validatorWho,
            todo: t.todo.validate(label, last.number, titleOf(title.id)),
            kind: "validate",
            lead: true,
          });
      }
    }
    const open = facts.messages.filter(
      (m) => m.stage === stage && m.status === "open",
    ).length;
    // The question heads the step (RoundStepPage's lead).
    if (open > 0)
      actions.push(
        ...ownerDoes(t.todo.answerEngineer(firstName(engineer.name), open)).map(
          (a) => ({ ...a, lead: true }),
        ),
      );
    // A delay sent to the direction: it decides (proto `master:thread`).
    if (
      input.direction &&
      facts.messages.some((m) => m.stage === stage && m.status === "escalated")
    )
      actions.push({
        who: {
          name: input.direction.name,
          personId: input.direction.personId,
        },
        todo: t.todo.arbitrateDelay(firstName(engineer.name)),
        kind: "validate",
      });
    return actions;
  };
  const roundDone = (stage: Stage) =>
    inFlow.length > 0 && inFlow.every((x) => approved(x.id, stage) !== null);
  const roundSummary = (stage: Stage) => {
    if (stage === "mix" && allDeclared) return t.summary.mixNotNeeded;
    if (several)
      return stage === "mix"
        ? t.summary.mixFinals(inFlow.length)
        : t.summary.masterFinals(inFlow.length);
    const n = inFlow[0] ? (approved(inFlow[0].id, stage)?.number ?? 0) : 0;
    return stage === "mix" ? t.summary.mixFinal(n) : t.summary.masterFinal(n);
  };

  // --- Master final ----------------------------------------------------------
  const expected = (facts.brief?.deliverables ?? []).filter(
    (d) => !RESULTS.includes(d),
  );
  // Asked title by title, as each gets its master; the step is done only
  // when every title has both (roundDone below).
  const mastered = inFlow.filter((x) => approved(x.id, "mastering") !== null);
  const missingDeliverables = mastered.reduce(
    (sum, title) =>
      sum +
      expected.filter(
        (d) =>
          !facts.received.some(
            (r) => r.masterId === title.id && r.deliverable === d,
          ),
      ).length,
    0,
  );
  // The invoices: a new RIB to confirm, then the transfer to note, by the
  // direction. Never a blocker: the step stays done (proto).
  const ti = fr.masterInvoice;
  const directionWho: Who | null = input.direction
    ? { name: input.direction.name, personId: input.direction.personId }
    : null;
  const invoiceActions: Action[] = directionWho
    ? facts.invoices.flatMap((i) =>
        !i.receivedAt || i.paidOn
          ? []
          : [
              {
                who: directionWho,
                // The invoice at the head of the Master final (lot 5).
                lead: true,
                todo: i.bankPending
                  ? ti.todo.confirmRib(i.contactName)
                  : ti.todo.pay(
                      i.contactName,
                      formatDay(invoiceDueOn(i.receivedAt)),
                    ),
              },
            ],
      )
    : [];
  const finalActions: Action[] = [
    // A master final received from outside: the owner checks it (player,
    // format, weight, duration), at the head of the step.
    ...(toCheck.length > 0
      ? ownerDoes(t.todo.checkReceived(toCheck.length)).map((a) => ({
          ...a,
          lead: true,
        }))
      : []),
    // The mastering engineer deposits them on their link (proto); without
    // one, the owner notes them received.
    ...(missingDeliverables > 0
      ? engineerOf("mastering")
        ? [
            {
              who: { name: engineerOf("mastering")!.name, viaLink: true },
              todo: t.todo.depositDeliverables(missingDeliverables),
            },
          ]
        : ownerDoes(t.todo.noteDeliverables(missingDeliverables))
      : []),
    ...invoiceActions,
  ];
  const invoiceSummary =
    facts.invoices.length === 0
      ? null
      : facts.invoices.some((i) => i.receivedAt && !i.paidOn)
        ? ti.summary.toPay
        : facts.invoices.some((i) => !i.receivedAt)
          ? ti.summary.expected
          : ti.summary.paid;

  // --- The steps ---------------------------------------------------------------
  const nothingToDo = facts.titles.length > 0 && inFlow.length === 0;
  const doneOf: Record<MasterStepKey, boolean> = {
    source: nothingToDo || (sourceConfirmed && sourceActions.length === 0),
    brief: nothingToDo || briefDone,
    mix: nothingToDo || roundDone("mix"),
    mastering: nothingToDo || roundDone("mastering"),
    final:
      toCheck.length === 0 &&
      (nothingToDo || (roundDone("mastering") && missingDeliverables === 0)),
  };
  const actionsOf: Record<MasterStepKey, Action[]> = {
    source: sourceActions,
    brief: briefActions,
    mix: roundActions("mix"),
    mastering: roundActions("mastering"),
    final: finalActions,
  };
  const summaryOf: Record<MasterStepKey, string> = {
    source: sourceSummary,
    brief: nothingToDo
      ? t.summary.external
      : brief?.dirty
        ? t.summary.briefDirty
        : t.summary.brief,
    mix: nothingToDo ? t.summary.external : roundSummary("mix"),
    mastering: nothingToDo ? t.summary.external : roundSummary("mastering"),
    final: [
      toCheck.length > 0
        ? t.summary.toCheck(toCheck.length)
        : nothingToDo
          ? t.summary.received
          : t.summary.final,
      invoiceSummary,
    ]
      .filter(Boolean)
      .join(" · "),
  };
  const day = (value: string | null) => (value ? formatShortDay(value) : null);
  // The titles the Brief waits for, named, each with its shortcut (audit du
  // 29/11/2026: « Source confirmée » read as the Source of the title shown).
  const sourcePrereq: JourneyPrereq =
    several && toConfirm.length > 0 && !someSourceConfirmed
      ? {
          key: "source-confirmed",
          label: t.prereq.othersSource(
            toConfirm.map((x) => `« ${masterTitleName(x)} »`).join(", "),
            toConfirm.length > 1,
          ),
          done: false,
          links: toConfirm.map((x) => ({
            label: t.prereq.sourceLink(
              masterTitleName(x),
              statusOf.get(x.id)?.source === "missing",
            ),
            href: titleSourceHref(input.projectId, x.id),
          })),
        }
      : {
          key: "source-confirmed",
          label: t.prereq.sourceConfirmed,
          done: someSourceConfirmed || nothingToDo,
          ...(!someSourceConfirmed &&
            toConfirm.length > 0 && {
              links: [
                {
                  label: t.prereq.sourceLink(
                    masterTitleName(toConfirm[0]),
                    statusOf.get(toConfirm[0].id)?.source === "missing",
                  ),
                  href: masterStepHref(input.projectId, "source"),
                },
              ],
            }),
        };
  const externalOf: Record<MasterStepKey, JourneyPrereq[]> = {
    source: [
      {
        key: "plan",
        label: t.prereq.plan,
        done: true,
        source: t.prereq.planSource(day(facts.planLaunchedAt)),
      },
    ],
    brief: [
      sourcePrereq,
      {
        key: "team",
        label: t.prereq.team,
        module: fr.shell.project.sidebar.framing,
        done: input.framingValidatedAt !== null,
        source: t.prereq.teamSource(day(input.framingValidatedAt)),
        // Where it is validated (audit du 29/11/2026: a lock without a way).
        links: [
          {
            label: t.prereq.teamLink,
            href: routes.projectFramingBrief(input.projectId),
          },
        ],
      },
    ],
    mix: waitForVocals
      ? [
          {
            key: "vocals",
            label: t.prereq.vocals,
            done: false,
            links: waitingVocals.map((x) => ({
              label: t.prereq.vocalsLink(masterTitleName(x)),
              href: titleSourceHref(input.projectId, x.id),
            })),
          },
        ]
      : [],
    mastering: [],
    final: [],
  };
  const PREREQ: Record<MasterStepKey, MasterStepKey[]> = {
    source: [],
    brief: [],
    mix: ["brief"],
    // The mastering's engineer is chosen in the Brief and its package
    // leaves from it: a Mixage done without the Brief (every mix existed
    // already) never opens the Mastering before it (audit du 29/11/2026).
    mastering: doneOf.mix && !doneOf.brief ? ["brief", "mix"] : ["mix"],
    final: ["mastering"],
  };
  const NEXT: Record<MasterStepKey, MasterStepKey[]> = {
    source: ["brief"],
    brief: ["mix"],
    mix: ["mastering"],
    mastering: ["final"],
    final: [],
  };
  const masterFinalDue = facts.brief?.masterFinalDue ?? null;
  const ownerRole = owner ? { name: owner.name, role: t.owner } : null;
  const validatorRole =
    validatorWho && facts.brief?.validatorId
      ? { name: validatorWho.name, role: t.validatorRole.brief }
      : validatorWho
        ? { name: validatorWho.name, role: t.validatorRole.owner }
        : null;

  // Someone outside PDS acts now (an engineer by link, the artist).
  const isOutside = (actions: Action[], actor: JourneyActor) => {
    const who = actions.find(
      (a) => a.who.name === actor.name && a.todo === actor.todo,
    )?.who;
    return Boolean(who && (who.viaLink || !who.personId));
  };
  const status = new Map<MasterStepKey, JourneyStep["status"]>();
  // One title ready opens the round after it: the others follow.
  const someMixed = inFlow.some((x) => approved(x.id, "mix") !== null);
  const opened: Partial<Record<MasterStepKey, boolean>> = {
    mastering: someMixed && doneOf.brief,
    final: mastered.length > 0,
  };
  return MASTER_STEP_KEYS.map((key): MasterJourneyStep => {
    const ready =
      (opened[key] || PREREQ[key].every((p) => status.get(p) === "done")) &&
      // « Source confirmée », not the Source step done: anticipating with a
      // working version opens the Brief.
      (key !== "brief" || someSourceConfirmed || nothingToDo) &&
      // Waiting for the final vocals keeps the Mixage closed.
      (key !== "mix" || !waitForVocals);
    const actor = actorOf(actionsOf[key], key);
    const st: JourneyStep["status"] = doneOf[key]
      ? "done"
      : !ready
        ? "blocked"
        : actor && !actor.viewer && isOutside(actionsOf[key], actor)
          ? "waiting"
          : "current";
    status.set(key, st);
    const open = st === "current" || st === "waiting";
    return {
      key,
      href: masterStepHref(input.projectId, key),
      title: t.steps[key].title,
      why: t.steps[key].why,
      status: st,
      owner: ownerRole,
      validator: key === "mix" || key === "mastering" ? validatorRole : null,
      prereq: PREREQ[key],
      external: externalOf[key],
      next: NEXT[key],
      nextExternal:
        key === "final"
          ? [
              {
                key: "distribution",
                label: `${t.next.distribution} · ${t.next.distributionWhy(
                  masterFinalDue ? formatDay(masterFinalDue) : null,
                )}`,
              },
              { key: "legal", label: `${t.next.legal} · ${t.next.legalWhy}` },
            ]
          : undefined,
      // A done Master final still names who pays an invoice (proto); a
      // master final received is checked before the others' mastering
      // (Travail lists it, audit du 29/11/2026).
      actor:
        open ||
        (key === "final" &&
          (invoiceActions.length > 0 || toCheck.length > 0)) ||
        ((key === "mix" || key === "mastering") &&
          input.direction &&
          facts.messages.some(
            (m) => m.stage === key && m.status === "escalated",
          ))
          ? actor
          : null,
      summary: summaryOf[key],
      clipSummary: key === "source" && sourceNamesFile,
    };
  });
}

/**
 * A locked step names what it waits for and leads to it in one click
 * (audit du 29/11/2026): a prerequisite step still open becomes a shortcut
 * to its gesture (the viewer's) or to the step; one itself locked passes on
 * what it waits for (a Mastering locked by a Brief that waits for two
 * sources names them, with their links). Run again after a title's journey
 * changed a step (masterTitleJourney); `titre`: the title its pages show,
 * kept in the shortcuts.
 */
export function linkPrereqs(
  steps: MasterJourneyStep[],
  titre: string | null = null,
): MasterJourneyStep[] {
  const byKey = new Map(steps.map((s) => [s.key, s]));
  const keep = (href: string) => (titre ? withTitre(href, titre) : href);
  return steps.map((step) => {
    if (step.status !== "blocked") return step;
    const own: MasterStepKey[] = [];
    const added: JourneyPrereq[] = [];
    const known = (key: string) =>
      added.some((p) => p.key === key) ||
      (step.external ?? []).some((p) => p.key === key);
    for (const key of step.prereq) {
      const prereq = byKey.get(key);
      if (!prereq || prereq.status === "done") {
        own.push(key);
      } else if (OPEN_STATUSES.includes(prereq.status)) {
        added.push({
          key,
          label: prereq.title,
          done: false,
          links: [
            {
              label: prereq.actor?.viewer
                ? prereq.actor.todo
                : t.prereq.stepLink[key],
              href: keep(actionHref(prereq)),
            },
          ],
        });
      } else {
        own.push(key);
        for (const p of prereq.external ?? [])
          if (!p.done && p.links?.length && !known(p.key)) added.push(p);
      }
    }
    return added.length === 0
      ? step
      : {
          ...step,
          prereq: own,
          external: [...added, ...(step.external ?? [])],
        };
  });
}
