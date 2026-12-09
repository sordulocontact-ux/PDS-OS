import { IconChevronDown } from "nucleo-sharp-essential";

import { CloseOnEscape } from "@/components/legal/frieze/close-on-escape";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { PointLine } from "@/lib/legal/point-lines";

const fr = { legalCollective };

/**
 * The lines of a point of a collective's frieze (« Accord », « Fiches »),
 * one per démarche (docs/VISION-UX.md rule 24, proto « juridique-par-son »):
 * at rest a line of text, its person and where it stands, the whole line a
 * link to its démarche's address; that one open in place (`open`), its
 * gestures under it (`children`: the démarche's step, as its page renders
 * it). Its head, or Échap, closes it (`closeHref`: the point's address); a
 * point of one line keeps it open. `readOnly`: a locked point, its lines
 * read only. `folded`: lines that ask nothing (« Sans accord · 2 »), at the
 * foot, folded unless one of them is open.
 */
export function PointLines({
  lines,
  folded = [],
  open,
  closeHref,
  readOnly = false,
  children,
}: {
  lines: PointLine[];
  folded?: PointLine[];
  open: string | null;
  closeHref: string | null;
  readOnly?: boolean;
  children?: React.ReactNode;
}) {
  const t = fr.legalCollective.frieze;
  const value = (line: PointLine) =>
    line.mine ? (
      <span className="text-[color:var(--selection)]">{line.text}</span>
    ) : (
      line.text
    );
  const row = (line: PointLine) => {
    if (line.step.key !== open)
      return (
        <FactRow
          key={line.step.key}
          label={line.label}
          value={value(line)}
          href={readOnly ? undefined : line.step.href}
          hrefLabel={t.open(line.label)}
          keepScroll
        />
      );
    return (
      <div
        key={line.step.key}
        className="flex flex-col border-b border-[color:var(--border-hairline)] bg-[var(--surface-sunken)] last:border-b-0"
      >
        <FactRow
          label={line.label}
          value={value(line)}
          href={closeHref ?? undefined}
          hrefLabel={t.close(line.label)}
          current={Boolean(closeHref)}
          keepScroll
        />
        {closeHref && <CloseOnEscape href={closeHref} />}
        <div className="px-3.5 pt-1 pb-4">{children}</div>
      </div>
    );
  };
  return (
    <FactRows
      // Menus inside an open line are never clipped; the rows' tint keeps
      // to the card's corners.
      className="overflow-visible [&>*:first-child]:rounded-t-xl [&>*:last-child]:rounded-b-xl"
    >
      {lines.map(row)}
      {folded.length > 0 && (
        <details
          open={folded.some((line) => line.step.key === open)}
          className="group/fold"
        >
          <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3.5 py-2.75 text-caption text-[color:var(--text-secondary)] outline-none [transition:var(--transition-control)] group-open/fold:border-b group-open/fold:border-[color:var(--border-hairline)] hover:bg-[var(--control-bg-hover)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
            {t.withoutAccord(folded.length)}
            <IconChevronDown
              aria-hidden
              className="size-3 transition-transform group-open/fold:rotate-180"
            />
          </summary>
          {folded.map(row)}
        </details>
      )}
    </FactRows>
  );
}
