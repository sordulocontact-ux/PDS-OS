import { IconExternalLink } from "@/components/icons";
import { DocumentPreview } from "@/components/ui/document-preview";
import { isPhoto, type FinanceProof } from "@/lib/finance/proofs";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";

const t = financeReceipts.sheet;

/**
 * The document itself in the sheet (DocumentPreview): a photo as an image, a
 * PDF in the browser's own reader, with a link to open the file whole. Its
 * signed link lasts the visit (lib/finance/proof-queries.ts).
 */
export function ReceiptPreview({ proof }: { proof: FinanceProof }) {
  if (!proof.url) return null;
  return (
    <figure className="flex flex-col gap-2">
      <DocumentPreview
        url={proof.url}
        // Not a photo: shown in the reader, as before.
        mime={isPhoto(proof) ? proof.mime : "application/pdf"}
        title={t.preview}
        className="h-96 flex-none border border-[color:var(--border-default)]"
      />
      <figcaption>
        <a
          href={proof.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)] underline underline-offset-4"
        >
          <IconExternalLink aria-hidden className="size-3.5" />
          {t.openFile}
        </a>
      </figcaption>
    </figure>
  );
}
