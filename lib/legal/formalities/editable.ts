// The statuses in which the SACEM dossier can still be changed (and
// generated). Pure, server and client.
export const EDITABLE = [
  "collecting_data",
  "ready_to_generate",
  "document_ready",
  "signatures_pending",
  "ready_to_submit",
  "action_required",
];

// Not generated yet (or reopened by the SACEM): the dossier is being filled,
// « À décider » first (audit du Juridique du 04/12/2026, lot 5); after,
// the bulletin reads as a document.
export const FILLING = [
  "collecting_data",
  "ready_to_generate",
  "action_required",
];
