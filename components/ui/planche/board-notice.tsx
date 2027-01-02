import { Button } from "@/components/ui/button";
import { planche } from "@/lib/i18n/fr/planche";

/** What a gesture on a Planche did, with « Annuler », beside its title. */
export function BoardNotice({
  text,
  onUndo,
}: {
  text: string;
  onUndo: () => void;
}) {
  return (
    <span
      role="status"
      className="flex items-center gap-2 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]"
    >
      {text}
      <Button size="sm" variant="link" className="h-auto px-0" onClick={onUndo}>
        {planche.undo}
      </Button>
    </span>
  );
}
