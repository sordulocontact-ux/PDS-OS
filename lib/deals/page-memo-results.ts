// After a gesture on the deal memo written by PDS, the result where it was
// made (VISION-UX rule 7, proto `result()`): « ✓ Deal memo n° 2 envoyé à
// la direction · En attente de la direction : valider le deal memo ». Who
// acts next is known from the page's data (memoStep), never guessed.
// Client-safe.

import type { MemoReplyKind } from "@/lib/deals/memos";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import type { ResultNext } from "@/lib/utils/write-result";

const t = dealMemos.circuit;

/** The memo's gestures say their result in their own place (ResultBanner
 * `at`), apart from the objective's. */
export const MEMO_RESULT_AT = "deal-memo";

/** What the banner says after a gesture: done, then who acts. */
export type MemoSaid = { done: string; next?: ResultNext[] };

/** « En attente de <who> : <todo> », or « À vous : <todo> » for the
 * reader (`who` null). `step`: the deal's name. */
export function memoNext(
  who: string | null,
  todo: string,
  step: string,
): ResultNext {
  return { who: who ?? "", viewer: who === null, viaLink: false, todo, step };
}

/** Who reads the page, against the memo's circuit, and the names it says. */
export type MemoSaidInput = {
  dealName: string;
  negotiator: string | null;
  sender: string | null;
  // The project's owner, else the negotiator: the contract is theirs.
  preparer: string | null;
  prepares: boolean;
  counterpart: string | null;
  nextNumber: number;
  // The reader is the direction, the negotiator, the sender.
  director: boolean;
  negotiates: boolean;
  sends: boolean;
};

export type MemoSaids = {
  toDirection: MemoSaid;
  validated: MemoSaid;
  changes: MemoSaid;
  // After « Confirmer : … » (PO's reading), the fiche « Noter sa
  // réponse », the fiche « Corriger ce que PO a lu ».
  read: Record<MemoReplyKind, MemoSaid>;
  note: Record<MemoReplyKind, MemoSaid>;
  fix: Record<MemoReplyKind, MemoSaid>;
};

/** What each gesture on the memo says after it (proto `advance(…)`). */
export function memoSaids(p: MemoSaidInput): MemoSaids {
  const r = t.page.results;
  const direction = t.page.direction;
  const who = p.counterpart ?? t.page.theirSide;
  const line = (mine: boolean, name: string | null, todo: string) =>
    memoNext(mine ? null : (name ?? direction), todo, p.dealName);
  const send = line(p.sends, p.sender, t.acts.send(who));
  const validated: MemoSaid = { done: r.validated, next: [send] };
  const confirmed: MemoSaid = {
    done: r.confirmed(who),
    next: [line(p.prepares, p.preparer, t.acts.ctr)],
  };
  return {
    toDirection: p.director
      ? validated
      : {
          done: r.toDirection(p.nextNumber),
          next: [memoNext(direction, t.acts.memo, p.dealName)],
        },
    validated,
    changes: { done: r.changes(p.negotiator) },
    read: {
      confirmed,
      changes_requested: {
        done: r.reopened(who),
        next: [line(p.negotiates, p.negotiator, t.acts.recapAgain)],
      },
    },
    note: {
      confirmed,
      changes_requested: { done: r.noted(p.negotiates ? null : p.negotiator) },
    },
    fix: { confirmed, changes_requested: { done: r.fixed } },
  };
}
