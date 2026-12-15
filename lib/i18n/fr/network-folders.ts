import type { ArtistStatus } from "@/lib/network/categories";
import type { NetworkFamilyId } from "@/lib/network/families";
import type { NetworkListIcon } from "@/lib/network/list-look";
import type { NetworkRole } from "@/lib/network/types";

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
  // The categories: the families of métiers (Ibé, 09/12/2026).
  families: {
    artists: "Artistes",
    music: "Création musicale",
    image: "Image",
    media: "Médias et influence",
    business: "Business et juridique",
    structures: "Structures",
    other: "Autres",
  } satisfies Record<NetworkFamilyId, string>,
  // A family's filter once open: « Tous », then a métier or a status.
  filter: {
    all: "Tous",
    allMetiers: "Tous les métiers",
    metierLabel: "Métier",
    statusLabel: "Statut des artistes",
    status: { spotted: "Repérés", signed: "Signés" } satisfies Record<
      ArtistStatus,
      string
    >,
  },
  // A métier in the plural, the name of the filter's choice and of a list
  // made from it.
  roles: {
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
  } satisfies Record<NetworkRole, string>,
  // The picture or icon of a list (Ibé, 09/12/2026).
  look: {
    action: "Changer l'image",
    title: "Image de la liste",
    submit: "Enregistrer",
    done: "Image enregistrée",
    iconsLabel: "Icône ou image",
    defaultIcon: "Icône par défaut",
    image: "Image",
    unreadable: "Cette image ne peut pas être lue.",
    failed: "L'image n'a pas pu être enregistrée. Réessayez.",
    icons: {
      star: "Étoile",
      heart: "Cœur",
      microphone: "Micro",
      camera: "Appareil photo",
      film: "Film",
      rocket: "Fusée",
      bolt: "Éclair",
      handshake: "Poignée de main",
      bookmark: "Signet",
      sparkle: "Étincelle",
      tag: "Étiquette",
    } satisfies Record<NetworkListIcon, string>,
  },
  searchAll: "Rechercher dans tout le Réseau",
  addAll: "Tout ajouter à une liste",
} as const;
