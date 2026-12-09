import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

/**
 * Trésorerie joined Finance's overview (Sacha 30/11/2026: the two pages
 * looked alike): an old link lands there, its horizon kept.
 */
export default async function FinanceTreasuryPage({
  searchParams,
}: PageProps<"/app/finance/tresorerie">) {
  const { horizon } = await searchParams;
  redirect(
    typeof horizon === "string"
      ? `${routes.finance}?horizon=${encodeURIComponent(horizon)}`
      : routes.finance,
  );
}
