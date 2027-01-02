import { FormMessage } from "@/components/auth/form-message";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

/** « Absents de ce modèle : … », before the contract is written or sent. */
export function AbsentTermsNote({ terms }: { terms: string[] }) {
  if (terms.length === 0) return null;
  return (
    <FormMessage kind="info">
      {dealMemos.contract.absentTerms(terms.join(", "))}
    </FormMessage>
  );
}
