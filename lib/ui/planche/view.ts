// « Planning » or « Liste » for the rétroplanning (Sacha 04/12/2026), kept in
// the address as the app keeps its views (?vue=, like the Finance Planning's
// « Mois / Liste »). Absent: the screen's default. Pure, import-free.

export type BoardView = "planning" | "list";

export const VIEW_PARAM = "vue";

/** The view asked in the address (?vue=liste / ?vue=planning), else none. */
export function boardViewOf(param: unknown): BoardView | null {
  const value = Array.isArray(param) ? param[0] : param;
  return value === "liste" ? "list" : value === "planning" ? "planning" : null;
}

/** The address value of a view. */
export const viewParam = (view: BoardView) =>
  view === "list" ? "liste" : "planning";
