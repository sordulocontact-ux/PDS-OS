import { LoadingRegion, Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/i18n/fr/auth";
import { cn } from "@/lib/utils";

import { HOME_GRID, HOME_LEAD, HOME_SIDE } from "./home-grid";

const fr = { auth };

/** The home's cards while they are read, in their grid: « Maintenant » over
 * two columns, a card beside it, « À venir » down the right, three cards
 * under. Shared by the page's Suspense and loading.tsx. */
export function HomeFeedSkeleton() {
  return (
    <LoadingRegion label={fr.auth.common.loading}>
      <div className={HOME_GRID}>
        <Skeleton className={cn("h-56 rounded-2xl", HOME_LEAD.withAlso)} />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className={cn("h-56 rounded-2xl xl:h-auto", HOME_SIDE)} />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </LoadingRegion>
  );
}
