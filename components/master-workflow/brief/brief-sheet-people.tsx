"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { PickList } from "@/components/ui/pick-list";
import { masterBrief } from "@/lib/i18n/fr/master-brief";

import { BriefPersonSelect } from "./brief-person-select";
import { BRIEF_FIELDS } from "./brief-fields";
import type { BriefFactsProps } from "./brief-facts";
import { useBriefTried } from "./brief-tried";
import { EngineerPickList } from "./engineer-pick-list";
import { SAME_ENGINEER, useBriefPeople } from "./use-brief-people";

const fr = { masterBrief };

const t = fr.masterBrief;

const VALIDATOR_FIELD = "brief-field-validator";

/**
 * « Personnes » of the Brief (Ibé, 02/11/2026: the people come first): the
 * engineer of the mix, the engineer of the mastering — « Le même que le
 * mix » is the first choice of its menu —, who validates the versions. Each
 * is a selector already in sight (`BriefPersonSelect`) whose menu holds the
 * list to search and choose from (`EngineerPickList`, where an engineer is
 * also added to the Réseau); a choice is saved at once. The DG changes them
 * too (corrections, `peopleEditor`); a validated round keeps its engineer.
 */
export function BriefSheetPeople(props: BriefFactsProps) {
  const { brief, canEdit, peopleEditor, validatedRounds } = props;
  const people = useBriefPeople(props);
  const [tried] = useBriefTried();
  const { mix, mastering, validator, sameAsMix } = people;
  // « Le même que le mix » answers the mastering (briefMissing's rule).
  const masteringMissing = !sameAsMix && !mastering;
  // An in-house engineer has no link (a member: no link, no invoice).
  const viaLink = (contactId: string | null) =>
    contactId ? t.cards.viaLink : "";
  const editable = (field: "mix" | "mastering") =>
    Boolean(peopleEditor) && !validatedRounds[field];
  const engineerList = (
    field: "mix" | "mastering",
    selected: string | null,
    hold: (on: boolean) => void,
  ) => (
    <EngineerPickList
      engineers={props.engineers}
      others={props.others}
      members={props.members}
      selectedId={selected}
      canAddContact={props.canAddContact}
      sameAs={
        field === "mastering" && mix
          ? { id: SAME_ENGINEER, name: mix.name }
          : null
      }
      onChoose={field === "mix" ? people.chooseMix : people.chooseMastering}
      onCreating={hold}
    />
  );
  const mixError = tried && !mix ? t.required.mix : null;
  const masteringError =
    tried && masteringMissing ? t.required.mastering : null;
  return (
    <>
      <SettingsRow
        label={t.fields.mix}
        htmlFor={BRIEF_FIELDS.mix}
        description={t.rows.mix.help}
        required={canEdit}
        error={mixError}
        errorId={`${BRIEF_FIELDS.mix}-error`}
      >
        <BriefPersonSelect
          id={BRIEF_FIELDS.mix}
          value={
            mix?.name
              ? {
                  name: mix.name,
                  sub: `${sameAsMix ? t.cards.mixesAndMasters : t.cards.mixes}${viaLink(brief.mixContactId)}`,
                }
              : null
          }
          placeholder={t.rows.mix.pick}
          invalid={Boolean(mixError)}
          describedBy={mixError ? `${BRIEF_FIELDS.mix}-error` : undefined}
          readOnly={!editable("mix")}
        >
          {(hold) => engineerList("mix", people.mixKey, hold)}
        </BriefPersonSelect>
      </SettingsRow>
      <SettingsRow
        label={t.fields.mastering}
        htmlFor={BRIEF_FIELDS.mastering}
        description={t.rows.mastering.help}
        required={canEdit}
        error={masteringError}
        errorId={`${BRIEF_FIELDS.mastering}-error`}
      >
        <BriefPersonSelect
          id={BRIEF_FIELDS.mastering}
          value={
            sameAsMix
              ? mix?.name
                ? { name: mix.name, sub: t.rows.sameAsMix }
                : { name: t.rows.sameAsMix, sub: "" }
              : mastering?.name
                ? {
                    name: mastering.name,
                    sub: `${t.cards.masters}${viaLink(brief.masteringContactId)}`,
                  }
                : null
          }
          placeholder={t.rows.mastering.pick}
          invalid={Boolean(masteringError)}
          describedBy={
            masteringError ? `${BRIEF_FIELDS.mastering}-error` : undefined
          }
          readOnly={!editable("mastering")}
        >
          {(hold) =>
            engineerList(
              "mastering",
              sameAsMix && !people.masteringKey
                ? SAME_ENGINEER
                : people.masteringKey,
              hold,
            )
          }
        </BriefPersonSelect>
      </SettingsRow>
      <SettingsRow
        label={t.cards.validates}
        htmlFor={VALIDATOR_FIELD}
        description={t.rows.validator.help}
      >
        <BriefPersonSelect
          id={VALIDATOR_FIELD}
          value={validator ? { name: validator.name, sub: "" } : null}
          placeholder={t.rows.validator.pick}
          readOnly={!peopleEditor}
        >
          {() => (
            <PickList
              groups={[
                {
                  label: t.picker.team,
                  options: props.validators.map((v) => ({
                    id: v.personId,
                    label: v.name,
                    avatar: { pictureUrl: null },
                  })),
                },
              ]}
              selectedId={brief.validatorPersonId}
              done={t.changed}
              onChoose={people.chooseValidator}
            />
          )}
        </BriefPersonSelect>
      </SettingsRow>
    </>
  );
}
