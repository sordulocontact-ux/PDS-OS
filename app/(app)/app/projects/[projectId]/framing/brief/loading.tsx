import { JourneyLoading } from "@/components/shell/journey/journey-loading";
import { Skeleton } from "@/components/ui/skeleton";
import { PlancheLoading } from "@/components/ui/planche/planche-loading";

/** One section of fact cards, as the Brief draws it. */
function Cards({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-6 w-28 rounded" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// The Brief de cadrage while it renders, in its shape (docs/ARCHITECTURE.md
// § 3 bis: nothing jumps on arrival): the frieze of the three points, the
// facts in cards, the deadlines on the Planche, the team.
export default function Loading() {
  return (
    <JourneyLoading points={3}>
      <div aria-hidden className="flex min-w-0 flex-col gap-8">
        <Cards count={3} />
        <PlancheLoading />
        <Cards count={4} />
        <Cards count={3} />
      </div>
    </JourneyLoading>
  );
}
