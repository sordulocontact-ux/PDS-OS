// A guest of a project is never offered a signed artist's contract first (test
// PDS Mic of 01/01/2027: « Contrat d'artiste », exclusive, for an invited
// artist). Pure, shared by the Juridique's proposal and the deal's.

type Template = { id: string; fields: string[] };

/** The direction's template for the project's guests first, then one made
 * for a title, then for a project; 0 for any other. */
export function guestTemplateRank(
  template: Template,
  chosenId: string | null,
): number {
  if (template.id === chosenId) return 3;
  if (template.fields.includes("titre.nom")) return 2;
  return template.fields.some((id) => id.startsWith("projet.")) ? 1 : 0;
}
