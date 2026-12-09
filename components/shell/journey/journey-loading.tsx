import {
  LoadingRegion,
  Skeleton,
  SkeletonRows,
} from "@/components/ui/skeleton";
import { auth } from "@/lib/i18n/fr/auth";

const fr = { auth };

/**
 * The placeholder of a module page in its frieze (JourneyLayout `frieze`)
 * while it renders: the project's head stays (layout), then the frieze's
 * points on their line, as StepFrieze lays them out (a 20 px point, its
 * name under it), then the step's rows. `points`: the module's count, so
 * the frieze does not jump when it arrives; `facts`: the module's facts
 * line under its title (Master, Distribution), which the layout's head
 * does not show.
 */
export function JourneyLoading({
  points,
  facts = false,
  label = fr.auth.common.loading,
  children,
}: {
  points: number;
  facts?: boolean;
  label?: string;
  // The open step's own shape (the Brief's cards); rows by default.
  children?: React.ReactNode;
}) {
  return (
    <LoadingRegion label={label} className="flex min-w-0 flex-col gap-6">
      {facts && <Skeleton className="h-5 w-64 max-w-full rounded" />}
      <div aria-hidden className="-m-1.5 flex overflow-hidden p-1.5">
        {Array.from({ length: points }, (_, i) => (
          <div
            key={i}
            className="relative flex min-w-24 flex-1 flex-col gap-1.5 pb-1.5 before:absolute before:top-[9px] before:right-0 before:left-5 before:h-0.5 before:bg-[var(--border-hairline)] last:before:hidden"
          >
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
        ))}
      </div>
      {children ?? <SkeletonRows count={4} />}
    </LoadingRegion>
  );
}
