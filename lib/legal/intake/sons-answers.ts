// The answers of the Dossier's Oui / Non as the Cadrage juridique records
// them (record_legal_answer), one per son asked (lib/legal/intake/
// sons-actions.ts). Pure.

import { contracts } from "@/lib/i18n/fr/contracts";
import { legal } from "@/lib/i18n/fr/legal";
import type { SonsAnswers, SonsForm } from "@/lib/legal/intake/sons";
import type { QuestionKey } from "@/lib/legal/intake/types";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { contracts, legal };

export /** The answers of the Oui / Non, one per son asked (none for the project's
 * agreements): « none » on Non, what Oui names on its son (the others
 * « none »), the publisher on every son. */
function yesNoAnswers(
  form: SonsForm,
  a: SonsAnswers,
): Array<{
  key: QuestionKey;
  masterId: string | null;
  text: string;
  facts: unknown[];
}> {
  const none = fr.legal.intake.none;
  const noneFact = [{ kind: "none", value: {}, quote: null }];
  const out: Array<{
    key: QuestionKey;
    masterId: string | null;
    text: string;
    facts: unknown[];
  }> = [];
  for (const masterId of form.asked.third_party) {
    const taken = a.reprise.answer === "yes" && a.reprise.masterId === masterId;
    // Another son's borrowing already answered stays while « Oui » holds.
    if (
      a.reprise.answer === "yes" &&
      !taken &&
      form.borrowed.includes(masterId)
    )
      continue;
    const element = fr.legal.intake.facts.elements[a.reprise.element];
    out.push(
      taken
        ? {
            key: "third_party",
            masterId,
            text: fr.legal.intake.facts.third_party(
              element,
              a.reprise.work,
              a.reprise.author || null,
            ),
            facts: [
              {
                kind: "third_party",
                value: {
                  element: a.reprise.element,
                  work: a.reprise.work,
                  author: a.reprise.author || null,
                },
                quote: null,
              },
            ],
          }
        : {
            key: "third_party",
            masterId,
            text: none.third_party,
            facts: noneFact,
          },
    );
  }
  for (const masterId of form.asked.publisher) {
    // A son with another publisher already answered stays while « Oui »
    // holds: the form edits one publisher.
    const own = form.publishers[masterId];
    if (
      a.publisher.answer === "yes" &&
      own &&
      normalizeSearch(own) !== normalizeSearch(form.answers.publisher.name)
    )
      continue;
    out.push(
      a.publisher.answer === "yes"
        ? {
            key: "publisher",
            masterId,
            text: a.publisher.name,
            facts: [
              {
                kind: "publisher",
                value: { name: a.publisher.name },
                quote: null,
              },
            ],
          }
        : { key: "publisher", masterId, text: none.publisher, facts: noneFact },
    );
  }
  if (form.asked.agreements.length > 0)
    out.push(
      a.agreements.answer === "yes" && a.agreements.type
        ? {
            key: "agreements",
            masterId: null,
            text: `${a.agreements.party} · ${fr.contracts.types[a.agreements.type]}`,
            facts: [
              {
                kind: "agreement",
                value: { party: a.agreements.party, type: a.agreements.type },
                quote: null,
              },
            ],
          }
        : {
            key: "agreements",
            masterId: null,
            text: none.agreements,
            facts: noneFact,
          },
    );
  return out;
}
