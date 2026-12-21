import { cn } from "@/lib/utils";

// The frame and the head of a DocumentCard, shared by its folding variant.
// Its fill and its head's are tokens (`--doc-card-bg`, `--doc-head-bg`): a
// card laid in a detail that already has its ground (CardTabs) is drawn in
// outline only, one surface (Sacha, 17/12/2026: « le fond est très clair »).
export const documentCardClass =
  "flex min-w-0 flex-col overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-[var(--doc-card-bg,var(--card))]";
export const documentHeadClass = (body: boolean) =>
  cn(
    "flex flex-wrap items-center gap-3 bg-[var(--doc-head-bg,var(--surface-soft))] p-3.5",
    body && "border-b border-[color:var(--border-hairline)]",
  );
