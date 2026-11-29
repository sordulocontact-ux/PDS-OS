import { RoundStepPage } from "@/components/master-workflow/round-step-page";

// Master, Mastering: the package sent to the engineer, the private link, the
// rate, the versions, their feedback and the validator's decision.
export default async function ProjectMasterMasteringPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/master/mastering">) {
  const [{ projectId }, { titre }] = await Promise.all([params, searchParams]);
  return (
    <RoundStepPage
      projectId={projectId}
      stage="mastering"
      titre={typeof titre === "string" ? titre : null}
    />
  );
}
