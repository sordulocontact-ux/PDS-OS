// The Brief de cadrage as the Cadrage's one form (proto
// « cadrage-simple.html » v2, Sacha 04/12/2026): its sections, its lines,
// the reason of each missing one, and the words of its cards — one card per
// fact, a dashed place for what is still to write, the deadlines on the
// Planche (Sacha 04/12/2026: « en planche comme le marketing »). Written
// here, never in components (lib/framing/brief-form.ts builds the model,
// the view only reads it).

import type { BriefFieldKey } from "@/lib/framing/brief-form";

export const framingBrief = {
  sections: {
    project: "Le projet",
    objective: "L'objectif",
    team: "L'équipe",
  },
  labels: {
    project: "Projet",
    titles: "Titres",
    target_date: "Sortie le",
    budget_envelope: "Budget",
    calendar_constraints: "Contraintes",
    deadlines: "Échéances",
    objective: "Objectif",
    success_criteria: "Critère de réussite",
    main_priority: "Priorité",
    needs: "Ce qu'il faut produire",
    owner: "Responsable",
    creative_direction: "Direction créative",
    engineers: "Mix et mastering",
  } satisfies Record<BriefFieldKey, string>,
  // The reason said in red at the send, under the line (docs/DESIGN.md § 4,
  // « Manques à la validation »).
  errors: {
    target_date: "Choisissez la date de sortie.",
    budget_envelope: "Donnez le budget.",
    objective: "Écrivez l'objectif.",
    success_criteria: "Dites à quoi on verra que c'est réussi.",
    success_criteria_shape:
      "Donnez une cible chiffrée, sa mesure et sa période.",
    main_priority: "Dites ce qui prime.",
    needs: "Choisissez ce qu'il faut produire.",
    creative_direction: "Choisissez qui porte la création.",
  } as Partial<Record<BriefFieldKey | "success_criteria_shape", string>>,
  // What a dashed place says it waits for (« + Écrire l'objectif »).
  slot: {
    target_date: "Choisir la date de sortie",
    budget_envelope: "Donner le budget",
    calendar_constraints: "Écrire les contraintes",
    objective: "Écrire l'objectif",
    success_criteria: "Dire à quoi on verra que c'est réussi",
    main_priority: "Dire ce qui prime",
    needs: "Choisir ce qu'il faut produire",
    creative_direction: "Choisir qui porte la création",
    engineers: "Choisir le mix et le mastering",
  } as Partial<Record<BriefFieldKey, string>>,
  // A required line empty, for whoever only reads.
  notProvided: "Non renseigné",
  // A card that opens its editor, for a screen reader.
  editLine: (label: string) => `Modifier : ${label}`,
  // The deadlines on the Planche (components/ui/planche): one lane, the
  // release the Brief says.
  deadlines: {
    title: "Échéances",
    add: "Échéance",
    lane: "Sortie",
    newTitle: "Nouvelle échéance",
    keepsDay:
      "Une échéance garde son jour : ouvrez-la pour la changer ou la retirer.",
    moved: (when: string) => `Déplacée à ${when}`,
    failed: "L'échéance n'a pas pu être déplacée. Réessayez.",
  },
  // How a value reads inside a sentence.
  phrase: {
    // « Néons, single de Mona Lys, »: the format alone (« Musical · Single »
    // → « single »).
    project: (title: string, kind: string, artist: string) => {
      const format = (kind.split(" · ").pop() ?? kind).toLowerCase();
      return artist ? `${title}, ${format} de ${artist},` : `${title},`;
    },
    measure: (target: string, metric: string, period: string) =>
      /^(le|la|les|l'|un|une|ces|ses|\d)/i.test(period)
        ? `${target} ${metric} sur ${period}`
        : `${target} ${metric}, ${period}`,
    and: (items: string[]) =>
      items.length < 2
        ? items.join("")
        : `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`,
    engineers: (mix: string | null, mastering: string | null) =>
      mix && mastering && mix !== mastering
        ? `${mix} (mix), ${mastering} (mastering)`
        : mix && !mastering
          ? `${mix} (mix)`
          : !mix && mastering
            ? `${mastering} (mastering)`
            : (mix ?? ""),
    // Each need preset with its article (« un clip, une cover »).
    needs: {
      clip: "un clip",
      social_content: "des contenus réseaux",
      cover_visual_identity: "une cover",
      photoshoot: "un shooting photo",
      press_relations: "des relations presse",
      influence_campaign: "une campagne d'influence",
      playlisting: "du playlisting",
      marketing_campaign: "une campagne marketing",
      live_showcase: "un live",
      event: "un événement",
    } as Record<string, string>,
  },
  // Where a value comes from, said at the click (never on the line).
  sources: {
    call: (title: string | null, quote: string) =>
      `${title ?? "Échange de cadrage"} : « ${quote} »`,
    notes: (quote: string) => `Vos notes : « ${quote} »`,
    voice: (author: string | null, quote: string) =>
      `${author ? `Dicté par ${author}` : "Dicté"} : « ${quote} »`,
    record: (label: string, quote: string | null) =>
      quote ? `${label} : « ${quote} »` : label,
    creation: "Création du projet",
    catalog: "Catalogue",
    team: "Équipe du projet",
  },
  // The editors (one opened at a time, under its word).
  edit: {
    save: "Enregistrer",
    cancel: "Annuler",
    remove: "Retirer",
    amount: "Montant",
    eurosHt: "€ HT",
    measure: { target: "Cible", metric: "Mesure", period: "Période" },
    measureErrors: {
      target: "Donnez une cible chiffrée.",
      metric: "Dites ce qui se mesure.",
      period: "Dites sur quelle période.",
    },
    addMeasure: "Ajouter une mesure",
    other: "Autre",
    otherPlaceholder: "Autre chose à produire",
    mix: "Mix",
    mastering: "Mastering",
    addDeadline: "Ajouter une échéance",
    close: "Fermer",
    saved: "Enregistré",
    failed: "L'enregistrement a échoué. Réessayez.",
  },
  // « Dicter ou coller » (proto): PO reads the notes and fills only the
  // empty lines, each with the words it comes from.
  notes: {
    open: "Dicter ou coller",
    label: "Vos notes",
    fill: "Remplir le Brief",
    filling: "Lecture…",
    close: "Annuler",
    empty: "Écrivez ou dictez vos notes.",
    filled: (n: number) =>
      n === 0
        ? "Rien de nouveau : chaque ligne est déjà écrite"
        : `${n} ${n > 1 ? "lignes remplies" : "ligne remplie"}`,
    failed: "PO n'a pas pu lire vos notes. Réessayez.",
    sourceLabel: "Vos notes",
  },
  send: {
    send: (name: string) => `Envoyer à ${name}`,
    resend: (name: string) => `Renvoyer à ${name}`,
    sending: "Envoi…",
    missing: (n: number) =>
      n > 1 ? `${n} informations manquent.` : "1 information manque.",
    unchangedLabel: "Pourquoi le Brief part sans changement",
    unchangedRequired: "Dites pourquoi rien n'a changé.",
  },
  decide: {
    validate: "Valider le Brief",
    validating: "Validation…",
    change: "Demander une modification",
    reasonLabel: "Ce qu'il faut modifier",
    reasonRequired: "Dites ce qu'il faut modifier.",
    sendChange: "Envoyer la demande",
    sending: "Envoi…",
    cancel: "Annuler",
  },
  // A change asked by the direction, above the Brief for its author.
  note: (name: string, text: string) =>
    `${name} (demande de modification) : « ${text} »`,
  versionTitle: (n: number) => `Brief de cadrage · version ${n}`,
  legacy: "Brief validé avant les versions : il se lit en direct.",
  previous: (n: number) =>
    n > 1 ? `${n} versions précédentes` : "Version précédente",
} as const;
