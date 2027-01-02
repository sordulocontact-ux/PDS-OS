import type { ReactNode } from "react";

import { FactSourceHint } from "@/components/ui/fact-source-hint";

/** « L'œuvre » in two columns: small label above, the value under it. */
export function WorkGrid({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 @xl:grid-cols-2">
      {children}
    </dl>
  );
}

/** One information of the work. Not `FactRow`: the whole bulletin is saved
 * and confirmed at once, and it reads in two columns as the paper one. */
export function WorkFact({
  label,
  info,
  children,
}: {
  label: string;
  // Where the value comes from, or what the label means.
  info?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="flex min-h-6 items-center gap-0.5 text-caption text-muted-foreground">
        {label}
        {info && <FactSourceHint label={info} />}
      </dt>
      <dd className="flex min-h-8 min-w-0 flex-col justify-center break-words">
        {children}
      </dd>
    </div>
  );
}
