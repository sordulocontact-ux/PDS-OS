// La Planche of the Marketing (proto briefs-moins-algo.html, « Planche 3 »,
// Sacha 04/12/2026): the rétroplanning, its eight types of action, its panel.
// The board's own words are lib/i18n/fr/planche.ts.

import { planche } from "@/lib/i18n/fr/planche";
import type { PlancheType } from "@/lib/marketing/planche/types";

export const marketingPlanche = {
  ...planche,
  title: "Rétroplanning",
  board: "Rétroplanning",
  add: "Action",
  // The type of an action: its tile, and the name it starts with.
  types: {
    clip: { label: "Clip, vidéo", name: "Clip" },
    social: { label: "Contenus réseaux", name: "Contenus réseaux" },
    playlist: { label: "Playlisting", name: "Pitch aux playlists" },
    press: { label: "Presse", name: "Relations presse" },
    influence: { label: "Influence", name: "Campagne d'influence" },
    visual: { label: "Pochette, visuel", name: "Pochette" },
    event: { label: "Événement", name: "Live" },
    other: { label: "Autre", name: "" },
  } satisfies Record<PlancheType, { label: string; name: string }>,
  moved: (when: string) => `Déplacée à ${when}`,
  movedFor: (when: string, release: string) =>
    `Déplacée à ${when} pour « ${release} »`,
  toTray: "Placée dans « À dater »",
  // A period moved or stretched (12/12/2026).
  spanned: (span: string) => `Période ${span}`,
  spannedFor: (span: string, release: string) =>
    `Période ${span} pour « ${release} »`,
  undo: "Annuler",
  sheet: {
    newTitle: "Nouvelle action",
    type: "Type",
    name: "Nom",
    nameError: "Nommez l'action.",
    pour: "Pour",
    date: "Date",
    // Its sort (Ibé 09/12/2026): a limit, a day it goes out, days it runs.
    timing: "Sorte",
    start: "Début",
    end: "Fin",
    endEarlier: "Finir un jour plus tôt",
    endLater: "Finir un jour plus tard",
    // A release without a day: the J-n by a day (ActionDates).
    earlier: "Un jour plus tôt",
    later: "Un jour plus tard",
    budget: "Budget estimé (€ HT)",
    save: "Enregistrer",
    cancel: "Annuler",
    remove: "Supprimer",
    keep: "Garder",
    discard: "Retirer",
    source: (quote: string) => `Proposée par PO : « ${quote} »`,
    // The Marketing page, once the Stratégie is validated: its date only
    // (move_marketing_action); the rest changes in a revision of the Brief.
    openAction: "Ouvrir l'action",
    // The « ⋯ » of an action's page (17/12/2026).
    menu: "Actions de l'action",
    changeDate: "Changer la date",
  },
  added: "Action ajoutée.",
  saved: "Action enregistrée.",
  removed: "Action supprimée.",
  discarded: "Proposition retirée.",
};
