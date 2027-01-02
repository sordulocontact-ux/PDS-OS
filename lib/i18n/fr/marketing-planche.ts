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
  },
  // The head of an action's page (proto « Marketing d'un PDS Mic » v6).
  head: {
    undated: "À dater",
    period: (from: string, to: string) => `${from} – ${to}`,
    changeDate: (date: string) => `${date}, changer la date`,
    late: (date: string) => `En retard, ${date}`,
    owner: (name: string) => `Responsable : ${name}`,
    remove: "Retirer du plan",
    removed: (name: string) => `Action « ${name} » retirée`,
  },
  // The Marketing page of a collective (PDS Mic, proto v6, 30/12/2026): an
  // action added after the validation, for the whole show or for a title.
  collective: {
    addCommon: "Ajouter une action commune",
    push: "Pousser un titre",
    // What a title may be pushed with, also the name its action takes.
    pushTypes: {
      clip: "Clip",
      influence: "Influenceurs",
      press: "Presse",
      event: "Live",
      other: "Autre",
    },
    submit: "Ajouter",
    missing: "Il manque 1 champ.",
    added: (name: string) => `${name} ajouté`,
    addedTo: (name: string, title: string) => `${name} ajouté à « ${title} »`,
    errors: {
      invalid_input: "Saisie invalide.",
      not_the_project_owner:
        "Seul le responsable du projet peut modifier ses actions.",
      project_not_found: "Projet introuvable.",
      project_archived: "Le projet est archivé.",
      strategy_not_validated: "La Stratégie n'est pas validée.",
      title_not_found: "Ce titre ne fait plus partie du projet.",
      title_abandoned: "Ce titre est abandonné.",
      action_not_found: "Cette action n'existe plus.",
      action_started: "L'action a commencé, elle ne peut plus être retirée.",
    },
  },
  added: "Action ajoutée.",
  saved: "Action enregistrée.",
  removed: "Action supprimée.",
  discarded: "Proposition retirée.",
};
