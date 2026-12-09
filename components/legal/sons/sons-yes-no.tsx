"use client";

import { Field } from "@/components/auth/field";
import { YesNoLine, YesNoLines } from "@/components/legal/sons/yes-no-line";
import { OptionSelect } from "@/components/projects/option-select";
import { StepSection } from "@/components/shell/journey/step-section";
import { CONTRACT_TYPES } from "@/lib/contracts/types";
import { contracts } from "@/lib/i18n/fr/contracts";
import { legal } from "@/lib/i18n/fr/legal";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import {
  isContractType,
  isElement,
  type SonCard,
  type SonsAnswers,
  type SonsForm,
} from "@/lib/legal/intake/sons";
import { THIRD_PARTY_ELEMENTS } from "@/lib/legal/intake/types";

const fr = { contracts, legal, legalCollective };

/**
 * « Le projet »: « Un son reprend-il une œuvre existante ? », « Les sons
 * ont-ils un éditeur ? » (a project of its own: « titre ») and, when the Cadrage did not settle them, the
 * existing agreements, once for every son, in lines (Sacha, 04/12/2026:
 * « sauf pour les questions sur le projet qui seront des lignes »). Only
 * what is asked is shown; « Oui » keeps what it names open under its line,
 * pre-filled with what was answered.
 */
export function SonsYesNo({
  form,
  sons,
  answers,
  errors,
  editable,
  onChange,
}: {
  form: Pick<SonsForm, "ask" | "asked" | "noun" | "cadrage">;
  sons: SonCard[];
  answers: SonsAnswers;
  errors: Record<string, string>;
  editable: boolean;
  onChange: (answers: SonsAnswers) => void;
}) {
  const t = fr.legalCollective.questions;
  const n = fr.legalCollective.nouns[form.noun];
  const a = answers;
  if (!form.ask.reprise && !form.ask.publisher && !form.ask.agreements)
    return null;
  // Only the sons the borrowing is still asked of.
  const asked = sons.filter((s) => form.asked.third_party.includes(s.masterId));
  const details = "grid gap-3 sm:grid-cols-2";
  const element = fr.legal.intake.facts.elements[a.reprise.element];
  const type = a.agreements.type ? fr.contracts.types[a.agreements.type] : "";
  return (
    <StepSection title={t.title}>
      <YesNoLines>
        {form.ask.reprise && (
          <YesNoLine
            id="sons-reprise"
            label={n.reprise}
            note={form.cadrage.reprise}
            value={a.reprise.answer}
            error={errors.reprise}
            editable={editable}
            summary={
              a.reprise.work
                ? t.taken(element, a.reprise.work, a.reprise.author)
                : null
            }
            onChange={(answer) =>
              onChange({
                ...a,
                reprise: {
                  ...a.reprise,
                  answer,
                  masterId:
                    a.reprise.masterId ??
                    (asked.length === 1 ? asked[0].masterId : null),
                },
              })
            }
          >
            <div className={details}>
              {asked.length > 1 && (
                <OptionSelect
                  name="sons-reprise-son"
                  label={n.pick}
                  required
                  items={Object.fromEntries(
                    asked.map((s) => [s.masterId, s.label]),
                  )}
                  defaultValue={a.reprise.masterId}
                  onValueChange={(masterId) =>
                    onChange({ ...a, reprise: { ...a.reprise, masterId } })
                  }
                  error={errors["reprise.son"]}
                />
              )}
              <OptionSelect
                name="sons-reprise-element"
                label={t.reprisePick.element}
                required
                items={Object.fromEntries(
                  THIRD_PARTY_ELEMENTS.map((e) => [
                    e,
                    fr.legal.intake.facts.elements[e],
                  ]),
                )}
                defaultValue={a.reprise.element}
                onValueChange={(next) =>
                  isElement(next) &&
                  onChange({ ...a, reprise: { ...a.reprise, element: next } })
                }
              />
              <Field
                name="sons-reprise-work"
                label={t.reprisePick.work}
                required
                value={a.reprise.work}
                onChange={(e) =>
                  onChange({
                    ...a,
                    reprise: { ...a.reprise, work: e.target.value },
                  })
                }
                error={errors["reprise.work"]}
              />
              <Field
                name="sons-reprise-author"
                label={t.reprisePick.author}
                value={a.reprise.author}
                onChange={(e) =>
                  onChange({
                    ...a,
                    reprise: { ...a.reprise, author: e.target.value },
                  })
                }
              />
            </div>
          </YesNoLine>
        )}
        {form.ask.publisher && (
          <YesNoLine
            id="sons-publisher"
            label={n.publisher}
            note={form.cadrage.publisher}
            value={a.publisher.answer}
            error={errors.publisher}
            editable={editable}
            summary={a.publisher.name || null}
            onChange={(answer) =>
              onChange({ ...a, publisher: { ...a.publisher, answer } })
            }
          >
            <div className={details}>
              <Field
                name="sons-publisher-name"
                label={t.publisherName}
                required
                value={a.publisher.name}
                onChange={(e) =>
                  onChange({
                    ...a,
                    publisher: { ...a.publisher, name: e.target.value },
                  })
                }
                error={errors["publisher.name"]}
              />
            </div>
          </YesNoLine>
        )}
        {form.ask.agreements && (
          <YesNoLine
            id="sons-agreements"
            label={t.agreements}
            note={form.cadrage.agreements}
            value={a.agreements.answer}
            error={errors.agreements}
            editable={editable}
            summary={
              a.agreements.party && type
                ? t.agreementWith(type, a.agreements.party)
                : null
            }
            onChange={(answer) =>
              onChange({ ...a, agreements: { ...a.agreements, answer } })
            }
          >
            <div className={details}>
              <Field
                name="sons-agreements-party"
                label={t.agreementParty}
                required
                value={a.agreements.party}
                onChange={(e) =>
                  onChange({
                    ...a,
                    agreements: { ...a.agreements, party: e.target.value },
                  })
                }
                error={errors["agreements.party"]}
              />
              <OptionSelect
                name="sons-agreements-type"
                label={t.agreementType}
                required
                items={Object.fromEntries(
                  CONTRACT_TYPES.map((c) => [c, fr.contracts.types[c]]),
                )}
                defaultValue={a.agreements.type}
                onValueChange={(next) =>
                  isContractType(next) &&
                  onChange({
                    ...a,
                    agreements: { ...a.agreements, type: next },
                  })
                }
                error={errors["agreements.type"]}
              />
            </div>
          </YesNoLine>
        )}
      </YesNoLines>
    </StepSection>
  );
}
