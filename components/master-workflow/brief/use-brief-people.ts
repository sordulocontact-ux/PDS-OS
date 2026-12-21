"use client";

import { useState } from "react";

import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { setMasterPerson } from "@/lib/master-workflow/people-actions";
import type { WriteResult } from "@/lib/utils/write-result";

import { engineerOf, type BriefFactsProps } from "./brief-facts";

/** The mastering list's first option: « Le même que le mix ». */
export const SAME_ENGINEER = "same-as-mix";

/**
 * The people of the Brief and their changes: the owner writes them in the
 * Brief, the DG corrects them (`peopleEditor`). « Le même que le mix » is an
 * option of the mastering list; it is shown at once and back if the saving
 * fails (Ibé, 02/11/2026). Choosing an engineer for the mastering leaves
 * « le même ».
 */
export function useBriefPeople(props: BriefFactsProps) {
  const { brief, projectId, peopleEditor } = props;
  const direction = peopleEditor === "direction";
  const [sameShown, setSameShown] = useState<{
    base: boolean;
    value: boolean;
  } | null>(null);
  const same =
    sameShown && sameShown.base === brief.masteringSameEngineer
      ? sameShown.value
      : brief.masteringSameEngineer;
  // The same engineer chosen twice is « le même » all the same (audit of
  // 29/11/2026, 24).
  const mixKey =
    brief.mixContactId ??
    (brief.mixPersonId ? `person:${brief.mixPersonId}` : null);
  const masteringKey =
    brief.masteringContactId ??
    (brief.masteringPersonId ? `person:${brief.masteringPersonId}` : null);
  const sameAsMix = same || (mixKey !== null && mixKey === masteringKey);

  const showSame = (value: boolean) =>
    setSameShown({ base: brief.masteringSameEngineer, value });
  const saveSame = async (value: boolean): Promise<WriteResult> => {
    showSame(value);
    const result = direction
      ? await setMasterPerson(projectId, "same", value ? "yes" : "no")
      : await saveBriefFact(projectId, { masteringSame: value });
    if (!result.ok) setSameShown(null);
    return result;
  };

  const chooseMix = (id: string) => {
    const person = id.startsWith("person:");
    if (direction)
      return setMasterPerson(projectId, "mix", person ? id : `contact:${id}`);
    return saveBriefFact(
      projectId,
      person
        ? { mixPersonId: id.slice("person:".length) }
        : { mixContactId: id },
    );
  };
  const chooseMastering = async (id: string): Promise<WriteResult> => {
    if (id === SAME_ENGINEER) return saveSame(true);
    const person = id.startsWith("person:");
    const leaveSame = brief.masteringSameEngineer;
    if (leaveSame) showSame(false);
    let result: WriteResult;
    if (direction) {
      const left = leaveSame
        ? await setMasterPerson(projectId, "same", "no")
        : null;
      result =
        left && !left.ok
          ? left
          : await setMasterPerson(
              projectId,
              "mastering",
              person ? id : `contact:${id}`,
            );
    } else {
      result = await saveBriefFact(projectId, {
        ...(leaveSame ? { masteringSame: false } : {}),
        ...(person
          ? { masteringPersonId: id.slice("person:".length) }
          : { masteringContactId: id }),
      });
    }
    if (!result.ok && leaveSame) setSameShown(null);
    return result;
  };
  const chooseValidator = (id: string) =>
    direction
      ? setMasterPerson(projectId, "validator", id)
      : saveBriefFact(projectId, { validatorPersonId: id });

  return {
    mix: engineerOf(props, brief.mixContactId, brief.mixPersonId),
    mastering: engineerOf(
      props,
      brief.masteringContactId,
      brief.masteringPersonId,
    ),
    validator: props.validators.find(
      (v) => v.personId === brief.validatorPersonId,
    ),
    mixKey,
    masteringKey,
    sameAsMix,
    chooseMix,
    chooseMastering,
    chooseValidator,
  };
}
