import type { IconProps } from "nucleo-sharp-essential";
import type { ComponentType, ReactNode } from "react";

// What the Planche draws (components/ui/planche/planche-board.tsx): one lane
// per release, cards on an axis in J-n of its day. The Brief de sortie writes
// its actions, the Marketing page follows them, the Brief de cadrage places
// its deadlines; the same board for all (Sacha 04/12/2026).

export type BoardLane = {
  key: string;
  name: string;
  // Its release day; null: the cards say J-n only.
  date: string | null;
  // Counted from, not said beside its name (a title pushed: the show's day).
  hideDate?: boolean;
  // Beside its name, in the overdue ink (« 2 en retard »).
  late?: string;
  // Its name leads to its page (the project's Planning).
  href?: string;
  // A gesture beside its name (« + »).
  action?: ReactNode;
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
  // « 1 sur 4 », said after the name and never cut (the name is).
  count?: string;
  // Its kind, a key of the board's `kinds`.
  type: string;
  lane: string;
  // J-n of its lane's release; null: « À dater ».
  offset: number | null;
  // Its sort, said by its shape (12/12/2026): a deadline ends on its day, a
  // launch starts on it, a period runs from `offset` to `end`. Undefined:
  // a card centred on its day (the deadlines of the Cadrage, unchanged).
  timing?: BoardTiming;
  // A period's last day in J-n (null when « À dater »).
  end?: number | null;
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
  // Late: its text in red (computed by the code, never stored).
  state?: { text: string; mine: boolean; late?: boolean } | null;
  done?: boolean;
  // Late: its frame in the overdue ink too.
  lateFrame?: boolean;
  // Said instead of « À dater » when it has a day the axis cannot place (a
  // date without a release day to count from).
  note?: string;
};

/** A card's name with its count. */
export const fullName = (item: Pick<BoardItem, "name" | "count">) =>
  item.count ? `${item.name} · ${item.count}` : item.name;

/** The sort of a card, by its shape (lib/marketing/planche/types.ts). */
export type BoardTiming = "deadline" | "launch" | "period";

/** A day marked across every lane, named above them (« Aujourd'hui »,
 * « Tournage », « Sortie »). */
export type BoardMarker = {
  key: string;
  offset: number;
  label: string;
  tone: "today" | "strong";
};

/** A card's own words for its day, instead of J-n (`mode`: where said). */
export type BoardDayText = (
  item: BoardItem,
  offset: number,
  mode: "compact" | "normal" | "close" | "tray" | "row",
  end: number | null | undefined,
) => string;

/** A move asked: to a lane and a J-n, or to « À dater » (null); a period
 * says its end too (moved as a block, or stretched by one of its ends). */
export type BoardMove = {
  lane: string;
  offset: number | null;
  end?: number | null;
};
