import { notFound, redirect } from "next/navigation";

import { releaseParamOf } from "@/lib/distribution/scope";
import { isUuid } from "@/lib/release/uuid";
import { distributionStepHref } from "@/lib/ui/distribution-steps";

// The former « Préparation »: folded into the Dossier since the audit du
// 04/12/2026 (lot 7), each element in its place in the delivery file. The
// address stays for the links already sent; it leads there.
export default async function DistributionPreparationPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/release/preparation">) {
  const { projectId } = await params;
  if (!isUuid(projectId)) notFound();
  redirect(
    distributionStepHref(projectId, "dossier", releaseParamOf(await searchParams)),
  );
}
