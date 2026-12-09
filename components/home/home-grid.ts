// The home's grid (Sacha 02/12/2026, proto « Accueil par rôle », v2 in four
// columns): three columns of work, « À venir » down the fourth; two columns
// on a tablet, one on a phone. Shared by the feed and its skeleton.
export const HOME_GRID = "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4";

// « Maintenant »: two columns beside « Aussi à vous », three without it.
export const HOME_LEAD = {
  withAlso: "md:col-span-2",
  alone: "md:col-span-2 xl:col-span-3",
};

// « À venir »: the fourth column, the height of the first two rows.
export const HOME_SIDE = "xl:col-start-4 xl:row-span-2 xl:row-start-1";
