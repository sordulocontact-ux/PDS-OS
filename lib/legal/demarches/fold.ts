// The Juridique's journey as its spine shows it (retours d'Ibé « PDS MIC 3 »,
// 06: « Le parcours occupe toute la hauteur pour 21 points », « les étapes
// futures doivent rester repliées »): the démarches one can act on stay in
// view; the ones that wait for another step (locked) fold under « Plus tard
// · N », the finished ones under « Faites · N », the struck out ones (an
// abandoned title's) under « Abandonnées · N », after the open ones
// and before the Sortie. The Dossier, a title's own steps and « Prêt pour la
// sortie » never fold. Only the spine's view: Travail, the home and the
// steps' prerequisites read the journey as it is. Pure, client-safe.

import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";
import { LEGAL_DEMARCHE_KINDS, LEGAL_READY_KEY } from "@/lib/ui/legal-steps";

const fr = { legalDemarches };

/** The spine's folded groups (JourneySpine `foldable`). */
export const LEGAL_LATER_GROUP = "legal-later";
export const LEGAL_DONE_GROUP = "legal-done";
// Struck out (an abandoned title's): apart from the done ones, never read as
// done (audit du 29/11/2026).
export const LEGAL_STRUCK_GROUP = "legal-struck";
export const LEGAL_FOLDS = [
  LEGAL_LATER_GROUP,
  LEGAL_DONE_GROUP,
  LEGAL_STRUCK_GROUP,
];

// A démarche's step: its kind (`person:`, `split:`…) or a person's fiche.
const PREFIXES: readonly string[] = [...LEGAL_DEMARCHE_KINDS, "fiche"];
const isDemarche = (step: JourneyStep) =>
  PREFIXES.includes(step.key.slice(0, step.key.indexOf(":")));

export function foldDemarches(steps: JourneyStep[]): JourneyStep[] {
  const later = steps.filter((s) => isDemarche(s) && isLocked(s.status));
  const done = steps.filter((s) => isDemarche(s) && s.status === "done");
  const struck = steps.filter((s) => isDemarche(s) && s.status === "obsolete");
  if (later.length === 0 && done.length === 0 && struck.length === 0)
    return steps;
  const rest = steps.filter(
    (s) => !later.includes(s) && !done.includes(s) && !struck.includes(s),
  );
  // After the last démarche left in view, else before the Sortie.
  const lastOpen = rest.findLastIndex(isDemarche);
  const ready = rest.findIndex((s) => s.key === LEGAL_READY_KEY);
  const at = lastOpen >= 0 ? lastOpen + 1 : ready >= 0 ? ready : rest.length;
  const g = fr.legalDemarches.groups;
  const group = (list: JourneyStep[], key: string, label: string) =>
    list.map((s) => ({ ...s, group: label, groupKey: key }));
  return [
    ...rest.slice(0, at),
    ...group(later, LEGAL_LATER_GROUP, g.later(later.length)),
    ...group(done, LEGAL_DONE_GROUP, g.finished(done.length)),
    ...group(struck, LEGAL_STRUCK_GROUP, g.struck(struck.length)),
    ...rest.slice(at),
  ];
}
