import type { ContractProof } from "@/lib/contracts/proof";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { formatDayMonth } from "@/lib/utils/instant";

const fr = { legalContracts, legalDocuments };

/** Where a person's contract stands, as its document's head says it (proto
 * du Juridique validé le 07/12/2026, `C_TAG`); its tone in
 * `contractHeadTone` (lib/ui/state-tones.ts). */
export type ContractHeadKey =
  | "to_complete"
  | "to_generate"
  | "draft"
  | "changes"
  | "review"
  | "validated"
  | "sent"
  | "deposited"
  | "countersigned"
  | "signed"
  | "ended";

/** « Contrat d'artiste · v1 »: the nature of the agreement (else its
 * template's name) and the version, never the person's name, which the card
 * already says. Pure. */
export function contractHeadName(
  row: Pick<AgreementRow, "decision" | "template">,
  version: number,
): string {
  // « Autre accord » says nothing: its template's name does (« Contrat de
  // prestation technique »).
  const nature =
    row.decision.kind === "agreement" && row.decision.nature !== "other"
      ? fr.legalContracts.natures[row.decision.nature]
      : (row.template?.name ?? fr.legalDocuments.contract.head.fallback);
  return fr.legalDocuments.contract.head.name(nature, version);
}

/** The state in clear words (« À valider », « Signé par Mona le 06/12 »).
 * Pure: from the agreement, its document and its proof. */
export function contractHead(
  row: Pick<AgreementRow, "state" | "name" | "contract">,
  data: Pick<ContractCardData, "review" | "validatedBy" | "signedOn"> | null,
  proof: Pick<ContractProof, "sent" | "deposit" | "countersign"> | null,
): { key: ContractHeadKey; label: string } {
  const h = fr.legalDocuments.contract.head;
  const day = (iso: string | null | undefined) =>
    iso ? formatDayMonth(iso) : null;
  const first = row.name.split(/\s+/)[0] ?? row.name;
  const of = (key: ContractHeadKey, label: string) => ({ key, label });
  switch (row.state) {
    case "unmapped":
    case "needs_info":
      return of("to_complete", h.toComplete);
    case "ready_to_generate":
      return of("to_generate", h.toGenerate);
    case "draft":
      return data?.review ? of("changes", h.changes) : of("draft", h.draft);
    case "review_required":
      return of("review", h.review);
    case "ready_for_signature":
      return of("validated", h.validated(data?.validatedBy ?? null));
    case "signature_pending":
      if (row.contract?.returned && row.contract.countersigned)
        return of("countersigned", h.countersigned);
      if (row.contract?.returned)
        return of("deposited", h.deposited(first, day(proof?.deposit?.at)));
      return of("sent", h.sent(day(proof?.sent?.on)));
    case "signed":
      return of("signed", h.signed(day(data?.signedOn)));
    default:
      return of("ended", h.ended);
  }
}
