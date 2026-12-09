/** Shared by the generic dialog buttons of components/ui (DialogButton,
 * ConfirmButton, RecordMenu). */
export const dialogs = {
  cancel: "Annuler",
  close: "Fermer",
  edit: "Modifier",
  remove: "Supprimer",
  deleting: "Suppression…",
  saving: "Enregistrement…",
  reasonRequired: "Écrivez la raison.",
  menu: (what: string) => `Actions pour « ${what} »`,
  // A document read beside its form (DocumentPreview, DocumentSplit,
  // DocumentStart): the caller words what is specific (« Voir la facture »).
  document: {
    preview: (name: string) => `Aperçu de ${name}`,
    unavailable: "Aperçu indisponible pour ce fichier.",
    show: "Voir le document",
    hide: "Masquer le document",
    reading: "Lecture du document…",
  },
};
