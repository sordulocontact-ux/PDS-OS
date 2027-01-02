// Which rounds still need an engineer, and which keep theirs. One title's
// approved mix never freezes the engineer of the others (PDS Mic user test of
// 01/01/2027). Pure; the DG's SQL twin is direction_set_master_person.

export type Round = "mix" | "mastering";

export type RoundVersion = {
  masterId: string;
  stage: string;
  // An existing mix declared: nobody's work as engineer.
  declared: boolean;
};

/** `titles`: the titles in the count; `approved`: their approved versions. */
export function roundLock(
  round: Round,
  titles: Array<{ id: string; masterFinal: boolean }>,
  approved: RoundVersion[],
  designated: boolean,
) {
  const versions = approved.filter((v) => v.stage === round);
  const needed =
    titles.length === 0 ||
    titles.some(
      (t) => !t.masterFinal && !versions.some((v) => v.masterId === t.id),
    );
  return {
    needed,
    locked: !needed || (designated && versions.some((v) => !v.declared)),
  };
}
