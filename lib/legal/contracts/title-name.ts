// {{titre.nom}}: the title a person is on. Their participation first, else
// the titles that credit them, else the project's only title. One still
// « à nommer » is missing: it is named, never written under its provisional
// name. Pure.

export type ContractTitle = {
  id: string;
  masterId: string | null;
  // As the project names it (« Titre de Jay (à nommer) »).
  label: string;
  // Null while it is still « à nommer ».
  name: string | null;
  guests: Array<{ artistId: string | null; contactId: string | null }>;
};

export function titleNameOf(
  titles: ContractTitle[],
  person: {
    contactId: string | null;
    artistId: string | null;
    masterIds: string[];
  },
): { name: string | null; unnamed: ContractTitle | null } {
  const invited = titles.filter((title) =>
    title.guests.some(
      (g) =>
        (person.contactId !== null && g.contactId === person.contactId) ||
        (person.artistId !== null && g.artistId === person.artistId),
    ),
  );
  const credited = titles.filter(
    (title) =>
      title.masterId !== null && person.masterIds.includes(title.masterId),
  );
  const theirs = invited.length
    ? invited
    : credited.length
      ? credited
      : titles.length === 1
        ? titles
        : [];
  const unnamed = theirs.find((title) => title.name === null) ?? null;
  return {
    name:
      unnamed || theirs.length === 0
        ? null
        : theirs.map((title) => title.name).join(" et "),
    unnamed,
  };
}
