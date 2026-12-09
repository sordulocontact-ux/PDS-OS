// What the Cadrage already established for the legal questions (UX test of
// 09/10/2026: PO asked again what the Cadrage said — a sample, no
// agreement). Pure code: the Cadrage's confirmed words become the answer
// offered on the question, still read by PO and kept by a person.
//
//   third_party (per title) ← the rights constraints of the Cadrage that
//     name the title (any of them on a single-title project), or « none »
//     when the Cadrage settled that there is no blocker;
//   agreements ← the Cadrage's existing agreements, or « none ».

import { legal } from "@/lib/i18n/fr/legal";
import { answerKey } from "@/lib/legal/intake/questions";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { legal };

export type CadrageLegal = {
  // Confirmed rights constraints (framing_constraints, type rights).
  constraints: string[];
  // Confirmed Brief values of the legal dimension, by field key: a text,
  // or {"none": true} when the Cadrage answered « aucun ».
  fields: Map<string, unknown>;
};

const isNone = (value: unknown) =>
  typeof value === "object" &&
  value !== null &&
  (value as { none?: unknown }).none === true;

/** A free Cadrage text that says « nothing » (« Rien de signé… », « Aucun
 * accord écrit »): it must not pre-tick « Oui ». Simple and deterministic.
 * Its own normalisation, words kept apart: `normalizeSearch` removes the
 * spaces, so « aucun accord signé » read « aucunaccordsigne » and no word
 * boundary matched — « Oui » came pre-ticked under a Cadrage that said
 * « Aucun accord signé pour l'instant » (Sacha, 03/12/2026). */
export function saysNothing(text: string): boolean {
  const said = text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return (
    /^(rien|aucun|aucune|pas d|pas de|non|neant|nul|sans)\b/.test(said) ||
    /\b(aucun(e)? (accord|contrat)|pas d(e |')\s*(accord|contrat)|rien (de |n')\s*(signe|existe))/.test(
      said,
    )
  );
}

export function cadrageAnswers(
  titles: Array<{ id: string; title: string }>,
  cadrage: CadrageLegal,
): Map<string, string> {
  const t = fr.legal.intake.cadrageNone;
  const answers = new Map<string, string>();
  const blockers = cadrage.fields.get("legal_blockers");
  for (const title of titles) {
    const name = normalizeSearch(title.title);
    const named = cadrage.constraints.filter(
      (text) =>
        titles.length === 1 || (name && normalizeSearch(text).includes(name)),
    );
    if (named.length > 0)
      answers.set(answerKey("third_party", title.id), named.join("\n"));
    else if (isNone(blockers) && cadrage.constraints.length === 0)
      answers.set(answerKey("third_party", title.id), t.third_party);
  }
  const agreements = cadrage.fields.get("legal_agreements");
  if (typeof agreements === "string" && agreements.trim())
    answers.set(answerKey("agreements", null), agreements.trim());
  else if (isNone(agreements))
    answers.set(answerKey("agreements", null), t.agreements);
  return answers;
}

/** The Cadrage's answers that already settle their question (Sacha,
 * 03/12/2026: what the Cadrage confirmed is not asked again): a « none »
 * it confirmed (« Aucun blocage connu »), or its own words saying nothing
 * (« Aucun accord signé pour l'instant »). Those questions are not asked;
 * they read « Cadrage » among the questions PO does not ask. Words that
 * name an agreement or an element stay asked, offered as the answer: PO
 * must still read who and what. */
export function cadrageSettled(answers: Map<string, string>): Set<string> {
  const none = fr.legal.intake.cadrageNone;
  const settled = new Set<string>();
  for (const [key, said] of answers) {
    const question = key.slice(0, key.indexOf(":"));
    if (said === none[question] || saysNothing(said)) settled.add(key);
  }
  return settled;
}
