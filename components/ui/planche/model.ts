import type { IconProps } from "nucleo-sharp-essential";
import type { ComponentType } from "react";

// What the Planche draws (components/ui/planche/planche-board.tsx): one lane
// per release, cards on an axis in J-n of its day. The Brief de sortie writes
// its actions, the Marketing page follows them, the Brief de cadrage places
// its deadlines; the same board for all (Sacha 04/12/2026).

export type BoardLane = {
  key: string;
  name: string;
  // Its release day; null: the cards say J-n only.
  date: string | null;
};

/** What a kind of card is called and the icon that says it (Nucleo Sharp;
 * no colour per kind, colour is kept for states). */
export type BoardKind = {
  label: string;
  icon: ComponentType<IconProps>;
};

/** Each kind a board knows, by its key (BoardItem.type). */
export type BoardKinds = Record<string, BoardKind>;

export type BoardItem = {
  key: string;
  name: string;
  // Its kind, a key of the board's `kinds`.
  type: string;
  lane: string;
  // J-n of its lane's release; null: « À dater ».
  offset: number | null;
  // May be moved (dragged, the arrows of the keyboard).
  movable: boolean;
  // Being created in the panel, not written yet: dashed.
  draft?: boolean;
  // PO's proposal, to keep or remove.
  proposal?: boolean;
  // The Marketing page: its page, where it stands, done.
  href?: string;
  // Read as the Marketing page's (its state, the larger card) while it
  // opens a panel instead of its page (its owner may move it).
  follow?: boolean;
  state?: { text: string; mine: boolean } | null;
  done?: boolean;
  // Said instead of « À dater » when it has a day the axis cannot place (a
  // date without a release day to count from).
  note?: string;
};

/** A move asked: to a lane and a J-n, or to « À dater » (null). */
export type BoardMove = { lane: string; offset: number | null };
