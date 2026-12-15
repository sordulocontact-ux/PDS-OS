// La Planche (components/ui/planche/): an axis in J-n of a release, one lane
// per release, « À dater » for what has no day. The Brief de sortie writes
// its actions on it, the Marketing page follows them, the Brief de cadrage
// places its deadlines (Sacha 04/12/2026). The words every board shares;
// each domain names its board and its kinds.

const jn = (days: number) =>
  days === 0 ? "J" : days < 0 ? `J${days}` : `J+${days}`;

const MONTHS = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];
// « 1er déc. », « 20 déc. » from an ISO day.
const dayMonth = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return { d: d === 1 ? "1er" : String(d), m: MONTHS[(m ?? 1) - 1] ?? "" };
};

// The sort of a card (12/12/2026): said by its shape on the frieze, in words
// in the list and to a screen reader.
const timingWord = {
  deadline: "échéance",
  launch: "lancement",
  period: "période",
} as const;

export const planche = {
  toDate: "À dater",
  toDateRead: (names: string) => `À dater : ${names}`,
  jn,
  // « J-12 · mar. 24/11 »: the day a card falls on, computed by the code.
  when: (offset: number, day: string | null) =>
    day ? `${jn(offset)} · ${day}` : jn(offset),
  // A period on a card: « J-14 → J-4 ».
  spanJn: (from: number, to: number) => `${jn(from)} → ${jn(to)}`,
  // A period in words: « du 10 au 20 déc. », « du 28 nov. au 4 déc. »;
  // without its release's day, « de J-14 à J-4 ».
  span: (from: string, to: string) => {
    const a = dayMonth(from);
    const b = dayMonth(to);
    return from.slice(0, 7) === to.slice(0, 7)
      ? `du ${a.d} au ${b.d} ${b.m}`
      : `du ${a.d} ${a.m} au ${b.d} ${b.m}`;
  },
  spanJnWords: (from: number, to: number) => `de ${jn(from)} à ${jn(to)}`,
  timing: {
    deadline: "Échéance",
    launch: "Lancement",
    period: "Période",
  },
  timingWord,
  // « échéance J-7 · sam. 28/11 »: a line of the list, a card read aloud.
  timed: (kind: keyof typeof timingWord, when: string) =>
    `${timingWord[kind]} ${when}`,
  // The three signs, under the frieze, when its cards have a sort.
  legend: "Sortes d'actions",
  // The grips of a period, at its two ends (mouse and pen).
  stretchStart: "Étirer le début",
  stretchEnd: "Étirer la fin",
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
