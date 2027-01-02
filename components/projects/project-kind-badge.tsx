import { StatusBadge } from "@/components/ui/status-badge";
import { projectKindTag, type ProjectKind } from "@/lib/projects/labels";
import { projectTypeHue } from "@/lib/ui/category-hues";

// Kind of a project in a list, one badge (Sacha, 31/12/2026): its format
// ("Single", "PDS Mic") in the hue of its type, so Musical and Contenu still
// read apart at a glance.
export function ProjectKindBadge({ kind }: { kind: ProjectKind }) {
  return (
    <StatusBadge tone={projectTypeHue[kind.type]} size="sm">
      {projectKindTag(kind)}
    </StatusBadge>
  );
}
