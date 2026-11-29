import { cn } from "@/lib/utils";

/**
 * What a title folds (a group of the navigation, a collapsible section):
 * it closes and opens by sliding, its content fading (`.fold-region` in
 * app/globals.css, after Accordee's navigation, Sacha 29/11/2026). Folded,
 * the content stays mounted (a form keeps what was typed) but is `inert`:
 * neither focused nor read. `className` goes on the content, which is the
 * one clipped while it moves.
 */
export function FoldRegion({
  open,
  id,
  className,
  children,
}: {
  open: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      data-open={open ? "" : undefined}
      inert={!open}
      className="fold-region"
    >
      <div className={cn("min-w-0", className)}>{children}</div>
    </div>
  );
}
