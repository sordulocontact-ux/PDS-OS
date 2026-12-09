// The launched Plan d'action as a work queue (retours d'Ibé « PDS MIC 3 », 06
// et 10: « que dois-je faire maintenant ? », « regrouper les actions
// identiques, montrer qui est concerné et ce que chaque lot débloque »). Read
// from the démarches (lib/legal/demarches/build.ts), the people's fiches and
// decisions, the titles' synthesis and the title steps of a collective:
//   - lots: the same gesture for several people or titles, at most one
//     button each, in the order of what they unlock (TIERS); the first one
//     is the priority;
//   - waiting: what someone outside is to do, with since when;
//   - later: the démarches that wait for another step;
//   - people and titles: the views « Par artistes », « Par titres ».
// The code groups and counts, nothing is stored. Pure, client-safe.

import { journey } from "@/lib/i18n/fr/journey";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import {
  decideHref,
  demarcheSteps,
  type Demarche,
} from "@/lib/legal/demarches/build";
import { expectedOf } from "@/lib/legal/demarches/todo";
import type { FormRow } from "@/lib/legal/forms/queries";
import type { BoardRow } from "@/lib/legal/plan/board";
import { sacemToDecide } from "@/lib/legal/sacem-titles";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";
import { isAwaitingAgreement } from "@/lib/legal/title-contracts-rules";
import {
  isLocked,
  lowerFirst,
  prereqsOf,
  withModule,
  type JourneyStep,
} from "@/lib/ui/journey";
import {
  legalDemarcheHref,
  legalParticipationsHref,
} from "@/lib/ui/legal-steps";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { journey, legalDemarches, legalForms, masterPage };

const w = fr.legalDemarches.work;

/** A fiche sent without an answer for this long joins « Relancer les
 * fiches » (decided 28/11/2026: a week, no automatic reminder exists). */
export const REMIND_AFTER_DAYS = 7;

/** A title's SACEM, decided in its own step (B3, 04/12/2026: the former
 * Plan d'action decides no title any more). */
export const sacemDecisionHref = (projectId: string, masterId: string) =>
  legalDemarcheHref(projectId, "sacem", masterId);

export type LotAction =
  // Creates the links of these people's fiches (their e-mail when PDS OS
  // can send it): the project's owner only, as one link.
  | { kind: "prepareLinks"; keys: string[] }
  // E-mails these people again their private link.
  | { kind: "remind"; contactIds: string[] }
  // Adds to the plan what the dossier asks since the launch.
  | { kind: "addItems" }
  | { kind: "href"; href: string };

export type WorkWho = { label: string; href: string | null };

export type WorkLot = {
  key: string;
  title: string;
  // What it frees, in a few words, when it frees something.
  impact: string | null;
  who: WorkWho[];
  responsible: string | null;
  due: string | null;
  action: { label: string; run: LotAction } | null;
};

export type WaitGroup = {
  key: string;
  title: string;
  who: Array<{ label: string; href: string | null }>;
  // « Relancer »: the people PDS OS can e-mail again.
  remind: string[];
  href: string | null;
};

export type LaterStep = {
  key: string;
  title: string;
  href: string;
  after: string | null;
};

export type PersonLine = {
  key: string;
  name: string;
  roles: string;
  titles: string[];
  done: number;
  total: number;
  next: string;
  nextTone: "me" | "warn" | null;
  // Their step where the next gesture is (no decision to open).
  href: string | null;
};

export type PlanWork = {
  lots: WorkLot[];
  waiting: WaitGroup[];
  later: LaterStep[];
  people: PersonLine[];
  // Each title's split, by master (« Par titres »).
  splits: Record<string, { tone: Tone; label: string } | null>;
};

export type PlanWorkInput = {
  projectId: string;
  demarches: Demarche[];
  // The Juridique's journey (for what a later step waits for).
  steps: JourneyStep[];
  forms: FormRow[];
  agreements: AgreementRow[];
  titles: TitleSynthesis[];
  // What the dossier asks since the launch (« Ajouter au plan »), named as
  // the journey will name them (audit du 29/11/2026: « 8 nouvelles
  // actions », which?).
  added: number;
  addedNames?: string[];
  // A collective's title steps still open (attach, contracts, authors),
  // with their title's name.
  titleSteps: Array<{ step: JourneyStep; title: string }>;
  viewer: { personId: string | null; canValidate: boolean };
  owner: { personId: string | null; name: string | null };
  today: string;
};

// What a lot unlocks, first: the plan's own structure, then the titles to
// attach, the fiches (contracts and splits wait for them), the decisions,
// the contracts, the SACEM, the borrowings, the splits, the bulletins.
const TIERS = [
  "addItems",
  "attach",
  "titleCredits",
  "titleContracts",
  "prepareLinks",
  "decide",
  "reviewFiches",
  "network",
  "sendLinks",
  "contract:needs_info",
  "contract:ready_to_generate",
  "contract:draft",
  "contract:review_required",
  "contract:ready_for_signature",
  "contract:countersign",
  "contract:check",
  "contract:deposit",
  "contract:ended",
  "sacem",
  "clearance:decide",
  "clearance:terms",
  "clearance:ask",
  "clearance:reply",
  "clearance:send",
  "clearance:secure",
  "split:disputed",
  "split:propose",
  "split:send",
  "split:confirm",
  "bulletin:correct",
  "bulletin:prepare",
  "bulletin:signatures",
  "bulletin:file",
  "remind",
  "other",
];

type Entry = {
  who: WorkWho;
  href: string;
  due: string | null;
  owner: string | null;
  // The person or title it is about (impact, links).
  personKey?: string;
  contactId?: string | null;
};

const daysSince = (since: string | null, today: string) =>
  since
    ? Math.max(
        0,
        Math.floor(
          (Date.parse(today) - Date.parse(since.slice(0, 10))) / 864e5,
        ),
      )
    : 0;

/** The gesture a step of a démarche asks of PDS, as a lot's key. */
function gestureOf(part: BoardRow): string {
  const p = part.panel;
  switch (p.kind) {
    case "fiche": {
      const f = p.row;
      if (f.namesakeId || f.artistId) return "network";
      if (f.state === "action_required") return "reviewFiches";
      if (f.state === "link_generated" && f.pageLink) return "sendLinks";
      return "prepareLinks";
    }
    case "contract": {
      const a = p.row;
      if (a.state === "signature_pending")
        return a.contract?.returned && !a.contract.countersigned
          ? "contract:countersign"
          : a.contract?.returned
            ? "contract:check"
            : "contract:deposit";
      return `contract:${a.state}`;
    }
    case "clearance": {
      const c = p.clearance;
      if (c.terms.some((x) => x.status === "proposed"))
        return "clearance:terms";
      if (["refused", "action_required"].includes(c.status))
        return "clearance:decide";
      if (["to_investigate", "rightsholders_identified"].includes(c.status))
        return "clearance:ask";
      if (["agreement_reached", "document_pending"].includes(c.status))
        return "clearance:send";
      if (c.status === "signed") return "clearance:secure";
      return "clearance:reply";
    }
    case "split": {
      const status = p.split.active?.status;
      if (status === "disputed") return "split:disputed";
      if (status === "proposed" || status === "partially_confirmed")
        return "split:confirm";
      return p.split.draft ? "split:send" : "split:propose";
    }
    case "sacem": {
      switch (p.title.formality?.status) {
        case "document_ready":
        case "signatures_pending":
          return "bulletin:signatures";
        case "ready_to_submit":
          return "bulletin:file";
        case "action_required":
        case "rejected":
          return "bulletin:correct";
        default:
          return "bulletin:prepare";
      }
    }
    default:
      return "other";
  }
}

/** Who is waited for, as a group of « En attente ». */
function waitOf(part: BoardRow): string {
  const p = part.panel;
  if (p.kind === "fiche") return "fiches";
  if (p.kind === "contract")
    return p.row.state === "review_required" ? "direction" : "signatures";
  if (p.kind === "clearance") return "clearances";
  if (p.kind === "split") return "splits";
  if (p.kind === "sacem")
    return p.title.formality ? "sacemFiled" : "sacemThird";
  return "other";
}

const minDue = (dues: Array<string | null>) =>
  dues.filter((d): d is string => !!d).sort()[0] ?? null;

export function planWork(input: PlanWorkInput): PlanWork {
  const { projectId, today } = input;
  const lots = new Map<string, Entry[]>();
  const waits = new Map<string, Array<Entry & { since: string | null }>>();
  const push = <T>(map: Map<string, T[]>, key: string, entry: T) =>
    map.set(key, [...(map.get(key) ?? []), entry]);
  const formOf = new Map(input.forms.map((f) => [f.key, f]));
  const agreementOf = new Map(input.agreements.map((a) => [a.key, a]));
  const viewerIsOwner =
    Boolean(input.owner.personId) &&
    input.owner.personId === input.viewer.personId;

  for (const d of input.demarches) {
    if (d.proposed) continue;
    for (const part of d.parts) {
      if (part.group === "done" || part.group === "silent") continue;
      if (part.item?.current === "obsolete") continue;
      // A decision still to take is « Décider les accords » (below); the
      // SACEM to decide, « Décisions SACEM » by title.
      if (part.panel.kind === "contract" && isToDecide(part.panel.row))
        continue;
      if (part.id.startsWith("sacem:")) continue;
      const step =
        part.panel.kind === "fiche" && d.ficheStep ? d.ficheStep : d.step;
      // Struck out in the journey (a person only on abandoned titles): the
      // lots say the same, never « Envoyer la fiche » (test des cas limites
      // du 29/11/2026).
      if (step.status === "obsolete") continue;
      const form = part.panel.kind === "fiche" ? part.panel.row : null;
      const entry: Entry = {
        who: { label: d.subject, href: step.href },
        href: step.href,
        due: d.own?.dueOn ?? null,
        owner: d.own?.responsibleName ?? null,
        personKey: d.kind === "person" ? d.ref : undefined,
        contactId: form?.contactId ?? null,
      };
      const expected = expectedOf(part);
      if (!expected) continue;
      const outside =
        expected.who === "outside" ||
        (expected.who === "direction" && !input.viewer.canValidate);
      if (outside) {
        const since =
          form?.link?.sentAt ?? form?.since ?? part.item?.since ?? null;
        // A fiche unanswered for a week: to remind, not only to wait for.
        if (
          form &&
          form.state === "sent" &&
          daysSince(since, today) >= REMIND_AFTER_DAYS
        ) {
          push(lots, "remind", entry);
          continue;
        }
        push(waits, waitOf(part), { ...entry, since });
        continue;
      }
      push(lots, gestureOf(part), entry);
    }
  }

  // A guest's contract waiting for their accord (§ 3.5): nobody of PDS acts.
  for (const a of input.agreements)
    if (!a.contract && !a.onlyAbandoned && isAwaitingAgreement(a))
      push(waits, "agreements", {
        who: { label: a.name, href: null },
        href: "",
        due: null,
        owner: null,
        since: null,
      });

  // The decisions, without waiting for the fiches (PDS MIC 3, 09).
  for (const a of input.agreements.filter(isToDecide))
    push(lots, "decide", {
      who: { label: a.name, href: decideHref(projectId, a.key) },
      href: decideHref(projectId, a.key),
      due: null,
      owner: null,
      personKey: a.key,
    });

  // Each title whose SACEM nobody decided (PDS MIC 3, 05).
  for (const title of input.titles)
    if (title.sacem && sacemToDecide(title.sacem))
      push(lots, "sacem", {
        who: {
          label: title.title,
          href: sacemDecisionHref(projectId, title.masterId),
        },
        href: sacemDecisionHref(projectId, title.masterId),
        due: null,
        owner: null,
      });

  // A collective's titles still to attach, credit or confirm.
  for (const { step, title } of input.titleSteps) {
    if (step.status !== "current") continue;
    const prefix = step.key.slice(0, step.key.indexOf(":"));
    const key =
      prefix === "attach"
        ? "attach"
        : prefix === "title-credits"
          ? "titleCredits"
          : prefix === "title-contracts"
            ? "titleContracts"
            : null;
    if (key)
      push(lots, key, {
        who: { label: title, href: step.href },
        href: step.href,
        due: null,
        owner: null,
      });
  }

  const ordered = [...lots.keys()].sort(
    (a, b) =>
      (TIERS.indexOf(a) < 0 ? TIERS.length : TIERS.indexOf(a)) -
      (TIERS.indexOf(b) < 0 ? TIERS.length : TIERS.indexOf(b)),
  );
  const firstFicheLot = ordered.find((k) =>
    ["prepareLinks", "sendLinks", "reviewFiches", "remind"].includes(k),
  );

  // The split démarches that wait for the fiches: what the fiches free.
  const titlesWaitingFiches = input.demarches.filter(
    (d) =>
      d.kind === "split" &&
      isLocked(d.step.status) &&
      (d.step.external ?? []).some((p) => !p.done),
  ).length;
  const impactOf = (key: string, entries: Entry[]): string | null => {
    if (!["prepareLinks", "sendLinks", "reviewFiches", "remind"].includes(key))
      return null;
    const contracts = entries.filter((e) => {
      const a = e.personKey ? agreementOf.get(e.personKey) : undefined;
      return a && !a.contract && a.decision.kind === "agreement";
    }).length;
    // The splits wait for every fiche: said on the first fiche lot only.
    const titles = key === firstFicheLot ? titlesWaitingFiches : 0;
    if (contracts > 0 && titles > 0) return w.impact.both(contracts, titles);
    if (contracts > 0) return w.impact.contracts(contracts);
    if (titles > 0) return w.impact.titles(titles);
    return null;
  };
  const built: WorkLot[] = [];
  if (input.added > 0)
    built.push({
      key: "addItems",
      title: w.lots.addItems.title(input.added),
      impact: null,
      who: [...new Set(input.addedNames ?? [])].map((label) => ({
        label,
        href: null,
      })),
      responsible: input.owner.name,
      due: null,
      action: viewerIsOwner
        ? { label: w.lots.addItems.action, run: { kind: "addItems" } }
        : null,
    });
  for (const key of ordered) {
    const entries = dedupe(lots.get(key) ?? []);
    if (entries.length === 0) continue;
    const count = entries.length;
    const first = entries[0];
    const href = (label: string) => ({
      label,
      run: { kind: "href" as const, href: first.href },
    });
    const lot = (title: string, action: WorkLot["action"]): WorkLot => ({
      key,
      title,
      impact: impactOf(key, entries),
      who: entries.map((e) => e.who),
      responsible: first.owner ?? input.owner.name,
      due: minDue(entries.map((e) => e.due)),
      action,
    });
    const l = w.lots;
    switch (key) {
      case "prepareLinks": {
        const keys = entries.flatMap((e) => (e.personKey ? [e.personKey] : []));
        built.push(
          lot(
            l.prepareLinks.title(count),
            viewerIsOwner
              ? {
                  label: l.prepareLinks.action(count),
                  run: { kind: "prepareLinks", keys },
                }
              : null,
          ),
        );
        break;
      }
      case "remind": {
        const contactIds = entries.flatMap((e) => {
          const f = e.personKey ? formOf.get(e.personKey) : undefined;
          return f?.canEmail && f.contactId ? [f.contactId] : [];
        });
        built.push(
          lot(
            l.remind.title(count),
            contactIds.length > 0
              ? { label: l.remind.action, run: { kind: "remind", contactIds } }
              : href(l.open),
          ),
        );
        break;
      }
      case "sendLinks":
      case "reviewFiches":
      case "network":
      case "decide":
      case "sacem":
      case "attach":
      case "titleCredits":
      case "titleContracts":
        built.push(lot(l[key].title(count), href(l[key].action)));
        break;
      default:
        built.push(
          lot((l.gestures[key] ?? l.gestures.other)(count), href(l.open)),
        );
    }
  }

  const waiting = [...waits].map(([key, entries]): WaitGroup => {
    const list = dedupe(entries);
    return {
      key,
      title: (w.waiting.groups[key] ?? w.waiting.groups.fiches)(list.length),
      who: list.map((e) => ({
        label:
          key === "fiches"
            ? w.waiting.since(e.who.label, daysSince(e.since, today))
            : e.who.label,
        href: e.who.href,
      })),
      remind:
        key === "fiches"
          ? list.flatMap((e) => {
              const f = e.personKey ? formOf.get(e.personKey) : undefined;
              return f?.canEmail && f.contactId ? [f.contactId] : [];
            })
          : [],
      href: key === "agreements" ? legalParticipationsHref(projectId) : null,
    };
  });

  const later = input.demarches.flatMap((d) =>
    demarcheSteps(d)
      .filter((s) => isLocked(s.status))
      .map((s): LaterStep => {
        const missing = prereqsOf(s, input.steps).filter(
          (p) => !p.done && p.key !== "plan",
        );
        return {
          key: s.key,
          title: s.title,
          href: s.href,
          after:
            missing.length > 0
              ? w.later.after(missing.map(withModule).join(", "))
              : null,
        };
      }),
  );

  return {
    lots: built,
    waiting,
    later,
    people: peopleOf(input),
    splits: splitsOf(input.demarches),
  };
}

/** One entry per person or title in a lot. */
function dedupe<T extends Entry>(entries: T[]): T[] {
  const seen = new Set<string>();
  return entries.filter((e) => {
    const key = e.personKey ?? e.who.label;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** « Par artistes »: each person, the titles they are on, how far their
 * fiche, agreement and contract went, their one next action. */
function peopleOf(input: PlanWorkInput): PersonLine[] {
  const j = fr.journey;
  const keys = [
    ...new Set([
      ...input.agreements.filter((a) => !a.onlyAbandoned).map((a) => a.key),
      ...input.forms.filter((f) => !f.onlyAbandoned).map((f) => f.key),
    ]),
  ];
  return keys.map((key): PersonLine => {
    const a = input.agreements.find((x) => x.key === key);
    const f = input.forms.find((x) => x.key === key);
    const d = input.demarches.find((x) => x.kind === "person" && x.ref === key);
    const name = a?.name ?? f?.name ?? key;
    const roles = (a?.creditRoles ?? f?.creditRoles ?? [])
      .map((r) => fr.masterPage.credits.roles[r])
      .join(", ");
    const titles = input.titles
      .filter((t) => t.contracts.some((c) => c.personKey === key))
      .map((t) => t.title);
    const noDeal = a?.decision.kind === "not_needed";
    const marks = [
      f ? f.state === "complete" : null,
      a ? a.decision.kind === "agreement" || noDeal : null,
      a && !noDeal ? a.contract !== null && a.state === "signed" : null,
    ].filter((m): m is boolean => m !== null);
    const steps = d ? demarcheSteps(d) : [];
    const open = steps.find(
      (s) => s.status !== "done" && s.status !== "obsolete",
    );
    const actor = open?.actor;
    const todo = actor ? lowerFirst(actor.todo) : "";
    const next = !open
      ? fr.legalDemarches.work.people.done
      : open.status === "waiting" && actor && !actor.viewer
        ? j.joinTodo(j.waitingFor(actor.name), todo)
        : actor
          ? j.joinTodo(actor.viewer ? j.me : actor.name, todo)
          : isLocked(open.status)
            ? (open.title ?? "")
            : (open.summary ?? open.title);
    return {
      key,
      name,
      roles: roles || (a?.featuring ? fr.legalForms.roles.performer : ""),
      titles,
      done: marks.filter(Boolean).length,
      total: marks.length,
      next,
      href: open?.href ?? steps[0]?.href ?? null,
      nextTone: !open
        ? null
        : actor?.viewer
          ? "me"
          : open.status === "waiting"
            ? "warn"
            : null,
    };
  });
}

/** Each title's split, as its démarche stands. */
function splitsOf(demarches: Demarche[]): PlanWork["splits"] {
  const s = fr.legalDemarches.work.titles.splitStates;
  return Object.fromEntries(
    demarches
      .filter((d) => d.kind === "split" && d.step.status !== "obsolete")
      .map((d) => {
        const status = d.step.status;
        const badge = d.current?.badge;
        return [
          d.ref,
          status === "done"
            ? { tone: "success" as Tone, label: s.done }
            : isLocked(status)
              ? { tone: "neutral" as Tone, label: s.later }
              : badge
                ? { tone: badge.tone, label: badge.label }
                : { tone: "action" as Tone, label: s.todo },
        ];
      }),
  );
}
