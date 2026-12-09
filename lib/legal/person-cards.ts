// « Accords », one card per person (audit du Juridique du 04/12/2026, « Une
// carte par personne », decided 05/12/2026): a person's fiche and agreement
// — two steps of the journey, each with its rules (PDS MIC 3, 09) — are one
// card that says its state once, in one vocabulary: the gesture of the step
// that presses (« À vous · Vérifier la fiche de Sami Kader »), whom it waits
// for (« En attente de Aya Nour : remplir sa fiche de renseignements »), what
// unlocks it, or what is done. The fiche first, then the contract. A
// borrowing is a card of its own (« Œuvre reprise »). Pure, client-safe.

import { journey } from "@/lib/i18n/fr/journey";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { demarcheSteps, type Demarche } from "@/lib/legal/demarches/build";
import { stepFinished } from "@/lib/legal/title-groups";
import {
  isLocked,
  lowerFirst,
  prereqsOf,
  withModule,
  type JourneyStep,
} from "@/lib/ui/journey";
import { formatDay } from "@/lib/utils/day";

const fr = { journey, legalCollective, legalDemarches, legalForms };

export type CardTone = "me" | "wait" | "done" | "lock" | "late" | null;

export type LegalCard = {
  // The démarche's agreement step (`person:<ref>`, `clearance:<id>`).
  key: string;
  kind: "person" | "clearance";
  name: string;
  // Their roles and the due date of the step that presses.
  sub: string | null;
  // The one state, in words.
  line: string;
  tone: CardTone;
  // The card's address (the step that presses).
  href: string;
  // The steps it gathers (fiche, agreement): the address of any opens it.
  steps: string[];
  // The step its open card shows first.
  pressing: JourneyStep;
  done: boolean;
};

/** The step a person's card shows: the viewer's gesture first (the fiche
 * before the contract), else a step at work, else the first still to do,
 * else the last. */
export function pressingStep(d: Demarche): JourneyStep {
  const steps = demarcheSteps(d);
  const left = steps.filter((s) => !stepFinished(s));
  const open = left.filter((s) => !isLocked(s.status));
  return (
    open.find((s) => s.actor?.viewer) ??
    open[0] ??
    left[0] ??
    steps.at(-1) ??
    d.step
  );
}

/** The card's one line: the gesture, whom it waits for, what unlocks it,
 * else what is done. */
function lineOf(
  step: JourneyStep,
  all: JourneyStep[],
  done: boolean,
): { line: string; tone: CardTone } {
  const j = fr.journey.now;
  const l = fr.legalCollective.list;
  if (done || stepFinished(step))
    return { line: step.summary ?? l.done, tone: "done" };
  if (isLocked(step.status)) {
    const missing = prereqsOf(step, all).filter((p) => !p.done);
    return {
      line: missing.length
        ? fr.legalDemarches.cards.after(missing.map(withModule).join(", "))
        : (step.summary ?? step.title),
      tone: "lock",
    };
  }
  const actor = step.actor;
  if (actor?.viewer && actor.todo)
    return {
      line: l.line(l.me, actor.todo),
      tone: step.alert === "overdue" ? "late" : "me",
    };
  if (actor?.todo)
    return {
      line: `${j.waitFor(actor.name)}${j.waitingOn(lowerFirst(actor.todo))}`,
      tone: step.alert === "overdue" ? "late" : "wait",
    };
  return { line: step.summary ?? step.title, tone: null };
}

/** Their roles, in the words of their fiche. */
function rolesOf(d: Demarche): string | null {
  for (const part of d.parts) {
    const p = part.panel;
    if (p.kind === "fiche" || p.kind === "contract") {
      const words = p.row.formRoles.map((r) => fr.legalForms.roles[r]);
      if (words.length > 0) return words.join(", ");
    }
  }
  return null;
}

/** The card of a démarche of « Accords » (a person or a borrowing). */
export function legalCard(
  d: Demarche,
  all: JourneyStep[],
  // The step's address as the point shows it (a son's keeps `?titre=`).
  hrefOf: (step: JourneyStep) => string = (step) => step.href,
): LegalCard {
  const steps = demarcheSteps(d);
  const pressing = d.kind === "person" ? pressingStep(d) : d.step;
  const allDone = steps.every(stepFinished);
  const done = allDone && !(d.kind === "person" && d.agreementToDecide);
  const said = lineOf(pressing, all, done);
  // « Pas d'accord nécessaire », with its reason, never « justifié » alone.
  const reason = d.parts.flatMap((p) =>
    p.panel.kind === "contract" && p.panel.row.noAgreementReason
      ? [p.panel.row.noAgreementReason]
      : [],
  )[0];
  // Everything done but an agreement still to decide (a person added with
  // their fiche only, seen 06/12): their card says so, never « Fiche
  // validée » alone.
  const toDecide =
    allDone && d.kind === "person" && d.agreementToDecide
      ? d.step.actor && !d.step.actor.viewer
        ? {
            line: `${fr.journey.now.waitFor(d.step.actor.name)}${fr.journey.now.waitingOn(
              lowerFirst(fr.legalDemarches.todo.mapping(d.subject)),
            )}`,
            tone: "wait" as const,
          }
        : {
            line: fr.legalCollective.list.line(
              fr.legalCollective.list.me,
              fr.legalDemarches.todo.mapping(d.subject),
            ),
            tone: "me" as const,
          }
      : null;
  const { line, tone } = toDecide
    ? toDecide
    : done && reason
      ? {
          line: `${fr.legalDemarches.summary.noDeal} · ${reason}`,
          tone: "done" as const,
        }
      : said;
  const due =
    !done && pressing.due
      ? fr.legalDemarches.cards.due(formatDay(pressing.due))
      : null;
  const what =
    d.kind === "clearance" ? fr.legalDemarches.cards.borrowing : rolesOf(d);
  return {
    key: d.step.key,
    kind: d.kind === "clearance" ? "clearance" : "person",
    name: d.kind === "clearance" ? `« ${d.subject} »` : d.subject,
    sub: [what, due].filter(Boolean).join(" · ") || null,
    line,
    tone,
    // A person's card always opens at their address; `?partie=fiche` keeps
    // the fiche first.
    href: hrefOf(d.step),
    steps: steps.map((s) => s.key),
    pressing,
    done,
  };
}

/** The cards of « Accords », in the point's order: one per démarche whose
 * steps the point holds; `folded`: their agreements ask nothing (« Sans
 * accord · n ») once their fiche is done — a fiche the SACEM still needs
 * keeps its card until it is (audit, § 5). */
export function accordCards(input: {
  steps: JourneyStep[];
  folded: JourneyStep[];
  demarches: Demarche[];
  all: JourneyStep[];
}): { cards: LegalCard[]; folded: LegalCard[] } {
  const shown = new Set(input.steps.map((s) => s.key));
  const asleep = new Set(input.folded.map((s) => s.key));
  const hrefs = new Map(
    [...input.steps, ...input.folded].map((s) => [s.key, s.href]),
  );
  const cards: LegalCard[] = [];
  const folded: LegalCard[] = [];
  for (const d of input.demarches) {
    if (d.kind !== "person" && d.kind !== "clearance") continue;
    const keys = demarcheSteps(d).map((s) => s.key);
    if (!keys.some((k) => shown.has(k) || asleep.has(k))) continue;
    const card = legalCard(
      d,
      input.all,
      (step) => hrefs.get(step.key) ?? step.href,
    );
    const ficheLeft = d.ficheStep && !stepFinished(d.ficheStep);
    if (asleep.has(d.step.key) && !ficheLeft) folded.push(card);
    else cards.push(card);
  }
  return { cards, folded };
}
