/** The Calendrier of the main navigation, and its bar: the period, today,
 * previous and next. */
export const calendar = {
  // components/ui/calendar-toolbar.tsx
  period: {
    modes: {
      label: "Période",
      week: "Semaine",
      month: "Mois",
    },
    today: "Aujourd'hui",
    previous: {
      week: "Semaine précédente",
      month: "Mois précédent",
    },
    next: {
      week: "Semaine suivante",
      month: "Mois suivant",
    },
  },

  // app/(app)/app/calendar: the dates PDS OS already knows, every project.
  page: {
    title: "Calendrier",
    description:
      "Les dates de tous vos projets : sorties, master, tournages, temps forts, calls et échéances. Chacune s'ouvre là où elle se décide.",
    loadError:
      "Une partie du calendrier n'a pas pu être lue. Rechargez la page.",
    empty: "Aucune date sur cette période.",
    more: (count: number) => (count === 1 ? "1 autre" : `${count} autres`),
    dayEmpty: "Aucune date",
    // Screen readers: the day of a cell, then each item.
    mine: "À vous",
    overdue: "En retard",
  },

  // A call, a studio session or a task of no workflow dragged to another day
  // (or hour): nothing else moves. docs/ARCHITECTURE.md § 8.
  move: {
    // Said to a screen reader after the item: the keyboard's way (Alt and the
    // arrows: a day, or a week).
    hint: "Alt et flèches pour déplacer",
    // The keyboard's move is announced: the item is no longer where it was.
    done: (day: string) => `Déplacé au ${day}`,
    errors: {
      invalid_input: "Cette date ne se déplace pas.",
      past: "Une date ne se déplace pas dans le passé.",
      forbidden: "Vous ne pouvez pas déplacer cette date.",
      not_found: "Cette date n'existe plus. Rechargez la page.",
      closed: "Elle ne peut plus être déplacée.",
      invalid: "Ces horaires ne tiennent pas dans la journée.",
      failed: "Le déplacement n'a pas été enregistré.",
    },
  },

  // Creating from the Calendrier: the page's « Nouveau » and a click on a free
  // day or slot, both opening this choice, then the form of the one picked.
  create: {
    new: "Nouveau",
    // Names the menu opened by a click on the grid.
    menu: "Créer",
    kinds: {
      session: "Session studio",
      call: "Call",
    },
    // Said once saved: the page stays, the date is on its day.
    created: {
      session: "Session créée",
      call: "Call créé",
    },
  },

  // The page's main button and the right-hand column (xl and up).
  side: {
    newCall: "Nouveau call",
    miniMonth: "Mois",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    // The weekday letters of the mini-month, Monday first.
    weekdays: ["L", "M", "M", "J", "V", "S", "D"],
    upcoming: "À venir",
  },

  // What each date is, said the way the app says it (VISION-UX rule 4: the
  // label says what the date means).
  kinds: {
    release: "Sortie",
    projectDue: "Échéance du projet",
    mixV1: "Mix V1 attendu",
    mixFinal: "Mix final attendu",
    mastering: "Mastering attendu",
    masterFinal: "Master final attendu",
    shoot: (deliverable: string) => `Tournage · ${deliverable}`,
    projectShoot: "Tournage",
  },
  // A studio session, by its studio (else its kind).
  session: (what: string) => `Session studio · ${what}`,
  // « Lina Haddad : valider le Mix V1 », on someone else's action.
  someone: (who: string, todo: string) => `${who} : ${todo}`,
} as const;
