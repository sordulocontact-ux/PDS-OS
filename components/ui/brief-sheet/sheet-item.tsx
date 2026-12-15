import { PoItem, PoList } from "@/components/ui/talk/po-text";
import { cn } from "@/lib/utils";

/** One fact of a Brief read back: its label, its value (a list in bullets
 * when it holds several things), or what stands in its place. */
export type SheetItem = {
  key: string;
  label: string;
  text: string | null;
  // Several things: one bullet each, from the list itself (never a text
  // joined then cut again).
  items?: string[] | null;
  // In place of an empty value: « À répondre » (required, in the
  // selection's colour) or « Rien ».
  empty?: { text: string; missing: boolean } | null;
  // A line that cannot be opened (decided elsewhere).
  fixed?: boolean;
};

export type SheetTone = "essential" | "lead" | "pair" | "plain";

const valueTone: Record<SheetTone, string> = {
  essential: "text-figure-lg tabular-nums",
  lead: "text-body-xl font-medium text-balance",
  pair: "text-body-md font-semibold",
  plain: "text-body-md",
};

const frame: Record<SheetTone, string> = {
  essential:
    "py-4 pr-3 not-first:border-l not-first:border-[color:var(--border-hairline)] not-first:pl-5 max-sm:not-first:pl-4",
  lead: "",
  pair: "",
  plain: "",
};

/** A fact of the Brief read back; a button that opens its question when
 * `onOpen` is given (the thread) — every line the same discreet ground on
 * hover and focus, no chip —, plain text otherwise (the document). */
export function SheetFact({
  item,
  tone,
  onOpen,
}: {
  item: SheetItem;
  tone: SheetTone;
  onOpen?: (key: string) => void;
}) {
  const list = item.items && item.items.length > 1 ? item.items : null;
  const inner = (
    <>
      <span className="text-caption text-[color:var(--text-tertiary)]">
        {item.label}
      </span>
      <span className={cn("break-words", valueTone[tone])}>
        {list ? (
          <PoList>
            {list.map((x, i) => (
              <PoItem key={`${i}-${x}`}>{x}</PoItem>
            ))}
          </PoList>
        ) : item.text ? (
          item.text
        ) : (
          <span
            className={cn(
              "font-normal",
              item.empty?.missing
                ? "text-[color:var(--selection)]"
                : "text-[color:var(--text-tertiary)]",
            )}
          >
            {item.empty?.text}
          </span>
        )}
      </span>
    </>
  );
  const cls = cn("flex min-w-0 flex-col gap-1 text-left", frame[tone]);
  if (onOpen && !item.fixed)
    return (
      <button
        type="button"
        id={`brief-sheet-${item.key}`}
        onClick={() => onOpen(item.key)}
        className={cn(
          cls,
          "cursor-pointer outline-none hover:bg-[var(--surface-soft)] focus-visible:ring-2 focus-visible:ring-ring",
          tone === "essential" ? "rounded-none" : "-m-2 rounded-lg p-2",
        )}
      >
        {inner}
      </button>
    );
  return (
    <div id={`brief-sheet-${item.key}`} className={cls}>
      {inner}
    </div>
  );
}
