"use client";

import { useState } from "react";

import { YesNoLine, YesNoLines } from "@/components/legal/sons/yes-no-line";
import type { FactSource } from "@/components/ui/fact-row";
import { PickList } from "@/components/ui/pick-list";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { BriefDesignation } from "@/lib/master-workflow/brief-rules";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { setMasterPerson } from "@/lib/master-workflow/people-actions";
import type {
  BriefPerson,
  MasterBrief,
  UsualRates,
} from "@/lib/master-workflow/brief-types";
import type {
  NetworkEngineer,
  NetworkOther,
} from "@/lib/master-workflow/types";
import type { UsualRevisions } from "@/lib/master-workflow/usual-revisions";

import { EngineerPickList } from "./engineer-pick-list";
import { BRIEF_FIELDS } from "./brief-fields";
import { useBriefTried } from "./brief-tried";
import { BriefPersonCard } from "./cards/brief-person-card";

const fr = { masterBrief };

const t = fr.masterBrief;

export type BriefFactsProps = {
  projectId: string;
  canEdit: boolean;
  // Who changes the people: the owner, or the DG (corrections).
  peopleEditor: "owner" | "direction" | null;
  validatedRounds: { mix: boolean; mastering: boolean };
  canSeeBudget: boolean;
  brief: MasterBrief;
  engineers: NetworkEngineer[];
  others: NetworkOther[];
  members: BriefPerson[];
  canAddContact: boolean;
  validators: BriefPerson[];
  designations: {
    mix: BriefDesignation | null;
    mastering: BriefDesignation | null;
    validator: BriefDesignation | null;
  };
  changedBy: Partial<Record<string, string>>;
  usualRevisions: UsualRevisions | null;
  // Each engineer's usual rates (Réseau), for those who see the budget.
  usualRates: Record<string, UsualRates>;
};

/** Where a designation comes from, in the card's ⓘ (rule 22). */
const infoOf = (source: FactSource | null): string | null =>
  source === null
    ? null
    : typeof source === "string"
      ? source
      : `${source.from} · « ${source.quote} »`;

/** Where a designation comes from, as the row says it (rule 22). */
function sourceOf(
  d: BriefDesignation | null,
  female = false,
): FactSource | null {
  if (!d) return t.sources.nobody;
  const from = female ? t.sources.framingFemale : t.sources.framing;
  if (d.kind === "framing")
    return d.quote
      ? { quote: d.quote, from: d.label ? `${from} · ${d.label}` : from }
      : from;
  return d.kind === "credited"
    ? t.sources.credited
    : d.kind === "owner"
      ? t.sources.owner
      : // Chosen here: the Brief does not cite itself (Ibé 02/11/2026,
        // « beaucoup de bruit pour rien »); « Modifié par » says who.
        null;
}

/** A contact of the Réseau, or a member of PDS (in-house engineer). */
export function engineerOf(
  props: Pick<BriefFactsProps, "engineers" | "others" | "members">,
  id: string | null,
  personId: string | null = null,
) {
  return (
    props.engineers.find((e) => e.id === id) ??
    props.others.find((o) => o.id === id) ??
    (personId
      ? { name: props.members.find((m) => m.personId === personId)?.name ?? "" }
      : null)
  );
}

/**
 * « Personnes » of the Brief du master (Ibé, 02/11/2026: the people come
 * first, as soon as the Master opens; audit du 04/12/2026, M-G1: a person
 * = a card): the mix engineer (« Mixe et masterise » when the same one
 * masters), the mastering engineer when another one, who validates the
 * versions, each a card that opens on the list to choose from
 * (`EngineerPickList`, or added to the Réseau there); then « Même
 * ingénieur pour le mastering » as a Oui / Non line. Each change is saved
 * at once. The DG changes them too (corrections, `peopleEditor`).
 */
export function BriefPeople(props: BriefFactsProps) {
  const { brief, projectId, peopleEditor, validatedRounds } = props;
  const direction = peopleEditor === "direction";
  // « Enregistrer le Brief » refused: what is missing in red (BriefRecord).
  const [tried] = useBriefTried();
  const [opened, setOpened] = useState<
    "mix" | "mastering" | "validator" | null
  >(null);
  const openFor = (key: "mix" | "mastering" | "validator") => (open: boolean) =>
    setOpened(open ? key : null);
  // « Oui, il masterise aussi » hides the mastering engineer at once, back
  // if the saving fails (Ibé, 02/11/2026).
  const [sameShown, setSameShown] = useState<{
    base: boolean;
    value: boolean;
  } | null>(null);
  const same =
    sameShown && sameShown.base === brief.masteringSameEngineer
      ? sameShown.value
      : brief.masteringSameEngineer;
  // The same engineer chosen twice is « Oui » all the same (audit of
  // 29/11/2026, 24).
  const mixKey =
    brief.mixContactId ??
    (brief.mixPersonId ? `person:${brief.mixPersonId}` : null);
  const masteringKey =
    brief.masteringContactId ??
    (brief.masteringPersonId ? `person:${brief.masteringPersonId}` : null);
  const sameShownAs = same || (mixKey !== null && mixKey === masteringKey);
  const saveSame = async (value: boolean) => {
    setSameShown({ base: brief.masteringSameEngineer, value });
    const result = direction
      ? await setMasterPerson(projectId, "same", value ? "yes" : "no")
      : await saveBriefFact(projectId, { masteringSame: value });
    if (!result.ok) setSameShown(null);
    return result;
  };
  const chooseEngineer = (field: "mix" | "mastering", id: string) => {
    const person = id.startsWith("person:");
    if (direction)
      return setMasterPerson(projectId, field, person ? id : `contact:${id}`);
    const personId = id.slice("person:".length);
    return saveBriefFact(
      projectId,
      field === "mix"
        ? person
          ? { mixPersonId: personId }
          : { mixContactId: id }
        : person
          ? { masteringPersonId: personId }
          : { masteringContactId: id },
    );
  };
  const chooseValidator = (id: string) =>
    direction
      ? setMasterPerson(projectId, "validator", id)
      : saveBriefFact(projectId, { validatorPersonId: id });
  const picker = (field: "mix" | "mastering", selected: string | null) =>
    peopleEditor && !validatedRounds[field] ? (
      <EngineerPickList
        engineers={props.engineers}
        others={props.others}
        members={props.members}
        selectedId={selected}
        canAddContact={props.canAddContact}
        onChoose={(id) => chooseEngineer(field, id)}
      />
    ) : null;
  const mix = engineerOf(props, brief.mixContactId, brief.mixPersonId);
  const mastering = engineerOf(
    props,
    brief.masteringContactId,
    brief.masteringPersonId,
  );
  const validator = props.validators.find(
    (v) => v.personId === brief.validatorPersonId,
  );
  // An in-house engineer has no link (a member: no link, no invoice).
  const viaLink = (contactId: string | null) =>
    contactId ? t.cards.viaLink : "";
  return (
    <div className="flex flex-col gap-3">
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
          <BriefPersonCard
            id={BRIEF_FIELDS.mix}
            label={t.fields.mix}
            name={mix?.name || null}
            sub={`${sameShownAs ? t.cards.mixesAndMasters : t.cards.mixes}${viaLink(brief.mixContactId)}`}
            info={mix ? infoOf(sourceOf(props.designations.mix)) : null}
            slot={t.cards.chooseMix}
            error={tried && !mix ? t.required.mix : null}
            open={opened === "mix"}
            onOpen={openFor("mix")}
            picker={picker("mix", mixKey)}
          />
          {!sameShownAs && (
            <BriefPersonCard
              id={BRIEF_FIELDS.mastering}
              label={t.fields.mastering}
              name={mastering?.name || null}
              sub={`${t.cards.masters}${viaLink(brief.masteringContactId)}`}
              info={
                mastering
                  ? infoOf(sourceOf(props.designations.mastering))
                  : null
              }
              slot={t.cards.chooseMastering}
              error={tried && !mastering ? t.required.mastering : null}
              open={opened === "mastering"}
              onOpen={openFor("mastering")}
              picker={picker("mastering", masteringKey)}
            />
          )}
          <BriefPersonCard
            label={t.fields.validator}
            name={validator?.name ?? null}
            sub={t.cards.validates}
            info={infoOf(sourceOf(props.designations.validator, true))}
            slot={t.cards.chooseValidator}
            open={opened === "validator"}
            onOpen={openFor("validator")}
            picker={
              peopleEditor ? (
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
                  onChoose={chooseValidator}
                />
              ) : null
            }
          />
        </div>
      </div>
      <YesNoLines>
        <YesNoLine
          id="brief-same-engineer"
          label={t.fields.same}
          value={sameShownAs ? "yes" : "no"}
          editable={Boolean(peopleEditor && !validatedRounds.mastering)}
          onChange={(value) => void saveSame(value === "yes")}
        />
      </YesNoLines>
    </div>
  );
}
