import { PlancheLoading } from "@/components/ui/planche/planche-loading";
import { ProjectSectionLoading } from "@/components/projects/project-section-loading";

// Placeholder of the Marketing page while it renders, in the shape of the
// page: its two lines (Stratégie, Direction créative), the Planche, Budget
// and Bilan. The pages below have their own (same segment rule: a router
// transition only shows the loading.tsx of the segment whose child changes).
export default function Loading() {
  return (
    <ProjectSectionLoading>
      <PlancheLoading lines={2} />
    </ProjectSectionLoading>
  );
}
