import { Kbd } from "@/components/ui/kbd";

/**
 * The foot of a search window (the app's ⌘K, Finance's, « Nouveau
 * raccourci »): ↑ ↓ to choose, Entrée to open. Hidden on a phone.
 */
export function SearchKeysHint({
  move,
  open,
}: {
  move: string;
  open: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[color:var(--border-hairline)] px-2 pt-3 text-caption text-[color:var(--text-tertiary)] max-sm:hidden">
      <span className="flex items-center gap-1.5">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd>
        {move}
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>Entrée</Kbd>
        {open}
      </span>
    </div>
  );
}
