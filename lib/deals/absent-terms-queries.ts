import "server-only";

import { absentTerms } from "@/lib/deals/absent-terms";
import { loadSaidTerms, payTerm } from "@/lib/deals/said-terms";
import { termLabel } from "@/lib/deals/term-format";
import type { Deal } from "@/lib/deals/types";
import { createClient } from "@/lib/supabase/server";

/** What the deal agreed and the template leaves out, by label. */
export async function loadAbsentTerms(
  deal: Pick<Deal, "id" | "kind">,
  templateId: string,
): Promise<string[]> {
  const supabase = await createClient();
  const [said, { data }] = await Promise.all([
    loadSaidTerms(deal.id, deal.kind),
    supabase
      .from("contract_templates")
      .select("fields")
      .eq("id", templateId)
      .maybeSingle(),
  ]);
  if (!data) return [];
  return absentTerms(
    said.map((t) => ({ key: t.key, label: termLabel(t) })),
    payTerm(said)?.key ?? null,
    data.fields,
  );
}

/** The same for a contract already written from a template. */
export async function loadContractAbsentTerms(
  deal: Pick<Deal, "id" | "kind">,
  contractId: string,
): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("contract_documents")
    .select("template_id")
    .eq("contract_id", contractId)
    .not("template_id", "is", null)
    .limit(1)
    .maybeSingle();
  return data?.template_id ? loadAbsentTerms(deal, data.template_id) : [];
}
