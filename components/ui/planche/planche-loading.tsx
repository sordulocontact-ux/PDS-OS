import { Skeleton } from "@/components/ui/skeleton";

/** The Planche while its page renders: its title row (« Planning / Liste », « + Action »),
 * a frame of the board's height and « À dater » — the same boxes, so that
 * nothing jumps when it arrives. `facts`: the Brief's cards above it. */
export function PlancheLoading({
  facts = false,
  lines = 0,
}: {
  facts?: boolean;
  lines?: number;
}) {
  return (
    <div aria-hidden className="flex min-w-0 flex-col gap-6">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className="h-12 rounded-xl" />
      ))}
      {facts && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-8 w-28" />
        </div>
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
      </div>
    </div>
  );
}
