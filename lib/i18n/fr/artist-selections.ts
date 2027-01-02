// The artists chosen in the form of a collective project, and the list they
// come from (lib/record-lists; the selections of artists until 31/12/2026).
export const artistSelections = {
  artistCount: (count: number) =>
    count === 0
      ? "Aucun artiste"
      : count === 1
        ? "1 artiste"
        : `${count} artistes`,
  // Who made the list.
  holder: (holder: string) => `Par ${holder}`,
  // The artists chosen in a form (the guests of a collective).
  picker: {
    legend: "Artistes",
    label: "Chercher un artiste",
    placeholder: "Nom de l'artiste",
    chosen: "Artistes choisis",
    remove: (name: string) => `Retirer ${name}`,
    // The legend with how many are chosen: « Artistes · 3 ».
    counted: (legend: string, count: number) => `${legend} · ${count}`,
    // The typed name is one already chosen, or kept out of the field.
    alreadyChosen: (name: string) => `${name} est déjà choisi.`,
    alreadyInSelection: (name: string) => `${name} est déjà dans la liste.`,
    create: "Créer un artiste",
    createNamed: (query: string) => `Créer l'artiste « ${query} »`,
    noResult: (query: string) => `Aucun artiste ne correspond à « ${query} ».`,
    allSelected: "Tous les artistes du Catalogue sont déjà choisis.",
  },
} as const;
