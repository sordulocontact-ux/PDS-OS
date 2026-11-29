import { ActivationPageView } from "@/components/activations/journey/activation-page-view";
import { filterValues } from "@/lib/ui/filter-options";

/** One activation on its own page (Sacha 10/11/2026): its frieze,
 * « Maintenant », its module, « Informations » (docs/ARCHITECTURE.md
 * § 8 duodecies). */
export default async function ActivationPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/activations/[activationId]">) {
  const [{ projectId, activationId }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  return (
    <ActivationPageView
      projectId={projectId}
      activationId={activationId}
      titleIds={filterValues(query.titre)}
    />
  );
}
