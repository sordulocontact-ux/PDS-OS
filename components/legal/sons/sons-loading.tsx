import { SonLines } from "@/components/legal/sons/son-group";
import { LoadingRegion, Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/i18n/fr/auth";

const fr = { auth };

/**
 * The placeholder of the Dossier's sons while they are read, shaped as
 * they arrive (SonGroup: a 44 px cover, the title and « feat. … », then
 * a block of lines) so nothing jumps.
 */
export function SonsLoading({ sons = 3 }: { sons?: number }) {
  return (
    <LoadingRegion
      label={fr.auth.common.loading}
      className="flex min-w-0 flex-col gap-8"
    >
      {Array.from({ length: sons }, (_, i) => (
        <div key={i} aria-hidden className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-md" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-36 rounded" />
              <Skeleton className="h-3.5 w-24 rounded" />
            </div>
          </div>
          <SonLines>
            {Array.from({ length: 3 }, (_, j) => (
              <div key={j} className="flex justify-between gap-6 px-4 py-4">
                <Skeleton className="h-6 w-40 rounded" />
                <Skeleton className="h-6 w-28 rounded" />
              </div>
            ))}
          </SonLines>
        </div>
      ))}
    </LoadingRegion>
  );
}
