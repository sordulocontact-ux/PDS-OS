// A publisher's part follows the parts of the creators it represents (réunion
// du 21/12/2026: « PDS Édition a autant que Flitzy »; spec PDS of 15/12/2026,
// the Focus example: author 25 %, their publisher 25 %). Code computes it,
// until a person types another one. Only ./units is imported, so node's
// tests run it as is. Client-safe, pure.

import { exactShare, FULL, unitsOf } from "./units";

type Creator = {
  key: number;
  share: string;
  mode: string | null;
  coedition: boolean;
};

/** The part the creators give a publisher, as the field shows it; "" when
 * nothing can be said: a part is missing, or one of them is coedited (nobody
 * said how the two publishers share it). */
export function computedPublisherShare(
  creators: Creator[],
  represents: number[],
): string {
  let sum = 0;
  for (const creator of creators) {
    if (!represents.includes(creator.key)) continue;
    if (creator.mode === "other" && creator.coedition) return "";
    const units = unitsOf(creator.share);
    if (units === null) return "";
    sum += units;
  }
  return sum > 0 && sum <= FULL ? exactShare(sum) : "";
}

/** A publisher's part in the draft: the one typed (or a deal's), else the
 * computed one. An emptied field is computed again. */
export function publisherShareOf(
  draft: { creators: Creator[]; publisherShares: Record<string, string> },
  publisher: { key: string; represents: number[] },
): string {
  return (
    draft.publisherShares[publisher.key] ||
    computedPublisherShare(draft.creators, publisher.represents)
  );
}
