/** Facts PO reads about the lists of the Réseau (network_lists tool). */
export const assistantReadNetwork = {
  noLists: "Aucune liste du Réseau lisible par l'utilisateur.",
  listNotFound: (name: string) =>
    `Aucune liste ne s'appelle « ${name} » (ou plusieurs s'en approchent) : voici les listes lisibles.`,
  contactNotFound: (name: string) =>
    `Aucun contact du Réseau ne correspond à « ${name} » de façon sûre.`,
  notInAnyList: (name: string) => `${name} n'est dans aucune liste.`,
  count: (n: number) =>
    n === 1 ? "1 liste lisible." : `${n} listes lisibles.`,
  // Counts come from the code (countNetworkListReplies), never from PO.
  list: (
    name: string,
    state: string,
    owner: string,
    total: number,
    toContact: number,
    contacted: number,
    replied: number,
  ) =>
    `Liste « ${name} » (${state}${owner ? `, par ${owner}` : ""}) : ${total === 1 ? "1 personne" : `${total} personnes`}, dont ${toContact} à contacter, ${contacted} contactées sans réponse, ${replied} ont répondu.`,
  filtered: (reply: string, n: number) =>
    n === 0
      ? `Personne n'est « ${reply} » dans cette liste.`
      : `${n === 1 ? "1 personne" : `${n} personnes`} « ${reply} » :`,
  person: (
    name: string,
    reply: string,
    by: string | null,
    day: string | null,
  ) =>
    `${name} : ${reply}${by ? `, contactée par ${by}` : ""}${day ? ` le ${day}` : ""}.`,
  inList: (list: string, person: string) => `Dans « ${list} » : ${person}`,
};
