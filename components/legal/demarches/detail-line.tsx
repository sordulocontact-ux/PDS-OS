import { IconCheck } from "nucleo-sharp-essential";

import { cn } from "@/lib/utils";

/**
 * One fact of a person's detail in « Accords », written as a sentence (proto
 * du Juridique validé le 07/12/2026: « Licence instrumentale, 1 200 € HT »,
 * « Fiche validée le 07/12 · Voir la fiche », « Le contrat se prépare dès
 * que … »): an icon, the sentence, at most one gesture on the right. No
 * label, no rule above it. `done`: a filled check in place of the icon;
 * `wait`: what someone else or something else holds, in the secondary ink.
 */
export function DetailLine({
  icon,
  done = false,
  wait = false,
  tail,
  children,
}: {
  icon?: React.ReactNode;
  done?: boolean;
  wait?: boolean;
  tail?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-8 min-w-0 flex-wrap items-center gap-x-2.5 gap-y-2">
      {done ? (
        <span
          aria-hidden
          className="grid size-4 shrink-0 place-items-center rounded-full bg-foreground text-background [&_svg]:size-2.5"
        >
          <IconCheck />
        </span>
      ) : (
        <span
          aria-hidden
          className="flex shrink-0 text-[color:var(--text-secondary)] [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      <span
        className={cn(
          "min-w-0 flex-[1_1_13rem] text-body-md",
          wait && "text-[color:var(--text-secondary)]",
        )}
      >
        {children}
      </span>
      {tail && <span className="ml-auto flex shrink-0 gap-2">{tail}</span>}
    </div>
  );
}
