import type { NetworkCategoryId } from "@/lib/network/categories";

/** Réseau › « Dossiers »: the entry by lists and categories (Ibé, 30/11/2026). */
export const networkFolders = {
  // The two ways to see the Réseau, switched by a button (Sacha, 09/12/2026).
  view: { label: "Affichage du Réseau", folders: "Dossiers", table: "Tableau" },
  lists: {
    title: "Listes",
    all: "Toutes les listes",
    // The lists' own page.
    pageTitle: "Listes",
    nobody: "Aucune personne",
    people: (n: number) => (n === 1 ? "1 personne" : `${n} personnes`),
    toContact: (n: number) => `${n} à contacter`,
    replied: (replied: number, total: number) =>
      `${replied} sur ${total} ont répondu`,
    newList: "Nouvelle liste",
  },
  categories: {
    title: "Catégories",
    count: (n: number) => (n === 1 ? "1 contact" : `${n} contacts`),
  },
  // The tile of each category: a métier in the plural, plus the two made ones.
  names: {
    artist: "Artistes",
    beatmaker: "Beatmakers",
    musician: "Musicien·nes",
    songwriter: "Auteur·rices-compositeur·rices",
    engineer: "Ingénieurs du son",
    producer: "Réalisateur·rices",
    art_director: "Directeur·rices artistiques",
    videographer: "Vidéastes",
    photographer: "Photographes",
    designer: "Graphistes",
    lawyer: "Avocat·es",
    journalist: "Journalistes",
    influencer: "Influenceur·ses",
    manager: "Managers",
    label: "Labels",
    studio: "Studios",
    agency: "Agences",
    production_company: "Sociétés de production",
    publisher: "Éditeurs",
    distributor: "Distributeurs",
    media: "Médias",
    company: "Entreprises",
    other: "Autres",
    spotted: "Artistes repérés",
  } satisfies Record<NetworkCategoryId, string>,
  searchAll: "Rechercher dans tout le Réseau",
  addAll: "Tout ajouter à une liste",
} as const;
