// The lines of a point of a collective's frieze (« Accord », « Fiches »),
// one per démarche (docs/VISION-UX.md rule 24): at rest a line of text, the
// person and where their démarche stands: a fiche's gesture in plain words
// (« Créer le lien de sa fiche ») or its state with its day (« Envoyée le
// 02/12 »), an agreement in its pill's words on the plan
// (lib/legal/plan/board.ts); a click opens it in place, at its démarche's
// address, with its gestures. FormRow is only a type here (client-safe).

import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { demarcheSteps, type Demarche } from "@/lib/legal/demarches/build";
import type { FormRow } from "@/lib/legal/forms/queries";
import type { BoardRow } from "@/lib/legal/plan/board";
import type { LegalPoint } from "@/lib/legal/points";
import { stepFinished } from "@/lib/legal/title-groups";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";
import { formatShortDay } from "@/lib/utils/day";

const fr = { legalCollective };

export type PointLine = {
  step: JourneyStep;
  // Who or what it is about (« Aya Nour », « Autorisation d'utilisation
  // « Night Lights » »).
  label: string;
  text: string;
  // The viewer's gesture: its state in the selection colour.
  mine: boolean;
};

/** The part of the démarche a line says: the fiche for a fiche step, else
 * the part at work (its contract), else its last. An agreement with its
 * own fiche step and nothing in the plan yet has no part: the line says
 * its gesture (« Décider l'accord de … »), never its fiche's state
 * (« Validée le 06/11 » on an agreement still to decide, seen on
 * 04/12/2026). */
function partOf(step: JourneyStep, d: Demarche): BoardRow | null {
  const fiche = d.parts.find((p) => p.panel.kind === "fiche") ?? null;
  if (d.ficheStep?.key === step.key) return fiche;
  const main = d.parts.filter((p) => !(d.ficheStep && p === fiche));
  if (main.length === 0) return d.ficheStep ? null : fiche;
  return d.current && main.includes(d.current) ? d.current : main.at(-1)!;
}

/** A fiche's line (Sacha, 03/12/2026): the gesture in plain words when one
 * is to make (« Créer le lien de sa fiche », « Relier à sa fiche du
 * Réseau »), else where it stands with its day (« Envoyée le 02/12 »). */
export function ficheText(row: FormRow, mine: boolean): string {
  const t = fr.legalCollective.frieze;
  const f = t.fiche;
  const on = (state: string, at: string | null | undefined) =>
    at ? t.on(state, formatShortDay(at, { bare: true })) : state;
  if (row.namesakeId) return f.link;
  if (row.artistId) return f.addToNetwork;
  switch (row.state) {
    case "none":
      return f.create;
    case "expired":
    case "revoked":
      return f.renew;
    case "link_generated":
      return f.send;
    case "sent":
      return row.openedAt
        ? on(f.opened, row.openedAt)
        : on(f.sent, row.link?.sentAt ?? row.since);
    case "action_required":
      if (row.complement) return on(f.complement, row.complement.at);
      return mine ? f.review : on(f.received, row.since);
    case "complete":
      return on(f.validated, row.since);
  }
}

/** Where a line stands: a fiche in its words, anything else in its pill's
 * words on the plan. */
function textOf(
  step: JourneyStep,
  part: BoardRow | null,
  mine: boolean,
): string {
  if (step.status === "obsolete") return step.summary ?? "";
  if (!part) return step.summary ?? step.actor?.todo ?? "";
  if (part.panel.kind === "fiche") return ficheText(part.panel.row, mine);
  return part.badge.label;
}

/** The lines of a point's steps, in their order. */
export function stepLines(
  steps: JourneyStep[],
  demarches: Demarche[],
): PointLine[] {
  return steps.map((step) => {
    const d = demarches.find((x) =>
      demarcheSteps(x).some((s) => s.key === step.key),
    );
    const person = d?.kind === "person";
    const mine =
      Boolean(step.actor?.viewer) &&
      !isLocked(step.status) &&
      !stepFinished(step);
    return {
      step,
      label: (person ? step.subject : null) ?? step.title,
      text: textOf(step, d ? partOf(step, d) : null, mine),
      mine,
    };
  });
}

/** The lines of a point, in its order. */
export const pointLines = (point: LegalPoint, demarches: Demarche[]) =>
  stepLines(point.steps, demarches);
