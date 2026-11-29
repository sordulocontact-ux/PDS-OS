import { RoundStepPage } from "@/components/master-workflow/round-step-page";

// Master, Mixage: the package sent to the engineer, the private link, the
// rate, the versions, their feedback and the validator's decision.
export default async function ProjectMasterMixPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/master/mix">) {
  const [{ projectId }, { titre }] = await Promise.all([params, searchParams]);
  return (
    <RoundStepPage
      projectId={projectId}
      stage="mix"
      titre={typeof titre === "string" ? titre : null}
    />
  );
}
