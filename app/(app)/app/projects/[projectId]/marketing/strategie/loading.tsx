import { PlancheLoading } from "@/components/ui/planche/planche-loading";
import { ProjectSectionLoading } from "@/components/projects/project-section-loading";

// The Brief de sortie while it renders, in its shape: the facts in cards,
// then the Planche (docs/ARCHITECTURE.md § 3 bis: no jump on arrival).
export default function Loading() {
  return (
    <ProjectSectionLoading>
      <PlancheLoading facts />
    </ProjectSectionLoading>
  );
}
