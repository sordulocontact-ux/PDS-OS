import { IconPenWriting2 } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { ContractDocument } from "@/components/legal/contracts/contract-document";
import { DocumentCard } from "@/components/ui/document-card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import type { ContractProof } from "@/lib/contracts/proof";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import { contractHead, contractHeadName } from "@/lib/legal/contracts/head";
import { contractHeadTone } from "@/lib/ui/state-tones";
import { fileNamePart } from "@/lib/utils/file-name-part";
import type { ValueFix } from "@/lib/legal/contracts/fix";
import type { WriteResult } from "@/lib/utils/write-result";
import type {
  AgreementField,
  AgreementRow,
} from "@/lib/legal/contracts/mapping";

const fr = { legalDocuments };

const t = fr.legalDocuments.contract;

/** « Contrat_Kader_Neons_v1.pdf ». Client-safe. */
export function contractFileName(
  person: string,
  project: string,
  version: number,
) {
  const last =
    person
      .replace(/\(.*?\)/g, "")
      .trim()
      .split(/\s+/)
      .pop() ?? person;
  return t.fileName(
    fileNamePart(last, "Contrat"),
    fileNamePart(project, "Projet"),
    version,
  );
}

/**
 * A person's contract as the document in head of its card (proto « Projet
 * complet », rule 18; audit du 04/12/2026: a document, not a table):
 * « Contrat d'artiste · v1 » (never the person's name nor the file's: the
 * card says who; proto validé le 07/12/2026), its state in clear words
 * (« À valider », « Signé par Mona le 06/12 »), « Voir le PDF », what changed
 * since the v1 (clause, who, version, the words), then its text, each value
 * highlighted with its source behind an ⓘ (ContractDocument). The same card at every step that follows —
 * and before it is generated (`data` null: the file to come, how many
 * values still block, no PDF; Sacha, 06/11/2026: « pourquoi le contrat
 * ressemble pas à ça »). The person's Contrat card in « Accords » (proto
 * validé par Sacha le 17/12/2026): its state as a pill after its name, its
 * « ⋯ » (`menu`) after « Voir le PDF », every gesture of the moment under
 * its text (`footer`); signed, its text left out (`textless`), the PDF and
 * the invoice say the rest.
 */
export function ContractDocumentCard({
  row,
  data,
  fix,
  fee,
  write,
  footer,
  textless = false,
  flushFooter = false,
  menu,
  proof = null,
}: {
  row: AgreementRow;
  // Null before generation.
  data: ContractCardData | null;
  fix?: (field: AgreementField) => ValueFix;
  fee?: { value: string; onSave: (value: string) => Promise<WriteResult> };
  // Before generation: writes a deal's term at its place in the text.
  write?: (fieldId: string, value: string) => Promise<WriteResult>;
  // Under the text: the decision of whoever validates or signs (PRINCIPES 4).
  footer?: React.ReactNode;
  // Done (signed): no text, its head and its footer.
  textless?: boolean;
  // The footer brings its own padding (an e-mail at the card's edge).
  flushFooter?: boolean;
  // The card's « ⋯ » (CardMenu), last in its head.
  menu?: ReactNode;
  // Its sending and signatures, for the dates of its state.
  proof?: ContractProof | null;
}) {
  const contractId = row.contract?.id ?? null;
  const name = contractHeadName(row, data?.version ?? 1);
  const head = contractHead(row, data, proof);
  return (
    <DocumentCard
      name={name}
      icon={IconPenWriting2}
      // Its state in clear words after its name (« À valider », « Signé le
      // 05/12 »), as the Fiche's and the Deal's. Never « Généré depuis les
      // valeurs ci-dessous · 0 bloquante sur 7 » (audit du 04/12/2026:
      // written for the machine) nor the file's name.
      badge={
        <StatusBadge tone={contractHeadTone[head.key]} size="sm">
          {head.label}
        </StatusBadge>
      }
      // « Voir le PDF » in a new tab: the démarche stays (Sacha, 06/11/2026);
      // the contract's page in the Contrats module, second (JUR-17).
      action={
        <span className="ml-auto flex flex-wrap items-center gap-1">
          {data && contractId && (
            <>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <a
                    href={routes.contractDocumentView(contractId)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                {t.view}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<ViewLink href={routes.contract(contractId)} />}
              >
                {t.contractPage}
              </Button>
            </>
          )}
          {menu}
        </span>
      }
      change={
        data &&
        data.changes.length > 0 && (
          <>
            <b className="font-semibold">{t.changedSince}</b> :{" "}
            {data.changes
              .map((c) =>
                t.change(
                  t.clauses[c.clause ?? "other"] ?? t.clauses.other,
                  c.by,
                  c.version,
                  c.text,
                ),
              )
              .join(" · ")}
          </>
        )
      }
    >
      {textless ? (
        footer && <div className="flex flex-col gap-3 p-4">{footer}</div>
      ) : (
        <ContractDocument
          body={data?.body ?? null}
          template={data ? null : (row.template?.body ?? null)}
          fields={row.fields}
          personName={row.name}
          fix={fix}
          fee={fee}
          write={write}
          footer={footer}
          flushFooter={flushFooter}
        />
      )}
    </DocumentCard>
  );
}
