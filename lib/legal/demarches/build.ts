// Each démarche of the Juridique's plan as a step of its journey (proto
// « Projet complet », juridique-v2.html: « Sami Kader · fiche et contrat »,
// « Emprunt « Night Lights » », « Répartition de l'édition « Néons » »,
// « Déclaration SACEM « Néons » »). Built from the launched plan's board
// (lib/legal/plan/board.ts: each step read from its source object), or from
// the proposal while the plan is not launched (locked, « Après : Plan
// d'action »). Who acts is computed here: the démarche's responsible does
// the gestures, the direction only its decisions (`kind: "validate"`),
// someone outside through their link. Pure, never stored, never PO's.

import { legal } from "@/lib/i18n/fr/legal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourney } from "@/lib/i18n/fr/legal-journey";
import type { FormRow } from "@/lib/legal/forms/queries";
import type { BoardRow, PlanBoard } from "@/lib/legal/plan/board";
import type { PlanItem } from "@/lib/legal/plan/proposal";
import type { TrackedItem } from "@/lib/legal/tracking/state";
import {
  type JourneyActor,
  type JourneyPrereq,
  type JourneyStatus,
  type JourneyStep,
  leadHref,
} from "@/lib/ui/journey";
import {
  legalDemarcheHref,
  legalDemarcheKey,
  legalStepHref,
  LEGAL_READY_KEY,
  type LegalDemarcheKind,
} from "@/lib/ui/legal-steps";

import { isToDecide } from "@/lib/legal/contracts/decision-view";
import { masterOfFichesKey } from "@/lib/legal/plan/proposal-titles";
import { isAwaitingAgreement } from "@/lib/legal/title-contracts-rules";

import { bare, expectedOf } from "./todo";

const fr = { legal, legalContracts, legalDemarches, legalJourney };

const t = fr.legalDemarches;

export type Demarche = {
  kind: LegalDemarcheKind;
  ref: string;
  // Who or what it is about (« Sami Kader », « Néons »).
  subject: string;
  // A person: their agreement (« Accord de Sami Kader », key
  // `person:<ref>` kept from before the split); alone, their fiche.
  step: JourneyStep;
  // A person with a fiche and an agreement: the fiche, its own step before
  // the agreement (PDS MIC 3, 09: « Fiche de X » then « Accord de X »), key
  // `fiche:<ref>`, opened at `?partie=fiche`.
  ficheStep?: JourneyStep;
  // The steps of the board behind it, in order (a person: fiche, then
  // contract); empty while the plan is only proposed.
  parts: BoardRow[];
  // The one the démarche shows (its most urgent).
  current: BoardRow | null;
  // The plan's items behind it: delegation (responsible, due date).
  items: TrackedItem[];
  // The item whose responsible and due date the démarche shows.
  own: TrackedItem | null;
  proposed: boolean;
  // A person whose agreement is still to decide (isToDecide), with or
  // without a contract in the plan yet: every reading says « À décider »,
  // never their fiche's state (audit du 04/12/2026, B1).
  agreementToDecide?: boolean;
};

export type DemarcheContext = {
  projectId: string;
  viewer: {
    personId: string | null;
    name: string | null;
    canValidate: boolean;
  };
  // The project's owner: answers for an item nobody was given.
  owner: { personId: string | null; name: string | null };
  // The direction's name when one member validates (« Claire Morel »).
  validatorName: string | null;
  // The people whose contract the dossier asks for, not in the plan yet (a
  // guest added after the launch): their démarche is not done until it is
  // (audit du 28/11/2026).
  pendingContracts?: Set<string>;
  // The people still to decide (isToDecide): their agreement is decided
  // now, even before their contract is in the plan (PDS MIC 3, 09).
  toDecide?: Set<string>;
  // A model asked of the direction for a person, or refused, by their key:
  // said on their agreement even before it is in the plan (Verre clair,
  // 07/12/2026).
  templateAsks?: Map<string, { requested?: string; refused?: string }>;
  // A collective's live titles by master id (project title id, label): a
  // fiche waited for names its person's title and opens on it.
  titleOfMaster?: Map<string, { id: string; label: string }>;
  // Each title's creators (their fiche keys), by master: a title's split
  // and SACEM wait for these fiches only (B2, 04/12/2026).
  titleCreators?: Map<string, Set<string>>;
};

// Most urgent first (lib/legal/plan/board.ts).
const URGENCY: BoardRow["group"][] = [
  "decision",
  "now",
  "waiting",
  "silent",
  "done",
];
const KIND_ORDER: LegalDemarcheKind[] = [
  "person",
  "clearance",
  "split",
  "sacem",
];

const refOf = (id: string) => id.slice(id.indexOf(":") + 1);
const prefixOf = (id: string) => id.slice(0, id.indexOf(":"));

function kindOfPart(id: string): LegalDemarcheKind | null {
  const prefix = prefixOf(id);
  if (["person", "fiche", "contract"].includes(prefix)) return "person";
  if (prefix === "clearance") return "clearance";
  if (prefix === "splits") return "split";
  // The declaration, or the decision to make first (`sacem:<title>`, PDS
  // MIC 3, 05).
  if (prefix === "formality" || prefix === "sacem") return "sacem";
  return null;
}

/** The key of a person's fiche step (`fiche:<ref>`). */
export const ficheStepKey = (ref: string) => `fiche:${ref}`;

/** A démarche's steps in the journey's order: a person's fiche, then
 * their agreement. */
export const demarcheSteps = (d: Demarche): JourneyStep[] =>
  d.ficheStep ? [d.ficheStep, d.step] : [d.step];

/** The title of a SACEM démarche: the decision while nobody said whether
 * the title is declared (and no bulletin is begun), else the declaration. */
const sacemTitle = (partId: string, subject: string) =>
  partId.startsWith("sacem:")
    ? t.titles.sacemDecide(subject)
    : t.titles.sacem(subject);

/** The board's lines as démarches: a person's line keeps its two steps, a
 * title's line becomes its split and its SACEM declaration. */
function groupLines(board: PlanBoard) {
  const out: Array<{
    kind: LegalDemarcheKind;
    ref: string;
    parts: BoardRow[];
  }> = [];
  for (const section of board.sections)
    for (const line of section.rows) {
      if (line.id === "mapping") continue;
      const parts = line.steps ?? [line];
      const kind = kindOfPart(line.id);
      if (kind === "person" || kind === "clearance") {
        out.push({ kind, ref: refOf(line.id), parts });
        continue;
      }
      // A title: one démarche per step (split, SACEM).
      for (const part of parts) {
        const k = kindOfPart(part.id);
        if (k) out.push({ kind: k, ref: refOf(part.id), parts: [part] });
      }
    }
  return out.sort(
    (a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
  );
}

/** Who or what the démarche is about, read from its steps' sources. */
function subjectOf(parts: BoardRow[]): string | null {
  for (const part of parts) {
    const p = part.panel;
    if (p.kind === "fiche" || p.kind === "contract") return p.row.name;
    if (p.kind === "clearance") return p.clearance.work;
    if (p.kind === "split") return p.split.title;
    if (p.kind === "sacem") return p.title.title;
  }
  return null;
}

function doneSummary(kind: LegalDemarcheKind, parts: BoardRow[]) {
  if (kind !== "person") return t.summary[kind];
  const contract = parts.find((p) => p.panel.kind === "contract");
  // No contract in the démarche (not in the plan yet): only the fiche is
  // done, never « Contrat signé » (Sacha, 06/11/2026, Inès Robin).
  if (contract?.panel.kind !== "contract") return t.summary.ficheOnly;
  return contract.panel.row.state === "not_needed"
    ? t.summary.noDeal
    : t.summary.person;
}

/** The fiches a title's démarches wait for (the plan's « onboarding »):
 * each credited person's, or beyond three one line that counts the fiches
 * missing. Each fiche missing has its shortcut, on its person's title in a
 * collective (audit du 29/11/2026: « 5 fiches » named nobody, led nowhere). */
function ficheprereqs(forms: FormRow[], ctx: DemarcheContext): JourneyPrereq[] {
  // Who is only on abandoned titles is waited for by no title.
  const credited = forms.filter(
    (f) => f.creditRoles.length > 0 && !f.onlyAbandoned,
  );
  // Their one live title, when they are on one only (else the page picks).
  const titleOf = (f: FormRow) => {
    const titles = [
      ...new Map(
        f.masterIds.flatMap((m) => {
          const title = ctx.titleOfMaster?.get(m);
          return title ? [[title.id, title] as const] : [];
        }),
      ).values(),
    ];
    return titles.length === 1 ? titles[0] : null;
  };
  const link = (f: FormRow) => {
    const title = titleOf(f);
    const href = `${legalDemarcheHref(ctx.projectId, "person", f.key)}?partie=fiche`;
    return {
      label: title
        ? t.prereq.ficheOn(f.name, title.label)
        : t.prereq.fiche(f.name),
      href: title ? `${href}&titre=${title.id}` : href,
    };
  };
  if (credited.length > 3) {
    const missing = credited.filter((f) => f.state !== "complete");
    return [
      {
        key: "fiches",
        label: t.prereq.fiches(missing.length || credited.length),
        done: missing.length === 0,
        ...(missing.length > 0 && { links: missing.map(link) }),
      },
    ];
  }
  return credited.map((f) => ({
    key: `fiche:${f.key}`,
    label: t.prereq.fiche(f.name),
    done: f.state === "complete",
    ...(f.state !== "complete" && { links: [link(f)] }),
  }));
}

/** A person's model asked of the direction (its « À vous », or whom the
 * others wait for), or refused (the owner sends a new version). */
function askedTemplateState(
  ref: string,
  ctx: DemarcheContext,
): {
  status: JourneyStatus;
  actor: JourneyActor | null;
  alert?: JourneyStep["alert"];
} | null {
  const ask = ctx.templateAsks?.get(ref);
  if (ask?.requested)
    return {
      status: ctx.viewer.canValidate ? "current" : "waiting",
      actor: {
        name: ctx.viewer.canValidate
          ? (ctx.viewer.name ?? t.direction)
          : (ctx.validatorName ?? t.direction),
        viewer: ctx.viewer.canValidate,
        viaLink: false,
        todo: t.todo.validateTemplate(ask.requested),
        kind: "validate",
      },
    };
  if (ask?.refused && ctx.owner.name)
    return {
      status: "current",
      actor: {
        name: ctx.owner.name,
        viewer: ctx.owner.personId === ctx.viewer.personId,
        viaLink: false,
        todo: t.todo.resendTemplate,
      },
    };
  return null;
}

function stateOf(
  current: BoardRow,
  parts: BoardRow[],
  own: TrackedItem | null,
  ctx: DemarcheContext,
): {
  status: JourneyStatus;
  actor: JourneyActor | null;
  alert?: JourneyStep["alert"];
} {
  if (own?.current === "obsolete") return { status: "obsolete", actor: null };
  if (parts.every((p) => p.group === "done"))
    return { status: "done", actor: null };
  // A contract's model asked of the direction, or refused, waits for no
  // fiche: its gesture is said at once (Verre clair, 07/12/2026 — the card
  // said « En attente de Lina » to the director who had to validate it).
  const template =
    current.panel.kind === "contract" &&
    Boolean(
      current.panel.row.requestedTemplate || current.panel.row.refusedTemplate,
    );
  if (current.group === "silent" && !template)
    return { status: "blocked", actor: null };
  const expected = expectedOf(current);
  const overdue = own?.overdue ? ("overdue" as const) : undefined;
  if (!expected) return { status: "current", actor: null, alert: overdue };
  // A decision is never red (Sacha, 06/11/2026): the direction's own is its
  // « À vous » (blue), anyone else waits for it (« En attente de … »,
  // yellow, as for a fiche); red stays for a due date passed.
  if (expected.who === "direction")
    return {
      status: ctx.viewer.canValidate ? "current" : "waiting",
      alert: overdue,
      actor: {
        name: ctx.viewer.canValidate
          ? (ctx.viewer.name ?? t.direction)
          : (ctx.validatorName ?? t.direction),
        viewer: ctx.viewer.canValidate,
        viaLink: false,
        todo: expected.todo,
        kind: "validate",
      },
    };
  if (expected.who === "outside")
    return {
      status: "waiting",
      alert: overdue,
      actor: {
        name: expected.name,
        viewer: false,
        viaLink: expected.viaLink,
        todo: expected.todo,
      },
    };
  const responsibleId = own?.responsibleId ?? ctx.owner.personId;
  return {
    status: "current",
    alert: overdue,
    actor: {
      name: own?.responsibleName ?? ctx.owner.name ?? "—",
      viewer: Boolean(responsibleId) && responsibleId === ctx.viewer.personId,
      viaLink: false,
      todo: expected.todo,
    },
  };
}

function ownerOf(own: TrackedItem | null, ctx: DemarcheContext) {
  return {
    name: own?.responsibleName ?? ctx.owner.name ?? "—",
    role: fr.legalJourney.owner,
  };
}

function validatorOf(kind: LegalDemarcheKind, ctx: DemarcheContext) {
  return kind === "person" || kind === "clearance"
    ? { name: ctx.validatorName ?? t.validator, role: t.validatorRole }
    : null;
}

const mostUrgent = (parts: BoardRow[]) =>
  parts.reduce(
    (best, part) =>
      URGENCY.indexOf(part.group) < URGENCY.indexOf(best.group) ? part : best,
    parts[0],
  );

/** The démarches of a launched plan, in the journey's order. A person
 * with a fiche and an agreement has two steps: « Fiche de X », then
 * « Accord de X » (PDS MIC 3, 09), the agreement decided without waiting
 * for the fiche. */
export function launchedDemarches(input: {
  board: PlanBoard;
  forms: FormRow[];
  ctx: DemarcheContext;
}): Demarche[] {
  const { ctx } = input;
  // The fiches a title's démarche waits for: its own creators' only (B2).
  const fichesOf = (masterId: string | null) => {
    const keys = masterId ? ctx.titleCreators?.get(masterId) : undefined;
    return ficheprereqs(
      keys ? input.forms.filter((f) => keys.has(f.key)) : input.forms,
      ctx,
    );
  };
  const built = groupLines(input.board).map(({ kind, ref, parts }) => {
    const items = [
      ...new Map(
        parts.flatMap((p) => (p.item ? [[p.item.id, p.item] as const] : [])),
      ).values(),
    ];
    const fichePart =
      kind === "person"
        ? (parts.find((p) => p.panel.kind === "fiche") ?? null)
        : null;
    const pending =
      kind === "person" && Boolean(ctx.pendingContracts?.has(ref));
    // A model asked of the direction (or refused) for their agreement: it
    // is a step of its own, beside the fiche (Verre clair, 07/12/2026).
    const asked = kind === "person" && ctx.templateAsks?.has(ref) === true;
    // Two steps when the person has a fiche and an agreement (or one to
    // add to the plan, or whose model is asked).
    const split = Boolean(fichePart) && (parts.length > 1 || pending || asked);
    // A person: their contract's item (delegated per person); the fiches'
    // item only when the fiche is the démarche's one step. An agreement not
    // in the plan yet has none: never the fiche's due date nor delay
    // (audit du 29/11/2026, « Accord d'Inès Robin » showed the fiche's).
    const contractItem =
      kind === "person"
        ? (items.find((i) => i.kind === "contract") ?? null)
        : null;
    const own =
      kind === "person"
        ? (contractItem ?? (split ? null : (items[0] ?? null)))
        : (items[0] ?? null);
    const mainParts = split ? parts.filter((p) => p !== fichePart) : parts;
    const subject = bare(subjectOf(parts) ?? own?.subject ?? own?.label ?? "");
    const href = legalDemarcheHref(ctx.projectId, kind, ref);
    const deps = own?.dependsOn ?? [];
    const prereq = [
      "plan",
      ...(split ? [ficheStepKey(ref)] : []),
      ...deps.flatMap((dep) => {
        const k = kindOfPart(dep);
        return k ? [legalDemarcheKey(k, refOf(dep))] : [];
      }),
    ];

    // Only on a collective's abandoned titles (lot 9): their fiche and
    // agreement are struck out, even with no contract in the plan (a guest
    // of the abandoned title), never an action to do (test des cas limites
    // du 29/11/2026).
    const gone =
      kind === "person" &&
      parts.some(
        (p) =>
          (p.panel.kind === "fiche" || p.panel.kind === "contract") &&
          p.panel.row.onlyAbandoned,
      );
    const struck = {
      status: "obsolete" as const,
      actor: null,
      alert: undefined,
    };
    const goneSummary = t.obsolete(fr.legal.tracking.reasons.titleAbandoned);

    // The fiche's own item (the plan's « onboarding »): its due date, its
    // responsible and its state, never the agreement's (audit du
    // 29/11/2026: the fiche inherited the contract's delay or « obsolète »).
    const fiche =
      split && fichePart
        ? personFicheStep({
            ref,
            subject,
            href,
            part: fichePart,
            own: fichePart.item ?? null,
            ctx,
          })
        : undefined;
    const ficheStep =
      fiche && gone ? { ...fiche, ...struck, summary: goneSummary } : fiche;

    // The step the démarche shows (a person's agreement, or their fiche
    // alone, a title's split or SACEM, a borrowing).
    const current = mainParts.length > 0 ? mostUrgent(mainParts) : null;
    const state = gone
      ? struck
      : current
        ? mainState({ kind, ref, current, parts: mainParts, own, ctx })
        : // An agreement not in the plan yet: its model asked of the
          // direction (or refused) first, then decided when it is still to
          // decide, else added to the plan; a due date passed said in red,
          // as on any other.
          (askedTemplateState(ref, ctx) ?? {
            status: "current" as const,
            alert: own?.overdue ? ("overdue" as const) : undefined,
            actor: ctx.owner.name
              ? {
                  name: ctx.owner.name,
                  viewer: ctx.owner.personId === ctx.viewer.personId,
                  viaLink: false,
                  ...(ctx.toDecide?.has(ref)
                    ? {
                        todo: t.todo.mapping(subject),
                        href: decideLeadHref(href, ref),
                      }
                    : {
                        todo: t.todo.addContract,
                        href: leadHref(href),
                      }),
                }
              : null,
          });
    const ficheAlone = kind === "person" && !split && Boolean(fichePart);
    const title =
      kind === "person"
        ? ficheAlone
          ? t.titles.fiche(subject)
          : t.titles.person(subject)
        : kind === "sacem"
          ? sacemTitle(
              current?.panel.kind === "sacem" && current.panel.title.formality
                ? "formality:"
                : (current?.id ?? ""),
              subject,
            )
          : t.titles[kind](subject);
    const awaiting =
      !state.actor &&
      mainParts.some(
        (p) => p.panel.kind === "contract" && isAwaitingAgreement(p.panel.row),
      );
    const step: JourneyStep = {
      key: legalDemarcheKey(kind, ref),
      href,
      title,
      subject,
      why: ficheAlone ? t.why.fiche : t.why[kind],
      status: state.status,
      owner: ownerOf(own, ctx),
      validator: ficheAlone ? null : validatorOf(kind, ctx),
      prereq,
      external:
        kind !== "person" &&
        deps.some((dep) => dep === "onboarding" || masterOfFichesKey(dep))
          ? fichesOf(own?.masterId ?? null)
          : undefined,
      next: [],
      actor: state.actor,
      summary:
        state.status === "done"
          ? ficheAlone
            ? t.summary.ficheOnly
            : doneSummary(kind, mainParts)
          : gone
            ? goneSummary
            : state.status === "obsolete"
              ? t.obsolete(own?.reason ?? "")
              : // A guest's contract waits for their accord (§ 3.5): said in
                // the journey, where nobody acts.
                awaiting
                ? fr.legalContracts.agreements.awaiting
                : null,
      group: t.groups.tracking,
      alert: state.alert,
      due: own?.dueOn ?? null,
    };
    const contractPart = mainParts.find((p) => p.panel.kind === "contract");
    const agreementToDecide =
      kind === "person" &&
      !gone &&
      (contractPart?.panel.kind === "contract"
        ? isToDecide(contractPart.panel.row)
        : Boolean(ctx.toDecide?.has(ref)));
    return {
      kind,
      ref,
      subject,
      step,
      ficheStep,
      parts,
      current: current ?? fichePart,
      items,
      own,
      proposed: false,
      agreementToDecide,
    };
  });
  return withNext(built);
}

/** A person's fiche as its own step, before their agreement. */
function personFicheStep(input: {
  ref: string;
  subject: string;
  href: string;
  part: BoardRow;
  own: TrackedItem | null;
  ctx: DemarcheContext;
}): JourneyStep {
  const { part, own, ctx } = input;
  const state = stateOf(part, [part], own, ctx);
  return {
    key: ficheStepKey(input.ref),
    href: `${input.href}?partie=fiche`,
    title: t.titles.fiche(input.subject),
    subject: input.subject,
    why: t.why.fiche,
    status: state.status,
    owner: ownerOf(own, ctx),
    validator: null,
    prereq: ["plan"],
    next: [],
    actor: state.actor,
    summary: state.status === "done" ? t.summary.ficheOnly : null,
    group: t.groups.tracking,
    alert: state.alert,
    due: own?.dueOn ?? null,
  };
}

/** Where the démarche's shown step stands: a person's agreement still to
 * decide is decided now, whatever their fiche (PDS MIC 3, 09); a guest's
 * contract waiting for their accord waits; an agreement to add to the
 * plan waits for that gesture. */
function mainState(input: {
  kind: LegalDemarcheKind;
  ref: string;
  current: BoardRow;
  parts: BoardRow[];
  own: TrackedItem | null;
  ctx: DemarcheContext;
}): ReturnType<typeof stateOf> {
  const { kind, ref, current, parts, own, ctx } = input;
  const contract = parts.find((p) => p.panel.kind === "contract");
  if (
    contract?.panel.kind === "contract" &&
    isToDecide(contract.panel.row) &&
    own?.current !== "obsolete"
  ) {
    const responsibleId = own?.responsibleId ?? ctx.owner.personId;
    return {
      status: "current",
      alert: own?.overdue ? "overdue" : undefined,
      actor: {
        name: own?.responsibleName ?? ctx.owner.name ?? "—",
        viewer: Boolean(responsibleId) && responsibleId === ctx.viewer.personId,
        viaLink: false,
        todo: t.todo.mapping(contract.panel.row.name),
        href: decideLeadHref(
          legalDemarcheHref(ctx.projectId, kind, ref),
          contract.panel.row.key,
        ),
      },
    };
  }
  const stated = stateOf(current, parts, own, ctx);
  // A guest's contract waiting for their accord (§ 3.5): nobody of PDS
  // acts in the démarche, it waits (audit du 28/11/2026).
  const computed =
    stated.status === "current" &&
    !stated.actor &&
    parts.some(
      (p) => p.panel.kind === "contract" && isAwaitingAgreement(p.panel.row),
    )
      ? { ...stated, status: "waiting" as const }
      : stated;
  // A person whose contract is still to add to the plan: the démarche
  // waits for that gesture, on the Plan d'action, not « fiche seule ».
  return kind === "person" &&
    computed.status === "done" &&
    ctx.pendingContracts?.has(ref)
    ? {
        status: "current" as const,
        actor: ctx.owner.name
          ? {
              name: ctx.owner.name,
              viewer: ctx.owner.personId === ctx.viewer.personId,
              viaLink: false,
              todo: t.todo.addContract,
              href: leadHref(legalDemarcheHref(ctx.projectId, kind, ref)),
            }
          : null,
      }
    : computed;
}

/** A person's decision opened at the head of their démarche (DecideLead,
 * `?ouvrir=`): Travail and the home land on the gesture, not on the Plan
 * d'action (audit du 29/11/2026). */
export const decideLeadHref = (demarcheHref: string, personKey: string) =>
  leadHref(`${demarcheHref}?ouvrir=${encodeURIComponent(personKey)}`);

/** A person's decision, opened in the Plan d'action (`?ouvrir=`). */
export const decideHref = (projectId: string, personKey: string) =>
  `${legalStepHref(projectId, "plan")}?ouvrir=${encodeURIComponent(personKey)}`;

/** The démarche a plan item becomes, named as the journey will name it
 * (« Sami Kader · fiche et contrat »); none for the shared fiches. */
export function demarcheOfItem(
  item: Pick<PlanItem, "key" | "subject" | "label">,
): { kind: LegalDemarcheKind; title: string } | null {
  const kind = kindOfPart(item.key);
  if (!kind) return null;
  const subject = bare(item.subject ?? item.label);
  return {
    kind,
    title:
      kind === "sacem"
        ? sacemTitle(item.key, subject)
        : t.titles[kind](subject),
  };
}

/** The démarches the code proposes while the plan is not launched: locked,
 * each waiting for the Plan d'action. */
export function proposedDemarches(input: {
  items: PlanItem[];
  ctx: DemarcheContext;
}): Demarche[] {
  const { ctx } = input;
  const built = input.items.flatMap((item): Demarche[] => {
    const demarche = demarcheOfItem(item);
    if (!demarche) return [];
    const { kind, title } = demarche;
    const ref = refOf(item.key);
    const subject = bare(item.subject ?? item.label);
    const step: JourneyStep = {
      key: legalDemarcheKey(kind, ref),
      href: legalDemarcheHref(ctx.projectId, kind, ref),
      title,
      why: t.why[kind],
      status: "blocked",
      owner: { name: ctx.owner.name ?? "—", role: fr.legalJourney.owner },
      validator: validatorOf(kind, ctx),
      prereq: ["plan"],
      next: [],
      actor: null,
      summary: null,
      group: t.groups.proposed,
    };
    return [
      {
        kind,
        ref,
        subject,
        step,
        parts: [],
        current: null,
        items: [],
        own: null,
        proposed: true,
      },
    ];
  });
  return withNext(
    built.sort(
      (a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
    ),
  );
}

/** What each step unlocks: the ones that wait for it, else « Prêt pour la
 * sortie ». A person's fiche frees their agreement and the titles'
 * démarches. */
function withNext(list: Demarche[]): Demarche[] {
  const all = list.flatMap(demarcheSteps);
  const nextOf = (step: JourneyStep, fiche: boolean) => {
    const after = all.filter(
      (o) =>
        o.key !== step.key &&
        (o.prereq.includes(step.key) ||
          (fiche && (o.external ?? []).some((p) => p.key.startsWith("fiche")))),
    );
    return after.length > 0 ? after.map((o) => o.key) : [LEGAL_READY_KEY];
  };
  return list.map((d) => {
    const ficheAlone =
      d.kind === "person" &&
      !d.ficheStep &&
      d.parts.some((p) => p.panel.kind === "fiche");
    return {
      ...d,
      ficheStep: d.ficheStep && {
        ...d.ficheStep,
        next: nextOf(d.ficheStep, true),
      },
      step: { ...d.step, next: nextOf(d.step, ficheAlone) },
    };
  });
}
