// La Planche (components/ui/planche/): an axis in J-n of a release, one lane
// per release, « À dater » for what has no day. The Brief de sortie writes
// its actions on it, the Marketing page follows them, the Brief de cadrage
// places its deadlines (Sacha 04/12/2026). The words every board shares;
// each domain names its board and its kinds.

const jn = (days: number) =>
  days === 0 ? "J" : days < 0 ? `J${days}` : `J+${days}`;

export const planche = {
  toDate: "À dater",
  toDateRead: (names: string) => `À dater : ${names}`,
  jn,
  // « J-12 · mar. 24/11 »: the day a card falls on, computed by the code.
  when: (offset: number, day: string | null) =>
    day ? `${jn(offset)} · ${day}` : jn(offset),
  // Read by a screen reader on each card.
  cardLabel: (
    name: string,
    type: string,
    when: string,
    state?: string | null,
  ) => [name, type, when, state].filter(Boolean).join(", "),
  undated: "à dater",
  draft: "en cours de création",
  proposal: "proposée par PO, à garder ou retirer",
  done: "terminée",
  today: "Aujourd'hui",
  zoom: {
    fit: "Ajuster",
  },
  // The axis of the days: its gesture (the zoom), said once.
  axis: "Axe des jours : glisser vers la droite pour agrandir, vers la gauche pour réduire ; double-clic pour la vue entière",
  // « Planning » (the frieze) or « Liste » (by dates), kept in ?vue=.
  views: {
    label: "Affichage",
    planning: "Planning",
    list: "Liste",
  },
  undo: "Annuler",
};
