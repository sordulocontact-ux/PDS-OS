import type { ComponentType, ReactNode } from "react";

import { Fold } from "@/components/ui/fold";
import { columnIcons, type ColumnIcon } from "@/lib/ui/column-icons";
import { cn } from "@/lib/utils";

// The pieces of a record's side sheet (docs/STYLE-FINANCE-PARTOUT.md
// § 6.7 bis, the Réseau's model after Accordee, Sacha 24/11/2026): a
// titled block, a line « icon · label · value », the summary card. Its
// blocks of people and linked records: record-sheet-blocks.tsx.

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** A block of the sheet: its title, then its content. */
export function SheetBlock({
  title,
  aside,
  children,
}: {
  title: string;
  // On the title's line, at its right (a total, a count).
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[length:var(--type-body-md)] font-medium">
          {title}
        </h3>
        {aside && (
          <span className="text-caption text-[color:var(--text-secondary)]">
            {aside}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

/** « icon Label   value »: a fact of the contact, a record linked to it. */
export function SheetLine({
  icon: Icon,
  label,
  field = false,
  children,
}: {
  icon: IconType;
  label: string;
  // A field of 40 px instead of a value: the label on its middle.
  field?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-start gap-3">
      <span
        className={cn(
          "flex items-center gap-2.5 text-[color:var(--text-secondary)]",
          field ? "min-h-10" : "min-h-7",
        )}
      >
        <Icon aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <div className="flex min-h-7 min-w-0 items-center break-words">
        {children}
      </div>
    </div>
  );
}

/** The lines of a block, evenly apart. */
export function SheetLines({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("flex flex-col gap-2", className)}>{children}</div>;
}

export type SheetFact = {
  // The icon of what the line holds, the one of the same column in tables.
  icon: ColumnIcon;
  label: string;
  value: ReactNode;
};

/**
 * The titled blocks of facts of a record's sheet (Finance, Legal), each
 * line « icon · label · value » drawn by `SheetLine`, no hairline between
 * two lines (Sacha, 02/12/2026, after Midday). A line given `false` or
 * `null` is left out, a block without line too, and a block left with a
 * single line joins the block before it (the next one when first): never a
 * titled block of one line.
 */
export function SheetFactBlocks({
  blocks,
}: {
  blocks: {
    title: string;
    lines: (SheetFact | false | null | undefined)[];
  }[];
}) {
  const filled = blocks
    .map(({ title, lines }) => ({
      title,
      lines: lines.filter((line): line is SheetFact => Boolean(line)),
    }))
    .filter((block) => block.lines.length > 0);
  const joined: typeof filled = [];
  for (const block of filled) {
    const before = joined[joined.length - 1];
    if (block.lines.length === 1 && before) before.lines.push(...block.lines);
    else joined.push(block);
  }
  if (joined.length > 1 && joined[0].lines.length === 1) {
    const [first, second] = joined;
    joined.splice(0, 2, {
      title: second.title,
      lines: [...first.lines, ...second.lines],
    });
  }
  return (
    <>
      {joined.map(({ title, lines }) => (
        <SheetBlock key={title} title={title}>
          <SheetLines>
            {lines.map(({ icon, label, value }) => (
              <SheetLine key={label} icon={columnIcons[icon]} label={label}>
                {value}
              </SheetLine>
            ))}
          </SheetLines>
        </SheetBlock>
      ))}
    </>
  );
}

/**
 * The one framed card at the head of a sheet: what is awaited (in red when
 * late) or the good news, a line under it, then « icon · label · count »
 * lines, the counts at zero left out. A line given its `list` folds it,
 * closed at first, opened by its chevron (« Parties 2 › », Sacha
 * 24/11/2026); a list shown elsewhere in the sheet stays a count.
 */
export function SheetSummaryCard({
  title,
  alert = false,
  caption,
  lines,
}: {
  title: string;
  // Something is late: the title in the danger tone.
  alert?: boolean;
  caption?: string | null;
  lines: { icon: IconType; label: string; count: number; list?: ReactNode }[];
}) {
  const shown = lines.filter((line) => line.count > 0);
  // Counts stay aligned when some line has a chevron.
  const folding = shown.some((line) => line.list);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--border-default)] bg-[var(--surface-soft)] p-4">
      <div className="flex flex-col gap-0.5">
        <p
          className={cn(
            "font-medium",
            alert && "text-[color:var(--tone-danger-fg)]",
          )}
        >
          {title}
        </p>
        {caption && (
          <p className="text-caption text-[color:var(--text-secondary)]">
            {caption}
          </p>
        )}
      </div>
      {shown.length > 0 && (
        <SheetLines className="border-t border-[color:var(--border-hairline)] pt-3">
          {shown.map(({ icon: Icon, label, count, list }) => {
            const line = (
              <>
                <Icon
                  aria-hidden
                  className="size-4 shrink-0 text-[color:var(--text-secondary)]"
                />
                <span className="flex-1">{label}</span>
                <span className="text-[color:var(--text-secondary)] tabular-nums">
                  {count}
                </span>
              </>
            );
            return list ? (
              <Fold key={label} variant="row" summary={line}>
                <div className="flex flex-col gap-2 pl-6.5">{list}</div>
              </Fold>
            ) : (
              <div key={label} className="flex items-center gap-2.5">
                {line}
                {folding && <span aria-hidden className="size-4 shrink-0" />}
              </div>
            );
          })}
        </SheetLines>
      )}
    </div>
  );
}

export const SHEET_LINK =
  "text-[color:var(--text-link)] underline-offset-2 hover:underline";
