// The Juridique as a journey (docs/VISION-UX.md § 4, proto « juridique-par-
// son »): the Dossier (Questions, then Confirmation, which generates the
// plan: one model for every project since 04/12/2026), then each démarche
// as a step (lib/legal/demarches/build.ts), then the Sortie (« Prêt pour la
// sortie »). Pure and client-safe: every state comes from
// what people recorded, never from PO (CLAUDE.md, rule 6). The project's
// responsible does the Dossier's gestures; the direction acts only on its
// decisions.

import { routes } from "@/lib/auth/redirects";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalJourney as frLegalJourney } from "@/lib/i18n/fr/legal-journey";
import { shell } from "@/lib/i18n/fr/shell";
import {
  type JourneyPerson,
  type JourneyStep,
  leadHref,
} from "@/lib/ui/journey";
import { linkLockedSteps } from "@/lib/ui/journey-prereqs";
import { LEGAL_READY_KEY, legalStepHref } from "@/lib/ui/legal-steps";

const fr = {
  shell,
  legalCollective,
  legalDemarches,
  legalDocuments,
  legalJourney: frLegalJourney,
};

const t = fr.legalJourney;
const d = fr.legalDemarches;

export type LegalJourneyInput = {
  projectId: string;
  // A collective (proto « juridique-par-son », 03/12/2026): its questions
  // are « Questions sur les sons », its main artist the label's.
  collective?: boolean;
  // The project's responsible: they do the Dossier's gestures.
  owner: JourneyPerson | null;
  ownerRole: string;
  questions: { total: number; answered: number };
  confirmation: {
    status: "not_started" | "draft" | "confirmed";
    reopened: boolean;
  };
  plan: {
    launched: boolean;
    // Templates made from a person's contract, asked of the direction.
    templatesToValidate: string[];
  };
  // The démarches' steps, built by lib/legal/demarches/build.ts.
  demarches: JourneyStep[];
  // « Prêt pour la sortie », once the plan is launched
  // (lib/legal/readiness/controls.ts).
  ready: {
    verdict: "no" | "risk" | "ok";
    blocking: number;
    validated: { by: string; at: string } | null;
    // JUR-07: delivered to the distributor.
    delivered: boolean;
    viewer: { name: string; canValidate: boolean };
  } | null;
  // The direction's name, when one member validates.
  direction: string | null;
  // Who reads the journey: the direction decides on templates.
  viewer: { name: string; canValidate: boolean };
  // A collective with guests whose participation's template the viewer
  // (the direction) is to choose at the Confirmation (Sacha, 03/12/2026).
  guestTemplateToChoose?: boolean;
};

/** The Dossier of every project (proto « juridique-par-son »; a project
 * of its own too since 04/12/2026, Sacha: « aligne le simple sur le
 * collectif »): the questions, then the Confirmation, done once the dossier
 * is confirmed and its plan launched (both by the one gesture, Ibé
 * 30/11/2026). No État des lieux (what PDS OS knows pre-fills the
 * questions) nor Plan d'action (the Confirmation generates it). A project
 * of its own's direction decides there the templates asked from its
 * contracts; a collective's chooses its participation's template. */
function dossierSteps(i: LegalJourneyInput): JourneyStep[] {
  const c = fr.legalCollective.steps;
  const owner = i.owner ? { name: i.owner.name, role: i.ownerRole } : null;
  const framed =
    i.questions.total === 0 || i.questions.answered === i.questions.total;
  const confirmed = i.confirmation.status === "confirmed" && i.plan.launched;
  // The direction's decision once confirmed: a collective's participation
  // template, a project of its own's template asked from a contract.
  const template = i.collective ? null : i.plan.templatesToValidate[0];
  const decision = i.collective
    ? i.guestTemplateToChoose
      ? fr.legalCollective.confirmation.templateTodo
      : null
    : template && i.viewer.canValidate
      ? fr.legalDocuments.template.todo(template)
      : null;
  const framing: JourneyStep = {
    key: "framing",
    href: legalStepHref(i.projectId, "framing"),
    title: i.collective
      ? c.framing.title
      : fr.legalCollective.nouns.title.framing,
    why: "",
    status: framed ? "done" : "current",
    owner,
    validator: null,
    prereq: [],
    next: ["confirmation"],
    actor: framed || !i.owner ? null : { ...i.owner, todo: c.framing.todo },
    summary: c.framing.summary,
    group: d.groups.dossier,
  };
  const confirmation: JourneyStep = {
    key: "confirmation",
    href: legalStepHref(i.projectId, "confirmation"),
    title: c.confirmation.title,
    why: "",
    status: confirmed ? "done" : framed ? "current" : "blocked",
    owner,
    validator: null,
    prereq: ["framing"],
    next: i.demarches.map((s) => s.key),
    actor:
      confirmed && decision
        ? {
            name: i.viewer.name,
            viewer: true,
            viaLink: false,
            todo: decision,
            kind: "validate",
          }
        : confirmed || !framed || !i.owner
          ? null
          : {
              ...i.owner,
              // A dossier reopened by a correction (a project of its own's
              // former Cadrage juridique) says so.
              todo:
                !i.collective && i.confirmation.reopened
                  ? t.todo.confirmAgain
                  : c.confirmation.todo,
            },
    alert: confirmed && decision ? "decision" : undefined,
    summary: c.confirmation.summary,
    group: d.groups.dossier,
  };
  return [framing, confirmation];
}

/** The steps after the Dossier wait for its Confirmation, never for a Plan
 * d'action no project shows any more. */
const afterConfirmation = (step: JourneyStep): JourneyStep => ({
  ...step,
  prereq: step.prereq.map((p) => (p === "plan" ? "confirmation" : p)),
});

/** « Prêt pour la sortie », computed at each read (ticket Juridique 08):
 * the direction validates it once nothing blocks — a decision, its own
 * « À vous » (`kind: "validate"`). */
function readyStep(i: LegalJourneyInput): JourneyStep {
  const direction = i.direction ?? d.direction;
  const r = i.ready;
  const decide = r && !r.validated && r.verdict !== "no";
  return {
    key: LEGAL_READY_KEY,
    href: routes.projectLegalStep(i.projectId, LEGAL_READY_KEY),
    title: d.titles.ready,
    why: d.why.ready,
    status: !r ? "blocked" : r.validated ? "done" : "current",
    owner: { name: direction, role: d.readyRole },
    validator: { name: direction, role: d.readyRole },
    prereq: ["plan"],
    next: [],
    nextExternal: [
      { key: "distribution", label: fr.shell.project.sidebar.distribution },
    ],
    actor: decide
      ? {
          name: r.viewer.canValidate ? r.viewer.name : direction,
          viewer: r.viewer.canValidate,
          viaLink: false,
          todo: d.ready.todo,
          kind: "validate",
        }
      : null,
    summary: !r
      ? null
      : r.delivered
        ? d.ready.summary.delivered
        : r.validated
          ? d.ready.summary.validated(r.validated.by)
          : r.verdict === "no"
            ? d.ready.summary.no(r.blocking)
            : r.verdict === "risk"
              ? d.ready.summary.risk
              : d.ready.summary.ok,
    group: d.groups.release,
    alert: decide ? "decision" : undefined,
  };
}

/** The Juridique's journey. A gesture of the viewer opens on its step's
 * lead (« À vous », JUR-08): Travail and « Maintenant » land on it. Every
 * locked step names the first open step it waits for and links to it
 * (linkLockedSteps, audit du 29/11/2026). */
export function legalJourney(input: LegalJourneyInput): JourneyStep[] {
  const later = [...input.demarches, readyStep(input)];
  return linkLockedSteps(
    [...dossierSteps(input), ...later.map(afterConfirmation)].map((s) =>
      s.actor?.viewer && !s.actor.href
        ? { ...s, actor: { ...s.actor, href: leadHref(s.href) } }
        : s,
    ),
  );
}
