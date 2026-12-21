import { IconPenWriting2 } from "nucleo-sharp-essential";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import { SheetFact, type SheetItem } from "./sheet-item";

export type { SheetItem };

export type SheetPerson = {
  key: string;
  name: string;
  role: string;
  // The question it answers, opened from the thread.
  openKey?: string;
  // No one yet: the name stands in grey (« À choisir »).
  empty?: boolean;
};

/**
 * A Brief read back as a hierarchised document (Ibé 09/12/2026, D3: « un
 * document lisible et hiérarchisé »; proto brief-questions, version 13):
 * its cover and its name; the release and the money large; the aim; two
 * facts side by side; then columns of facts in bullets (BulletText); the
 * team. One component for the thread's Brief read back (`onOpen`: a fact
 * opens its question) and the document the direction reads, for the
 * Brief de cadrage and the Brief de sortie. `onEdit`: « Modifier », a small
 * button with its icon at the top right of the card (Sacha 17/12/2026, no
 * longer a row of its own under it).
 */
export function BriefSheet({
  cover,
  kind,
  name,
  essentials,
  lead,
  pair,
  columns,
  team,
  onOpen,
  onEdit,
  framed = false,
}: {
  cover: React.ReactNode;
  // « Brief de cadrage · Collectif · 3 titres ».
  kind: string;
  name: string;
  essentials: SheetItem[];
  lead?: SheetItem | null;
  pair: SheetItem[];
  columns: Array<{ title?: string | null; items: SheetItem[] }>;
  team?: { title: string; people: SheetPerson[] } | null;
  onOpen?: (key: string) => void;
  onEdit?: () => void;
  // In the thread: its own frame (the document has DocumentCard's).
  framed?: boolean;
}) {
  const titled = columns.some((c) => c.title);
  return (
    <article
      aria-label={`${kind}, ${name}`}
      className={cn(
        "flex min-w-0 flex-col gap-6",
        framed &&
          "rounded-xl border border-[color:var(--border-hairline)] bg-[var(--surface-raised)] p-6 max-sm:p-4",
      )}
    >
      <div className="flex items-center gap-4">
        {cover}
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-caption text-[color:var(--text-tertiary)]">
            {kind}
          </p>
          <h2 className="text-display-lg break-words max-sm:text-display-md">
            {name}
          </h2>
        </div>
        {onEdit && (
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            onClick={onEdit}
          >
            <IconPenWriting2 aria-hidden data-icon="inline-start" />
            {talkWords.end.modify}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 border-t-[1.5px] border-b border-t-[color:var(--text-primary)] border-b-[color:var(--border-hairline)]">
        {essentials.map((item) => (
          <SheetFact key={item.key} item={item} tone="essential" onOpen={onOpen} />
        ))}
      </div>
      {lead && <SheetFact item={lead} tone="lead" onOpen={onOpen} />}
      {pair.length > 0 && (
        <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          {pair.map((item) => (
            <SheetFact key={item.key} item={item} tone="pair" onOpen={onOpen} />
          ))}
        </div>
      )}
      {columns.length > 0 && (
        <section className="grid grid-cols-2 gap-6 max-sm:grid-cols-1">
          {columns.map((column, i) => (
            <div key={i} className="flex min-w-0 flex-col gap-4">
              {titled && (
                <h3
                  aria-hidden={!column.title || undefined}
                  className="border-b border-[color:var(--border-hairline)] pb-2 text-caption font-semibold text-[color:var(--text-tertiary)] max-sm:empty:hidden"
                >
                  {column.title ?? " "}
                </h3>
              )}
              {column.items.map((item) => (
                <SheetFact key={item.key} item={item} tone="plain" onOpen={onOpen} />
              ))}
            </div>
          ))}
        </section>
      )}
      {team && team.people.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="border-b border-[color:var(--border-hairline)] pb-2 text-caption font-semibold text-[color:var(--text-tertiary)]">
            {team.title}
          </h3>
          <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1">
            {team.people.map((p) => {
              const inner = (
                <>
                  <Avatar name={p.empty ? "?" : p.name} pictureUrl={null} />
                  <span className="flex min-w-0 flex-col">
                    <span
                      className={cn(
                        "truncate text-body-md font-semibold",
                        p.empty && "font-normal text-[color:var(--selection)]",
                      )}
                    >
                      {p.name}
                    </span>
                    <span className="text-caption text-[color:var(--text-tertiary)]">
                      {p.role}
                    </span>
                  </span>
                </>
              );
              const cls = "flex min-w-0 items-center gap-3 text-left";
              return onOpen && p.openKey ? (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => onOpen(p.openKey as string)}
                  className={cn(
                    cls,
                    "-m-2 cursor-pointer rounded-lg p-2 outline-none hover:bg-[var(--surface-soft)] focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  {inner}
                </button>
              ) : (
                <div key={p.key} className={cls}>
                  {inner}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
