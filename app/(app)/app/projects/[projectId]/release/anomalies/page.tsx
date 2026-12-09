import { notFound, redirect } from "next/navigation";

import { distributionContext } from "@/lib/distribution/journey-context";
import { releaseParamOf } from "@/lib/distribution/scope";
import { distributionEntry } from "@/lib/journey/landing";
import { isUuid } from "@/lib/release/uuid";

// The former page « Anomalies »: a frame anchored at the right of every
// step since the audit du 04/12/2026 (lot 8). The address stays for the
// links already sent; it opens the step that awaits, the frame open.
export default async function DistributionAnomaliesPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/release/anomalies">) {
  const { projectId } = await params;
  if (!isUuid(projectId)) notFound();
  const releaseId = releaseParamOf(await searchParams);
  const ctx = await distributionContext(projectId, releaseId);
  if (!ctx) notFound();
  redirect(
    `${distributionEntry(projectId, ctx.steps, ctx.releaseId ?? null)}#anomalies`,
  );
}
