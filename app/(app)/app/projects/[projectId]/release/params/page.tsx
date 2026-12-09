import { notFound, redirect } from "next/navigation";

import { releaseParamOf } from "@/lib/distribution/scope";
import { isUuid } from "@/lib/release/uuid";
import { distributionStepHref } from "@/lib/ui/distribution-steps";

// The former « Paramètres de distribution »: cards of the Dossier since the
// audit du 04/12/2026 (lot 7), confirmed by its sending. The address stays
// for the links already sent; it leads there.
export default async function DistributionParamsPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/release/params">) {
  const { projectId } = await params;
  if (!isUuid(projectId)) notFound();
  redirect(
    distributionStepHref(projectId, "dossier", releaseParamOf(await searchParams)),
  );
}
