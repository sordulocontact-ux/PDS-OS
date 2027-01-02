// The Juridique's documents in their steps (proto « Projet complet »,
// juridique-v2.html, rule 18): a template asked of the direction in the Plan
// d'action, a contract's document in head of its card. Exact words of the
// proto.

import { de } from "@/lib/utils/french";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n > 1 ? many : one}`;

export const legalDocuments = {
  template: {
    // The direction, in the Plan d'action.
    toValidate: "À vous · Valider un modèle de contrat",
    toValidateBody:
      "Un modèle validé entre dans la bibliothèque : il servira sur tous les projets, pour ces rôles.",
    todo: (name: string) => `Valider le modèle « ${name} »`,
    importedBy: (file: string | null, by: string, person: string) =>
      `${file ? `${file} · ` : ""}importé par ${by} pour ${person}`,
    view: "Voir le modèle",
    // On the card of the person who waits for it (audit, lot 3).
    toValidateState: "À valider",
    askedBy: "Demandé par",
    askedFor: (person: string) => `Pour ${person}`,
    fills: "Ce qu'il remplit",
    appliesTo: "S'applique à",
    appliesToSource: "Il sera proposé seul pour ces rôles",
    fieldSource: "Repéré par PO dans le modèle : rempli à chaque contrat",
    fieldValue: "Rempli à chaque contrat",
    validate: "Valider le modèle",
    validated: "Modèle validé",
    refuse: "Refuser le modèle",
    refused: "Modèle refusé",
    refuseVerb: "refuser le modèle",
    // « Envoyer une nouvelle version du modèle »: the form's title.
    newVersion: "Nouvelle version du modèle",
    refuseWhy: "Ce qui ne va pas",
    refuseMissing: "Dites ce qui ne va pas : c'est ce qui reviendra.",
    // The one who made it, in « Contrats à prévoir ».
    pending: (name: string, direction: string) =>
      `Modèle « ${name} » envoyé à ${direction} : en attente de sa validation`,
    waits: (person: string, direction: string) =>
      `Le modèle ${de(person)} attend la validation ${de(direction)}.`,
    // The modal (« Nouveau modèle de contrat »).
    modalBody:
      "Il entre dans la bibliothèque une fois validé par la direction, et sera proposé pour ces rôles sur tous les projets.",
    send: "Envoyer à la direction",
    sent: "Modèle envoyé à la direction",
    failed: "Le modèle n'a pas pu être envoyé à la direction.",
  },
  contract: {
    fileName: (person: string, project: string, version: number) =>
      `Contrat_${person}_${project}_v${version}.pdf`,
    // The document's head in the Juridique (proto validé le 07/12/2026,
    // `C_TAG`): its nature and version, its state in clear words.
    head: {
      name: (nature: string, version: number) => `${nature} · v${version}`,
      fallback: "Contrat",
      toComplete: "À compléter",
      toGenerate: "Prêt à générer",
      draft: "Brouillon",
      changes: "Modification demandée",
      review: "À valider",
      validated: (by: string | null) => (by ? `Validé par ${by}` : "Validé"),
      sent: (on: string | null) => (on ? `Envoyé le ${on}` : "Envoyé"),
      deposited: (first: string, on: string | null) =>
        `Signé par ${first}${on ? ` le ${on}` : ""}`,
      countersigned: "Signé des deux parties",
      signed: (on: string | null) => (on ? `Signé le ${on}` : "Signé"),
      ended: "Terminé",
    },
    // Before generation (the same card, Sacha 06/11/2026).
    // No value known yet (the fiche awaited): the file's name alone, the
    // lock says what it waits for (Sacha, 03/12/2026: « 0 valeurs
    // remplies » under « Prêt à générer »).
    toGenerate: (blocking: number, total: number) =>
      total === 0
        ? null
        : blocking > 0
          ? `À générer · ${plural(blocking, "valeur bloque", "valeurs bloquent")} sur ${total} · il se génère dès que tout est là`
          : `Prêt à générer · ${total} valeurs remplies, chacune avec sa source`,
    generated: (blocking: number, total: number) =>
      `Généré depuis les valeurs ci-dessous · ${plural(blocking, "bloquante", "bloquantes")} sur ${total} · chaque valeur se corrige à sa source`,
    pdf: "Télécharger le PDF",
    view: "Voir le PDF",
    // The contract's page in the Contrats module (JUR-17).
    contractPage: "Fiche du contrat",
    pdfPending: "Préparation du PDF…",
    pdfFailed: "Le PDF n'a pas pu être préparé.",
    changedSince: "Changé depuis la v1",
    change: (clause: string, by: string, version: number, text: string) =>
      `clause « ${clause} » (${by}, v${version}) : « ${text} »`,
    clauses: {
      credit: "Crédit",
      duration: "Durée",
      territory: "Territoire",
      fee: "Rémunération",
      exclusivity: "Exclusivité",
      other: "Autre",
    } as Record<string, string>,
    decide:
      "Vous décidez sur ce document, tel qu'il partira. Une valeur fausse se corrige à sa source ; un texte à changer, c'est une clause.",
    returnVerb: "demander des modifications",
    // Asked in the modal after « Demander une modification » (proto
    // validé le 07/12/2026), never at rest under the document.
    changesLabel: "Ce qu'il faut changer",
    approved: "Document validé",
    changesSent: "Modifications demandées",
    resubmit: "Répondre et transmettre à nouveau",
    // « Modifier une clause » in the step.
    revise: "Modifier une clause",
    clause: "Clause",
    newText: "Nouvelle rédaction",
    newTextHint:
      "Le texte du document : changez la clause à sa place, le reste ne bouge pas.",
    why: "Pourquoi",
    whyPlaceholder: "Demande de la direction du 19/10.",
    create: "Créer la nouvelle version",
    created: "Nouvelle version créée",
    missingText: "Changez la clause dans le texte : sinon, rien ne change.",
    missingWhy: "Dites pourquoi : c'est gardé avec la version.",
  },
  bulletin: {
    fileName: (title: string, version: number) =>
      `Bulletin_725_${title}_v${version}.pdf`,
    draftName: (title: string) => `Bulletin_725_${title}_BROUILLON.pdf`,
    draftMark: "BROUILLON — ne pas signer",
    // The signatures are each signer's card (une information une fois,
    // audit du Juridique, lot 5).
    generatedOn: (day: string) => `Généré le ${day}`,
    download: "Télécharger",
    pdfPending: "Préparation du PDF…",
    pdfFailed: "Le PDF n'a pas pu être préparé.",
    // JUR-02: each value says where it stands, on its line.
    states: {
      confirmed: "Fait",
      proposed: "À vérifier",
      missing: "À faire",
    },
    required: "Obligatoire pour la SACEM : sans lui, pas de version à signer",
    // Under a value PDS OS took (proto v3, 21/12/2026).
    proposed: (source: string) => `Repris de : ${source}`,
    proposedNoSource: "Repris par PDS OS",
    generate: "Générer la version à signer",
    draft: "Brouillon",
    check: "J'ai vérifié les informations reprises",
    draftNote:
      "Le brouillon porte « BROUILLON — ne pas signer » sur chaque page : il sert à relire, jamais à signer.",
    // What still stands between the dossier and the version to sign, said
    // by kind, each one in red on its field (Sacha, 10/11/2026).
    notYet: (fill: number, confirm: number) => {
      const parts = [
        fill > 0 && `${fill} information${fill > 1 ? "s" : ""} à compléter`,
        confirm > 0 &&
          `${confirm} valeur${confirm > 1 ? "s" : ""} proposée${confirm > 1 ? "s" : ""} à confirmer`,
      ].filter(Boolean);
      return `Avant la version à signer : ${parts.join(" et ")}, en rouge. Un brouillon reste possible.`;
    },
    draftDone: "Brouillon prêt",
  },
  split: {
    confirmations: "Confirmations · liens privés",
    confirmationsBody:
      "Un lien par personne, valable 30 jours : chacun confirme ou conteste. Une contestation revient ici, avec son motif.",
    markSent: "Marquer comme envoyé",
    sent: "Lien marqué comme envoyé",
    proposed: "Envoyée pour confirmation",
    renewed: "Nouveau lien créé",
    emailSubject: (title: string) => `Répartition à confirmer · ${title}`,
  },
} as const;
